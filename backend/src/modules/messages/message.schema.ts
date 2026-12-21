import { Type } from "@sinclair/typebox";

export const SendMessagePayloadSchema = Type.Object({
    clientMessageId: Type.String({ format: "uuid" }),
    receiverId: Type.String({ format: "uuid" }),
    content: Type.String({ minLength: 1, maxLength: 2000 }),
},
    { additionalProperties: false },
);

export const SendMessageSchema = Type.Object({
    type: Type.Literal("SEND_MESSAGE"),
    payload: SendMessagePayloadSchema,
},
    { additionalProperties: false },
);


