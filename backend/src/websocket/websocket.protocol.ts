import { Type, Static } from "@sinclair/typebox";

const SendMessageSchema = Type.Object({
    clientMessageId: Type.String({format: "uuid"}),
    receiverId: Type.String({format: "uuid"}),
    content: Type.String({ minLength: 1, maxLength: 5000 }),
}, { additionalProperties: false});

const ReadMessageSchema = Type.Object({
    messageId: Type.Integer()
}, { additionalProperties: false })

const TypingSchema = Type.Object({
    receiverId: Type.String({ format: "uuid" })
}, { additionalProperties: false })



export const WebSocketEventSchema = Type.Union([
    Type.Object({
        type: Type.Literal("message.send"),
        payload: SendMessageSchema
    }),
    Type.Object({
        type: Type.Literal("message.read"),
        payload: ReadMessageSchema
    }),
    Type.Object({
        type: Type.Literal("typing.start"),
        payload: TypingSchema
    }),
    Type.Object({
        type: Type.Literal("typing.stop"),
        payload: TypingSchema
    })
]);

export type WebSocketEvent = Static<typeof WebSocketEventSchema>