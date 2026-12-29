import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { connectionManager } from "../../../websocket/connection.manager.js";
import { handleMessage } from "../../../websocket/handlers/message.handler.js";

export async function chatRoutes(app: FastifyInstance){
    app.get("/ws", { websocket: true }, (socket, request)=>{
        
        app.log.info("new websocket connection established");
        const clientId = randomUUID();
        connectionManager.addConnection(clientId, socket);
        app.log.info({clientId, totalConnections: connectionManager.getConnectionCount()}, `client:${clientId} connected`);
        socket.send(JSON.stringify({
            event: "connected",
            clientId
        }));

        socket.on("message", (message)=>{
            const rawMessage = Array.isArray(message)
                ? Buffer.concat(message)
                : Buffer.isBuffer(message)
                    ? message
                    : Buffer.from(message);
            app.log.info({clientId, message: rawMessage.toString("utf-8")}, "message received");
            handleMessage(socket, clientId, rawMessage);
        });

        socket.on("close", ()=>{
            connectionManager.removeConnection(clientId);
            app.log.info({
                clientId,
                totalConnections: connectionManager.getConnectionCount(),
            }, "client disconnected");
        });

        socket.on("error", (error)=>{
            app.log.error({
                clientId,
                error}, "websocket error");
        });
    });
}
