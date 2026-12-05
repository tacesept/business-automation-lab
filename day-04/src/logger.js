export function log(level, event, details = {}) {
    console.error(JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        event,
        ...details,
    }));
}
