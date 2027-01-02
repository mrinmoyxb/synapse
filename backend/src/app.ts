import fastify from "fastify";
import websocket from "./plugins/websocket.plugins.js"
import { chatRoutes } from "./modules/messages/route/chat.routes.js";
import { registerErrorHandler } from "./plugins/errorHandler.js";
import { auth } from "./lib/auth.js";
import { env } from "./config/env.js";

export async function createApp(){
    const app = fastify({ logger: { level: "info" }});
    
    await app.register(websocket, {
        options: {
            maxPayload: 64 * 1024,
            perMessageDeflate: false
        }
    });

    registerErrorHandler(app);

    app.all("/api/auth/*", async (request, reply) => {
        const url = new URL(request.url, env.BETTER_AUTH_URL);
        const body = request.body === undefined ? undefined : JSON.stringify(request.body);
        const response = await auth.handler(new Request(url, {
            method: request.method,
            headers: request.headers as HeadersInit,
            ...(body ? { body } : {}),
        }));
        reply.status(response.status);
        response.headers.forEach((value, key) => reply.header(key, value));
        return reply.send(Buffer.from(await response.arrayBuffer()));
    });

    app.get("/health", async () => {
        return { status: "ok", service: "synapse-backend" }
    });
    

    await chatRoutes(app);

    return app;
}
