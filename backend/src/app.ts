import fastify from "fastify";
import websocket from "./plugins/websocket.plugins.js"
import { chatRoutes } from "./modules/messages/route/chat.routes.js";
import { registerErrorHandler } from "./plugins/errorHandler.js";
import { auth } from "./lib/auth.js";
import { env } from "./config/env.js";
import { fromNodeHeaders } from "better-auth/node";

export async function createApp(){
    //* server and websocket
    const app = fastify({ logger: { level: "info" }});
    await app.register(websocket, {
        options: {
            maxPayload: 64 * 1024,
            perMessageDeflate: false
        }
    });

    //* request decoration
    app.decorateRequest("authUser", null);

    //* global error handler
    registerErrorHandler(app);

    //* auth handler
    app.all("/api/auth/*", async (request, reply) => {
        const url = new URL(request.url, env.BETTER_AUTH_URL);

        const response = await auth.handler(
            new Request(url, {
                method: request.method,
                headers: fromNodeHeaders(request.headers),
                ...(request.body !== undefined
                    ? { body: JSON.stringify(request.body) }
                    : {}),
            })
        );

        reply.status(response.status);
        const cookies = response.headers.getSetCookie();
        response.headers.forEach((value, key) => {
            if (key.toLowerCase() !== "set-cookie") {
                reply.header(key, value);
            }
        });

        if (cookies.length > 0) {
            reply.header("set-cookie", cookies);
        }

        return reply.send(
            Buffer.from(await response.arrayBuffer())
        );
    });

    //* health check point:
    app.get("/health", async () => {
        return { status: "ok", service: "synapse-backend" }
    });

    //* application routes
    await chatRoutes(app);

    return app;
}
