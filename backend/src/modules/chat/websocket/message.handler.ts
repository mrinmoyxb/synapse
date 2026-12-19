import { WebSocket } from "ws";
import { NewMessage, ServerError } from "../chat.types.js";
import { Value } from "@sinclair/typebox/value";
import { SendMessageSchema } from "../chat.schema.js";
import { broadcaster } from "./broadcaster.js";

function sendError(socket: WebSocket, code: string, message: string): void{
    const response: ServerError = {
        type: "ERROR",
        payload: {
            code,
            message,
        }
    };

    if(socket.readyState === WebSocket.OPEN){
        socket.send(JSON.stringify(response));
    }
}

export function handleMessage(socket: WebSocket, clientId: string, rawMessage: Buffer): void {
    let parsedMessage: unknown;
    try{
        parsedMessage = JSON.parse(rawMessage.toString("utf-8"));
    }catch{
        sendError(socket, "INVALID_JSON", "message must be valid JSON");
        return;
    }
    if(!Value.Check(SendMessageSchema, parsedMessage)){
        const errors = [...Value.Errors(
            SendMessageSchema,
            parsedMessage
        )].map(error => ({
            path: error.path,
            message: error.message
        }));

        sendError(socket, "INVALID_MESSAGE", JSON.stringify(errors));

        return;
    }

    switch (parsedMessage.type){
        case "SEND_MESSAGE": {
            const outgoingMessage: NewMessage = {
                type: "NEW_MESSAGE",
                payload: {
                    senderId: clientId,
                    content: parsedMessage.payload.content,
                    sentAt: new Date().toISOString(),
                }
            };

            broadcaster.broadcast(
                JSON.stringify(outgoingMessage)
            );

            break;
        }
    }
}