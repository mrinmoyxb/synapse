import { Value } from "@sinclair/typebox/value";
import { WebSocket } from "ws";
import { SendMessageSchema } from "../../modules/messages/schema/message.schema.js";
import type { NewMessage, ServerError } from "../../modules/messages/schema/message.types.js";
import { broadcaster } from "../broadcaster.js";

function sendError(socket: WebSocket, code: string, message: string): void {
    const response: ServerError = {
        type: "ERROR",
        payload: { code, message },
    };

    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(response));
    }
}

export function handleMessage(socket: WebSocket, senderId: string, rawData: Buffer): void {
    let data: unknown;
    try{
        data = JSON.parse(rawData.toString());
    }catch{
        sendError(socket, "INVALID_JSON", "message must be valid JSON");
        return;
    }

    if(!Value.Check(SendMessageSchema, data)){
        const errors = [...Value.Errors(SendMessageSchema, data)].map(error => ({
            path: error.path,
            message: error.message,
        }));
        sendError(socket, "INVALID_MESSAGE", JSON.stringify(errors));
        return;
    }

    const outgoingMessage: NewMessage = {
        type: "NEW_MESSAGE",
        payload: {
            clientMessageId: data.payload.clientMessageId,
            senderId,
            receiverId: data.payload.receiverId,
            content: data.payload.content,
            sentAt: new Date().toISOString(),
        },
    };

    broadcaster.broadcast(JSON.stringify(outgoingMessage));
}
