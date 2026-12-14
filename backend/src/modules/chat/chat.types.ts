import type { SendMessageSchema } from "./chat.schema.js";
import type { Static } from "@sinclair/typebox";

export type SendMessage = Static<typeof SendMessageSchema>;

export interface NewMessage {
    type: "NEW_MESSAGE";
    payload: {
        senderId: string;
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
