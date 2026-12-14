import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { connectionManager } from "./websocket/connection.manager.js";
import { broadcaster } from "./websocket/broadcaster.js";

export async function chatRoutes(app: FastifyInstance){
    app.get("/ws", { websocket: true }, (socket, request)=>{
        
        app.log.info("new websocket connection established");
        const clientId = randomUUID();
        connectionManager.addConnection(clientId, socket);
        app.log.info({clientId, totalConnections: connectionManager.getConnectionCount}, `client:${clientId} connected`);
        socket.send(JSON.stringify({
            event: "connected",
            clientId
        }))

        socket.on("message", (message)=>{
            const receivedMessage = message.toString();
            app.log.info({clientId, message: receivedMessage}, "message received");
            broadcaster.broadcast(JSON.stringify({
                event: "message",
                senderId: clientId,
                data: receivedMessage,
                })
            );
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