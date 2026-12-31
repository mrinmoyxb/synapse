import { FastifyInstance, FastifyError } from "fastify";

export function registerErrorHandler(app: FastifyInstance){
    app.setErrorHandler((error: FastifyError, request, reply)=>{
        request.log.error({
            err: error,
            method: request.method,
            url: request.url,
        }, "request failed");

        if(error.validation){
            return reply.status(400).send({
                success: false,
                message: "validation failed",
                errors: error.validation
            });
        }

        const statusCode = error.statusCode ?? 500;

        return reply.status(statusCode).send({
            success: false,
            message: statusCode >= 500 ? "internal server error" : error.message
        });
    });
}