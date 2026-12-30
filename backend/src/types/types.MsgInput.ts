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

const MsgFetchSchema = Type.Object({
    userBId: Type.String({format: "uuid"}),
    limit: Type.Number({minimum: 1, maximum: 100, default: 20}),
    cursor: Type.Optional(
        Type.Object({
            createdAt: Type.String({ format: "date-time" }),
            id: Type.Number({ minimum: 1})
        })
    )
})

export type MsgRequest = Static<typeof MsgRequestSchema>
export type MsgInput = Static<typeof MsgInputSchema>
export type MsgFetch = Static<typeof MsgFetchSchema>