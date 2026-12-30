import { db } from "../../../database/db.index.js";
import { userMessages } from "../../../database/schemas/db.messages.schema.js";
import { and, eq, or, desc, lt, inArray, isNull, isNotNull } from "drizzle-orm";
import { getConversationCondition, getCursorCondition, getMessageVisibilityCondition, getMessageVisibilityConditionForSenderAndReceiver, getSafeLimit, MessageCursor, paginationMessages } from "./message.repository.utils.js";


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

export async function findMessagesAsRead(userAId: string, userBId: string, limit: number, cursor?: MessageCursor){
    const safeLimit = getSafeLimit(limit);
    const messages = await db.select()
        .from(userMessages)
        .where(
            and(
                getConversationCondition(userAId, userBId),
                getMessageVisibilityConditionForSenderAndReceiver(userAId, userBId),
                isNotNull(userMessages.deliveredAt),
                isNotNull(userMessages.readAt),
                getCursorCondition(cursor)
            )
        )
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
        .limit(safeLimit+1);

    return paginationMessages(messages, safeLimit);
}   

export async function findUnreadMessages(userAId: string, userBId: string, limit: number, cursor?: MessageCursor){
    const safeLimit = getSafeLimit(limit);

    const messages = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.senderId, userBId),
                eq(userMessages.receiverId, userAId),
                isNull(userMessages.receiverDeletedAt),
                isNull(userMessages.readAt),
                isNull(userMessages.deletedForEveryone),
                getCursorCondition(cursor)
            )
        ).orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        ).limit(safeLimit+1);
    
    return paginationMessages(messages, safeLimit);
}