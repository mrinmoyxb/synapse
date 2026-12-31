import fastify from "fastify";
import websocket from "./plugins/websocket.plugins.js"
import { chatRoutes } from "./modules/messages/route/chat.routes.js";
import { registerErrorHandler } from "./plugins/errorHandler.js";

export async function createApp(){
    const app = fastify({ logger: { level: "info" }});
    
    await app.register(websocket, {
        options: {
            maxPayload: 64 * 1024,
            perMessageDeflate: false
        }
    });

    registerErrorHandler(app);

    app.get("/health", async () => {
        return { status: "ok", service: "synapse-backend" }
    });
    

    await chatRoutes(app);

    return app;
}