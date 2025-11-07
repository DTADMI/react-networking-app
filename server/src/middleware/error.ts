import HttpException from "../common/http-exception.js";
import type {NextFunction, Request, Response} from "express";
import {writeError} from "../common/logger.service.js";

export const tryCatch = (
    controller: (request: Request, response: Response) => void) =>  (request: Request, response: Response, next: NextFunction) => {
    try {
        console.log(`Launching controller`);
        controller(request, response);
        console.log(`Controller terminated`);
    } catch (error) {
        console.error(`tryCatch error ${error}`);
        let err: unknown;
        if(error instanceof HttpException){
            err = error;
        } else {
            err = new HttpException("Something went wrong", error);
        }
        return next(err);
    }
};

export const asyncTryCatch = (
    controller: (request: Request, response: Response) => Promise<unknown>) =>  (request: Request, response: Response, next: NextFunction) => {
    console.log(`Launching controller`);
    controller(request, response)
        .then(() => {
            console.log(`Controller terminated successfully`);
        })
        .catch((error) => {
            console.error(`tryCatch error ${error}`);
            let err: unknown;
            if(error instanceof HttpException){
                err = error;
            } else {
                err = new HttpException("Something went wrong", error);
            }
            return next(err);
        });
};
export const errorHandler = (
    error: HttpException,
    request: Request,
    response: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    next: NextFunction
) => {
    let message = `😱 An error occurred during the request 💀: ${ error.message ?? "" }`;
    let status = error.statusCode ?? 500;
    if(error.error) {
        console.error(`errorHandler : ${JSON.stringify(error.error)}`);
        console.table(error.error);
        const err = error.error;
        if (Object.keys(err as object).includes("code")) {
            const errorCode = (err as object)["code"];
            console.error(`errorCode : ${JSON.stringify(errorCode)}`);
            message = `${errorCode} : `;
            if([
                "auth/invalid-argument",
                "auth/argument-error",
                "auth/missing-uid",
                "auth/missing-verification-id",
                "auth/missing-continue-uri"
            ].includes(errorCode)){
                status = 400;
                message += `Invalid arguments : ${errorCode}.`;
            } else if([
                "auth/email-already-exists",
                "auth/id-token-expired",
                "auth/id-token-revoked",
                "auth/insufficient-permission",
                "auth/invalid-claims",
                "auth/invalid-credential",
                "auth/invalid-email",
                "auth/invalid-id-token",
                "auth/invalid-password",
                "auth/uid-already-exists",
                "auth/credential-already-in-use",
                "auth/custom-token-mismatch",
                "auth/email-already-in-use",
                "auth/wrong-password",
                "auth/user-token-expired",
                "auth/unverified-email",
                "auth/user-signed-out",
                "auth/user-not-found",
                "auth/unauthorized-continue-uri",
                "auth/expired-action-code",
                "auth/weak-password"
            ].includes(errorCode)){
                status = 401;
                message += `Unauthorized request : ${errorCode}.`;
            } else if([
                "auth/session-cookie-expired",
                "auth/session-cookie-revoked",
                "auth/admin-restricted-operation",
                "auth/cors-unsupported",
                "auth/requires-recent-login",
                "auth/invalid-verification-id",
                "auth/rejected-credential",
                "auth/user-cancelled",
                "auth/user-disabled",
                "auth/invalid-continue-uri",
                "auth/invalid-action-code"
            ].includes(errorCode)){
                status = 403;
                message += `Forbidden request : ${errorCode}.`;
            } else if([
                "auth/too-many-requests"
            ].includes(errorCode)){
                status = 429;
                message += `Too many requests : ${errorCode}.`;
            } else {
                message += `Something went wrong : ${errorCode}.`;
            }
        }
    }
    writeError(message);
    response.statusCode = status;
    return response.json(error);
};