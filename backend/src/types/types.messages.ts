import { Type, Static } from "@sinclair/typebox";

const MessageRequestSchema = Type.Object({
    clientMessageId: Type.String({ format: "uuid" }),
    receiverId: Type.String({ format: "uuid" }),
    content: Type.String({ minLength: 1, maxLength: 5000 }),
}, { additionalProperties: false });

const MessageInputSchema = Type.Object({
    clientMessageId: Type.String({ format: "uuid" }),
    senderId: Type.String({ format: "uuid" }),
    receiverId: Type.String({ format: "uuid" }),
    content: Type.String({ minLength: 1, maxLength: 5000 }),
}, { additionalProperties: true });

const MessageFetchSchema = Type.Object({
    userBId: Type.String({ format: "uuid" }),
    limit: Type.Number({ integer: true, minimum: 1, maximum: 100, default: 20 }),
    cursor: Type.Optional(
        Type.Object({
            createdAt: Type.String({ format: "date-time" }),
            id: Type.Number({ minimum: 1 })
        }, { additionalProperties: false })
    )
}, { additionalProperties: false });

const UserMessageSchema = Type.Object({
    messageId: Type.Number({ minimum: 1 }),
    userId: Type.String({ format: "uuid" })
}, { additionalProperties: false });

const EditMessageSchema = Type.Object({
    messageId: Type.Number({ minimum: 1 }),
    userId: Type.String({ format: "uuid" }),
    newMessage: Type.String({ minLength: 1, maxLength: 5000 })
}, { additionalProperties: false });

const MessageBetweenUsersSchema = Type.Object({
    userAId: Type.String({ format: "uuid" }),
    userBId: Type.String({ format: "uuid" })
}, { additionalProperties: false });

const MessageBetweenUsersCursorSchema = Type.Object({
    userAId: Type.String({ format: "uuid" }),
    userBId: Type.String({ format: "uuid" }),
    limit: Type.Number({ integer: true, minimum: 1, maximum: 100, default: 20 }),
    cursor: Type.Optional(
        Type.Object({
            createdAt: Type.String({ format: "date-time" }),
            id: Type.Number({ minimum: 1 })
        }, { additionalProperties: false })
    )
}, { additionalProperties: false })

const MessageAtTimestampSchema = Type.Object({
    userAId: Type.String({ format: "uuid" }),
    userBId: Type.String({ format: "uuid" }),
    date: Type.String({ format: "date-time" })
}, { additionalProperties: false });

const SearchMesageSchema = Type.Object({
    userAId: Type.String({ format: "uuid" }),
    userBId: Type.String({ format: "uuid" }),
    searchTerm: Type.String({ minLength: 1, maxLength: 5000 }),
    limit: Type.Number({ integer: true, minimum: 1, maximum: 100, default: 20 }),
    cursor: Type.Optional(
        Type.Object({
            createdAt: Type.String({ format: "date-time" }),
            id: Type.Number({ minimum: 1 })
        }, { additionalProperties: false })
    )
}, { additionalProperties: false })

const MessageReadAndDeliveredSchema = Type.Object({
    messageId: Type.Number(),
    userAId: Type.String({ format: "uuid" }),
    userBId: Type.String({ format: "uuid" })
}, { additionalProperties: false })

const MessagesReadAndDeliveredSchema = Type.Object({
    messageIds: Type.Array(
        Type.Integer({ minimum: 1 }),
        { minItems: 1, maxItems: 100 }
    ),
    userAId: Type.String({ format: "uuid" }),
    userBId: Type.String({ format: "uuid" })
}, { additionalProperties: false })

const MessagesInfoSchema = Type.Object({
    messageIds: Type.Array(
        Type.Integer({ minimum: 1 }),
        { minItems: 1, maxItems: 100 }
    ),
    userAId: Type.String({ format: "uuid" }),
    userBId: Type.String({ format: "uuid" }),
    limit: Type.Number({ integer: true, minimum: 1, maximum: 100, default: 20 }),
    cursor: Type.Optional(
        Type.Object({
            createdAt: Type.String({ format: "date-time" }),
            id: Type.Number({ minimum: 1 })
        }, { additionalProperties: false })
    )
}, { additionalProperties: false })

export type MessageRequest = Static<typeof MessageRequestSchema>
export type MessageInput = Static<typeof MessageInputSchema>
export type MessageFetch = Static<typeof MessageFetchSchema>
export type UserMessage = Static<typeof UserMessageSchema>
export type MessageEdit = Static<typeof EditMessageSchema>
export type MessageBetweenUsers = Static<typeof MessageBetweenUsersSchema>
export type SearchMessage = Static<typeof SearchMesageSchema>
export type MessageBetweenUsersCursor = Static<typeof MessageBetweenUsersCursorSchema>
export type MessageAtTimestamp = Static<typeof MessageAtTimestampSchema>
export type MessagesReadAndDelivered = Static<typeof MessagesReadAndDeliveredSchema>
export type MessageReadAndDelivered = Static<typeof MessageReadAndDeliveredSchema>
export type MessagesInfo = Static<typeof MessagesInfoSchema>