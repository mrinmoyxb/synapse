import { Type, Static } from "@sinclair/typebox";

const MsgRequestSchema = Type.Object({
    clientMessageId: Type.String({format: "uuid"}),
    receiverId: Type.String({format: "uuid"}),
    content: Type.String({minLength: 1, maxLength: 5000}),
}, {additionalProperties: false});

const MsgInputSchema = Type.Object({
    clientMessageId: Type.String({format: "uuid"}),
    senderId: Type.String({format: "uuid"}),
    receiverId: Type.String({format: "uuid"}),
    content: Type.String({minLength: 1, maxLength: 5000}),
}, {additionalProperties: true});



export type MsgRequest = Static<typeof MsgRequestSchema>
export type MsgInput = Static<typeof MsgInputSchema>