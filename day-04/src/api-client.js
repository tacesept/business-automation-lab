import { setTimeout as sleep } from "node:timers/promises";
import { ApiError } from "./errors.js";
import { log } from "./logger.js";

const MAX_TIMER = 2_147_483_647;

function retryAfterMs(value) {
    if (!value) return 0;
    if (/^\d+$/.test(value)) {
        const ms = Number(value) * 1000;
        return Number.isSafeInteger(ms) ? ms : 0;
    }
    const date = Date.parse(value);
    return Number.isFinite(date) ? Math.max(0, date - Date.now()) : 0;
}

async function wait(ms) {
    // Node timers cannot represent delays larger than MAX_TIMER.
    while (ms > MAX_TIMER) {
        await sleep(MAX_TIMER);
        ms -= MAX_TIMER;
    }
    await sleep(ms);
}

export async function fetchWithRetry(url, {
    method = "GET",
    headers = {},
    body,
    maxRetries = 3,
    timeout = 5000,
    retryDelay = 1000,
    logger = log,
} = {}) {
    if (!Number.isSafeInteger(maxRetries) || maxRetries < 0 ||
        !Number.isInteger(timeout) || timeout < 1 || timeout > MAX_TIMER ||
        !Number.isInteger(retryDelay) || retryDelay < 0 || retryDelay > MAX_TIMER) {
        throw new ApiError("Invalid retry or timeout configuration.", { code: "CONFIG_ERROR" });
    }

    let request;
    try {
        request = new Request(url, { method, headers, body });
        if (!/^https?:$/.test(new URL(request.url).protocol)) {
            throw new Error("Unsupported protocol.");
        }
    } catch (cause) {
        throw new ApiError("Invalid request configuration.", { code: "CONFIG_ERROR", cause });
    }

    const maxAttempts = request.method === "GET" ? maxRetries + 1 : 1;
    let backoff = retryDelay;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);
        let retryAfter = 0;
        let failure;

        try {
            const response = await fetch(request, { signal: controller.signal });

            if (!response.ok) {
                const status = response.status;
                retryAfter = retryAfterMs(response.headers.get("Retry-After"));
                await response.body?.cancel().catch(() => {});
                throw new ApiError(`HTTP error ${status}`, {
                    code: "HTTP_ERROR",
                    status,
                    retryable: status === 429 || (status >= 500 && status <= 599),
                });
            }

            if (request.method === "HEAD" || [204, 205].includes(response.status)) {
                return null;
            }
            // Keep the timer active while reading the response body, too.
            return await response.json();
        } catch (error) {
            if (error instanceof ApiError) {
                failure = error;
            } else if (controller.signal.aborted) {
                failure = new ApiError("Request timed out.", {
                    code: "TIMEOUT", retryable: true, cause: error,
                });
            } else if (error instanceof SyntaxError) {
                failure = new ApiError("Invalid JSON response.", {
                    code: "INVALID_JSON", cause: error,
                });
            } else {
                failure = new ApiError("Network request failed.", {
                    code: "NETWORK_ERROR", retryable: true, cause: error,
                });
            }
        } finally {
            clearTimeout(timer);
        }

        const details = {
            method: request.method,
            code: failure.code,
            status: failure.status,
            attempt,
            maxAttempts,
        };

        if (!failure.retryable || attempt === maxAttempts) {
            failure.attempts = attempt;
            logger("error", "request_failed", details);
            throw failure;
        }

        const delayMs = Math.max(backoff, retryAfter);
        logger("warn", "request_retry", { ...details, delayMs });
        await wait(delayMs);
        backoff = Math.min(backoff * 2, MAX_TIMER);
    }
}
