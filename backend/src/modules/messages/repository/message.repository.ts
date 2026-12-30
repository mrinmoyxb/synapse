import { db } from "../../../database/db.index.js";
import { userMessages } from "../../../database/schemas/db.messages.schema.js";
import { and, eq, or, desc, inArray, lt, sql, isNotNull, isNull, count, ilike } from "drizzle-orm";

//! E. Utility/aggregation functions
// returns the total number of messages between two users
export async function countMessagesBetweenUsers(userAId: string, userBId: string) {
    const [{ totalMessages }]: any = await db.select({ totalMessages: count() }).from(userMessages)
        .where(
            or(
                and(
                    eq(userMessages.senderId, userAId),
                    eq(userMessages.receiverId, userBId)
                ),
                and(
                    eq(userMessages.senderId, userBId),
                    eq(userMessages.receiverId, userAId)
                )
            ))
    return totalMessages ?? 0;
}

//! F. Message modification
export async function editMessage(messageId: number, userId: string, newMessage: string) {
    return await db.update(userMessages)
        .set({ content: newMessage })
        .where(
            and(
                eq(userMessages.id, messageId),
                eq(userMessages.senderId, userId),
                isNull(userMessages.senderDeletedAt),
                isNull(userMessages.deletedForEveryone)
            )
    ).returning()
}

//! G. Delete
//* Rules: 
//* 1. Sender can perform both "delete for me" and "delete for everyone", 
//* 2. Receiver can perfrom only "delete for me"
//* 3. For "delete for everyone", the message will be deleted for both sender and user, hence we will set "deletedForEveryone"
//* 4. "delete for me" it is valid for both sender and receiver

// check: userMessage.senderDeletedAt == null, it means if a user deletes the message, then it can't undo it again and delete it for everyone, irrespective of the receiver deletes it or not
export async function deleteMessageForEveryone(messageId: number, senderId: string) {
    return await db.update(userMessages)
        .set({ 
            deletedForEveryone: new Date()
         })
        .where(
            and(
                eq(userMessages.senderId, senderId),
                eq(userMessages.id, messageId),
                isNull(userMessages.senderDeletedAt),
                isNull(userMessages.deletedForEveryone)
            )
        ).returning();
}

export async function deleteMessageForUser(messageId: number, userId: string) {
    return await db.update(userMessages)
        .set({
            senderDeletedAt: sql`
                CASE 
                    WHEN ${userMessages.senderId} = ${userId}
                    THEN NOW()
                    ELSE ${userMessages.senderDeletedAt}
                END
            `,
            receiverDeletedAt: sql`
                CASE
                    WHEN ${userMessages.receiverId} = ${userId}
                    THEN NOW()
                    ELSE ${userMessages.receiverDeletedAt}
                END
            `
        })
        .where(
            and(
                eq(userMessages.id, messageId),
                isNull(userMessages.deletedForEveryone),
                or(
                    eq(userMessages.senderId, userId), 
                    eq(userMessages.receiverId, userId)
                ),
                or(
                    and(
                        eq(userMessages.senderId, userId), isNull(userMessages.senderDeletedAt),
                    ),
                    and(
                        eq(userMessages.receiverId, userId), isNull(userMessages.receiverDeletedAt)
                    )
                )

            )).returning();
}

//! H. Message Delivery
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