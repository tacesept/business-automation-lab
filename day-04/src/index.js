import { fetchWithRetry } from "./api-client.js";

try {
    const customers = await fetchWithRetry(
        process.env.API_URL ?? "https://jsonplaceholder.typicode.com/users",
        {
            method: "GET",
            headers: { Accept: "application/json" },
            maxRetries: Number(process.env.MAX_RETRIES ?? 3),
            timeout: Number(process.env.REQUEST_TIMEOUT ?? 5000),
            retryDelay: Number(process.env.RETRY_DELAY ?? 1000),
        }
    );
    console.table(customers);
} catch (error) {
    console.error(`${error.code ?? "ERROR"}: ${error.message} (attempts: ${error.attempts ?? 0})`);
    process.exitCode = 1;
}
