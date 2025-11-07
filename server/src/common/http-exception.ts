// src/common/http-exception.ts

export default class HttpException extends Error {
    statusCode?: number;
    message: string;
    error?: unknown;

    constructor(message: string, error?: unknown, statusCode?: number) {
        super(message);

        this.message = message;
        this.statusCode = statusCode ?? 500;
        if(error) {
            this.error = error;
        }
    }
}