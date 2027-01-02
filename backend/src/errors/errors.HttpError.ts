import { AppError } from "./errors.AppError.js";

export class NotFoundError extends AppError {
    constructor(message = "resource not found"){
        super(message, 404)
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = "unauthorized"){
        super(message, 401)
    }
}

export class ForbiddenError extends AppError {
    constructor(message = "forbidden"){
        super(message, 403)
    }
}

export class ConflictError extends AppError {
    constructor(message = "conflict"){
        super(message, 409)
    }
}

export class InvalidRequest extends AppError {
    constructor(message = "invalid request"){
        super(message, 400)
    }
}