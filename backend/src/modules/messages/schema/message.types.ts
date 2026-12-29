import type { SendMessageSchema } from "./message.schema.js";
import type { Static } from "@sinclair/typebox";

export type SendMessage = Static<typeof SendMessageSchema>;

export interface NewMessage {
    type: "NEW_MESSAGE";
    payload: {
        clientMessageId: string;
        senderId: string;
        receiverId: string;
        content: string;
        sentAt: string;
    };
}

export interface ServerError {
    type: "ERROR";
    payload: {
        code: string;
        message: string;
    };
}

export type CreateMessageInput = {
    clientMessageId: string;
    senderId: string;
    receiverId: string;
    content: string;
}
