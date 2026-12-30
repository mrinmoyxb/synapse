import { db } from "../../../database/db.index.js";
import { userMessages } from "../../../database/schemas/db.messages.schema.js";
import { and, eq, or, desc, lt, inArray, isNull, isNotNull } from "drizzle-orm";
import { getCursorCondition, getMessageVisibilityCondition, MessageCursor } from "./message.repository.utils.js";


export async function markMessageAsDelivered(messageId: number, senderId: string, receiverId: string){
    return await db.update(userMessages).set({
        deliveredAt: new Date()
    })
    .where(
        and(
            eq(userMessages.id, messageId),
            eq(userMessages.senderId, senderId),
            eq(userMessages.receiverId, receiverId),
            isNull(userMessages.deliveredAt),
            isNull(userMessages.readAt),
            isNull(userMessages.receiverDeletedAt),
            isNull(userMessages.deletedForEveryone)
        )
    ).returning()
}

export async function markMessagesAsDelivered(messageIds: number[], senderId: string, receiverId: string){
    if(messageIds.length === 0) return [];
    return db.update(userMessages).set({deliveredAt: new Date()})
        .where(
            and(
                inArray(userMessages.id, messageIds),
                eq(userMessages.senderId, senderId),
                eq(userMessages.receiverId, receiverId),
                isNull(userMessages.deliveredAt),
                isNull(userMessages.readAt),
                isNull(userMessages.receiverDeletedAt),
                isNull(userMessages.deletedForEveryone)
            )
        )
        .returning();
}

export async function markMessageAsRead(messageId: number, senderId: string, receiverId: string){
    return await db.update(userMessages).set({
        readAt: new Date()
    })
    .where(
        and(
            eq(userMessages.id, messageId),
            eq(userMessages.senderId, senderId),
            eq(userMessages.receiverId, receiverId),
            isNotNull(userMessages.deliveredAt),
            isNull(userMessages.readAt),
            isNull(userMessages.receiverDeletedAt),
            isNull(userMessages.deletedForEveryone)
        )
    ).returning()
}

export async function findMessagesAsRead(userAId: string, userBId: string, limit: number, cursor?: {createdAt: Date, id: number}){
    const conversationCondition = or(
        and(
            eq(userMessages.senderId, userAId),
            eq(userMessages.receiverId, userBId),
        ),
        and(
            eq(userMessages.senderId, userBId),
            eq(userMessages.receiverId, userAId),
        )
    );

    const readCondition = and(
        isNotNull(userMessages.deliveredAt),
        isNotNull(userMessages.readAt)
    )

    const cursorCondition = cursor ? or (
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(userMessages.createdAt, cursor.createdAt),
            lt(userMessages.id, cursor.id)
        )
    ) : undefined;

    const messages = await db.select().from(userMessages)
        .where(
            and(
                conversationCondition,
                readCondition,
                cursorCondition
            )
        )
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
    .limit(limit+1)

    const hasMore = messages.length > limit;
    const resultMessages = messages.slice(0, limit);
    const lastMessage = resultMessages[resultMessages.length-1];
    const nextCursor = hasMore && lastMessage ? {
        createdAt: lastMessage.createdAt,
        id: lastMessage.id
    } : null;

    return {
        messages: resultMessages.reverse(),
        hasMore,
        nextCursor
    }
}   

export async function findUnreadMessages(userAId: string, userBId: string, limit: number, cursor?: {createdAt: Date, id: number}){
    const conversationCondition = and(
            eq(userMessages.senderId, userBId),
            eq(userMessages.receiverId, userAId),
        );

    const unreadCondition = and(
        isNull(userMessages.receiverDeletedAt),
        isNull(userMessages.readAt),
        isNull(userMessages.deletedForEveryone)
    )

    const cursorCondition = cursor ? or (
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(userMessages.createdAt, cursor.createdAt),
            lt(userMessages.id, cursor.id)
        )
    ) : undefined;

    const messages = await db.select().from(userMessages)
        .where(
            and(
                conversationCondition,
                unreadCondition,
                cursorCondition
            )
        )
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
    .limit(limit+1);

    const hasMore = messages.length > limit;
    const resultMessages = messages.slice(0, limit);
    const lastMessage = resultMessages[resultMessages.length-1];
    const nextCursor = hasMore && lastMessage ? {
        createdAt: lastMessage.createdAt,
        id: lastMessage.id
    } : null;

    return {
        messages: resultMessages.reverse(),
        hasMore,
        nextCursor
    }
}