import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { fetchWithRetry } from "../src/api-client.js";
import { createMockServer } from "../mock-server.js";

const { server, counts } = createMockServer();
let base;
before(async () => {
    await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
    });
    base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
    await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
        server.closeAllConnections();
    });
});

const options = { maxRetries: 3, retryDelay: 5, timeout: 1000, logger: () => {} };
const request = (path, overrides = {}) => fetchWithRetry(base + path, { ...options, ...overrides });

test("200 OK returns JSON and supports custom method and headers", async () => {
    assert.deepEqual(await request("/ok"), { ok: true, method: "GET", header: null });
    assert.deepEqual(await request("/ok", { method: "POST", headers: { "X-Test": "hello" } }),
        { ok: true, method: "POST", header: "hello" });
});

for (const status of [400, 401, 403, 404]) {
    test(`${status} stops immediately`, async () => {
        await assert.rejects(request(`/status/${status}`), { code: "HTTP_ERROR", status, attempts: 1 });
        assert.equal(counts.get(`GET /status/${status}`), 1);
    });
}

test("429 waits for Retry-After and recovers", async () => {
    const delays = [];
    const start = performance.now();
    assert.deepEqual(await request("/recover/429", { logger: (level, event, data) => delays.push(data.delayMs) }), { ok: true });
    assert.deepEqual(delays, [1000]);
    assert.ok(performance.now() - start >= 950);
    assert.equal(counts.get("GET /recover/429"), 2);
});

for (const status of [500, 503]) {
    test(`${status} retries and recovers`, async () => {
        assert.deepEqual(await request(`/recover/${status}`), { ok: true });
        assert.equal(counts.get(`GET /recover/${status}`), 2);
    });
}

test("network failure retries and recovers", async () => {
    const codes = [];
    assert.deepEqual(await request("/network", { logger: (level, event, data) => codes.push(data.code) }), { ok: true });
    assert.deepEqual(codes, ["NETWORK_ERROR"]);
    assert.equal(counts.get("GET /network"), 2);
});

test("request timeout cancels a slow response body and retries", async () => {
    const codes = [];
    assert.deepEqual(await request("/timeout", { timeout: 100, logger: (level, event, data) => codes.push(data.code) }), { ok: true });
    assert.deepEqual(codes, ["TIMEOUT"]);
    assert.equal(counts.get("GET /timeout"), 2);
});

test("retry limit throws useful error; backoff doubles; POST is not retried", async () => {
    const delays = [];
    await assert.rejects(request("/status/503", { logger: (level, event, data) => {
        if (event === "request_retry") delays.push(data.delayMs);
    } }), { code: "HTTP_ERROR", status: 503, attempts: 4 });
    assert.deepEqual(delays, [5, 10, 20]);
    assert.equal(counts.get("GET /status/503"), 4);
    await assert.rejects(request("/status/503", { method: "POST" }), { code: "HTTP_ERROR", status: 503, attempts: 1 });
    assert.equal(counts.get("POST /status/503"), 1);
});
