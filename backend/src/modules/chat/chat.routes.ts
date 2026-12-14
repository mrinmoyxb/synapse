import type { FastifyInstance } from "fastify";

export async function chatRoutes(app: FastifyInstance){
    app.get("/ws", { websocket: true }, (socket, request)=>{
        app.log.info("new websocket connection established");

        socket.on("message", (message)=>{
            const receivedMessage = message.toString();
            app.log.info({message: receivedMessage}, "message received");
            socket.send(JSON.stringify({
                event: "message",
                data: receivedMessage
            }));
        });

        socket.on("close", ()=>{
            app.log.info("websocket connection established");
        });

        socket.on("error", (error)=>{
            app.log.error(error, "websocket error");
        });
    });
}