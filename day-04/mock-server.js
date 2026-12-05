import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

export function createMockServer() {
    const counts = new Map();
    const server = createServer((req, res) => {
        const pathname = new URL(req.url, "http://localhost").pathname;
        const key = `${req.method} ${pathname}`;
        const attempt = (counts.get(key) ?? 0) + 1;
        counts.set(key, attempt);

        function send(status, data, headers = {}) {
            res.writeHead(status, { "Content-Type": "application/json", ...headers });
            res.end(JSON.stringify(data));
        }

        if (pathname === "/ok") {
            return send(200, { ok: true, method: req.method, header: req.headers["x-test"] ?? null });
        }

        const statusMatch = pathname.match(/^\/status\/(\d{3})$/);
        if (statusMatch) return send(Number(statusMatch[1]), { error: "Mock error" });

        const recoveryMatch = pathname.match(/^\/recover\/(429|500|503)$/);
        if (recoveryMatch) {
            const status = Number(recoveryMatch[1]);
            if (attempt === 1) {
                return send(status, { error: "Temporary failure" }, status === 429 ? { "Retry-After": "1" } : {});
            }
            return send(200, { ok: true });
        }

        if (pathname === "/network") {
            if (attempt === 1) return req.socket.destroy();
            return send(200, { ok: true });
        }

        if (pathname === "/timeout") {
            if (attempt === 1) {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.flushHeaders();
                const timer = setTimeout(() => res.end('{"ok":true}'), 500);
                res.once("close", () => clearTimeout(timer));
                return;
            }
            return send(200, { ok: true });
        }

        send(404, { error: "Not found" });
    });
    return { server, counts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { server } = createMockServer();
    server.listen(3000, "127.0.0.1", () => {
        console.log("Mock server running at http://127.0.0.1:3000");
    });
}
