# Reliable API Client

## 1. Client Assignment

A business uses an automation program every day, but its external API sometimes becomes unavailable, the internet connection fails or the server responds too slowly.

**Your job:** Build a reusable API client that automatically recovers from temporary failures without requiring employees to restart the program manually.

## 2. Overview

A Node.js API client with configurable retries, request timeouts, exponential backoff, Retry-After support and structured error logging. Automatic retries are limited to GET requests.

## 3. Installation and Usage

Requires Node.js 22.16 or newer. No external dependencies are required.

Run from the `day-04` directory:

```bash
npm start
```

The default API is `https://jsonplaceholder.typicode.com/users`. Optionally copy `.env.example` to `.env` and change the settings. Do not commit `.env`.

Example usage in an ES module:

```javascript
import { fetchWithRetry } from "./src/api-client.js";

const customers = await fetchWithRetry(
    "https://jsonplaceholder.typicode.com/users",
    { method: "GET", maxRetries: 3, timeout: 5000, retryDelay: 1000 }
);
```

`maxRetries` excludes the initial request. Timeout and retry delay are in milliseconds. Custom methods, headers and request bodies are supported. The function returns parsed JSON (or `null` for HEAD, 204 or 205 responses).

## 4. Testing and Failure Scenarios

Run all automated tests with a local mock server:

```bash
npm test
```

| Scenario | Mock endpoint | Expected result |
|---|---|---|
| 200 OK | `/ok` | Return JSON |
| 400 Bad Request | `/status/400` | Stop immediately |
| 401 Unauthorized | `/status/401` | Stop immediately |
| 403 Forbidden | `/status/403` | Stop immediately |
| 404 Not Found | `/status/404` | Stop immediately |
| 429 Too Many Requests | `/recover/429` | Respect Retry-After and retry |
| 500 Server Error | `/recover/500` | Retry and recover |
| 503 Service Unavailable | `/recover/503` | Retry and recover |
| Network failure | `/network` | Retry after connection is closed |
| Request timeout | `/timeout` | Cancel slow response and retry |
| Retry limit reached | `/status/503` | Throw structured error after final attempt |

The tests also check exponential backoff, custom headers and methods, and that POST requests are not automatically retried.

For manual testing, run `npm run mock` in one terminal. In another terminal, set `API_URL=http://127.0.0.1:3000/recover/429` in `.env` and run `npm start`. For `/timeout`, use `REQUEST_TIMEOUT=100`. Restart the mock server to reset its request counters between recovery scenarios. Restore the original settings after testing.

## 5. Limitations

The client expects JSON responses and does not validate business-specific data structures. It retries GET requests on network failures, timeouts, HTTP 429 and 5xx responses. Other methods are attempted once to avoid duplicate operations. Retry-After may extend the total running time; the timeout applies separately to each request attempt. The example is not a complete production API SDK.
