export class ApiError extends Error {
    constructor(message, { code, status, retryable = false, cause } = {}) {
        super(message, { cause });
        this.name = "ApiError";
        this.code = code;
        this.status = status;
        this.retryable = retryable;
    }
}
