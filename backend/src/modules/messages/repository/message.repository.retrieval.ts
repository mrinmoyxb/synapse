import { db } from "../../../infrastructure/database/db.index.js"; 
import { userMessages } from "../../../infrastructure/database/schemas/db.messages.schema.js"; 
import { and, eq, lt, desc, inArray, ilike, isNull, SQL, gt } from "drizzle-orm";
import { getMessageVisibilityCondition, getConversationCondition, getSafeLimit, getCursorCondition, paginationMessages, MessageCursor } from "./message.repository.utils.js";

//* Rules:->
//* if userA is the sender, retrives messages where senderDeletedAt is NULL and deletedForEveryone is NULL
//* if userA is the receiver, retrives messages where receiverDeletedAt is NULL and deletedForEveryone is NULL

//* find a message irrespective of the user is sender or receiver
export async function findMessageForParticipant(userId: string, messageId: number) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.id, messageId),
                getMessageVisibilityCondition(userId)
        )).limit(1);

    return message ?? null;
}

//* return a message sent by a user based on userId and messageId
export async function findMessageBySenderId(messageId: number, userId: string) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.id, messageId),
                eq(userMessages.senderId, userId),
                isNull(userMessages.senderDeletedAt),
                isNull(userMessages.deletedForEveryone)
            ))
        .limit(1);

    return message ?? null;
}

//* return a message received by a user based on userId and messageId
export async function findMessageByReceiverId(messageId: number, userId: string) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.receiverId, userId),
                eq(userMessages.id, messageId),
                isNull(userMessages.receiverDeletedAt),
                isNull(userMessages.deletedForEveryone)
            ))
        .limit(1);

    return message ?? null;
}

//* return the latest message between two users
export async function findLatestMessageBetweenUsers(userAId: string, userBId: string) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                getConversationCondition(userAId, userBId),
                getMessageVisibilityCondition(userAId)
            )
        )
        .orderBy(desc(userMessages.createdAt), desc(userMessages.id))
        .limit(1);

    return message ?? null;
}

//* return all messages present in the message ids array sent or received by the given userId
export async function findMessageByIds(messageIds: number[], userId: string) {
    if(messageIds.length == 0) return [];
    return db.select().from(userMessages)
        .where(
            and(
                inArray(userMessages.id, messageIds),
                getMessageVisibilityCondition(userId)
            )
        );
}

//* return all messages between two users -> cursor based pagination technique is implemented: cursor [createdAt, messageId]
export async function findAllMessagesBetweenUsers(userAId: string, userBId: string, limit: number, cursor?: MessageCursor) {
    const safeLimit = getSafeLimit(limit);

    const conditions = [
        getConversationCondition(userAId, userBId),
        getMessageVisibilityCondition(userAId),
        getCursorCondition(cursor)
    ].filter((condition): condition is SQL => condition !== undefined);

    const messages = await db.select().from(userMessages)
        .where(and(...conditions))
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
        .limit(safeLimit + 1);
    
    return paginationMessages(messages, safeLimit);
}

//* return messages between two users, search by a word or phrase
export async function searchMessageBetweenUsers(userAId: string, userBId: string, searchTerm: string, limit: number, cursor?: MessageCursor) {
    const safeLimit = getSafeLimit(limit);
    const term = searchTerm.trim();

    if(!term){
        return {
            messages: [],
            hasMore: false,
            nextCursor: null
        };
    }

    const escapedTerm = term.replace(/[\\%_]/g, "\\&");

    const conditions = [
        getConversationCondition(userAId, userBId),
        getMessageVisibilityCondition(userAId),
        ilike(userMessages.content, `%${escapedTerm}%`),
        getCursorCondition(cursor)
    ].filter((condition): condition is SQL => condition !== undefined)

    const messages = await db.select().from(userMessages)
        .where(and(...conditions))
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        ).limit(safeLimit+1);

    return paginationMessages(messages, safeLimit);
}

//! checking idempotency
//* return a message that matches the given clientMessageId and senderId
export async function findMessageByClientId(clientMessageId: string, senderId: string) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.clientMessageId, clientMessageId),
                eq(userMessages.senderId, senderId)
            )
        );

    return message ?? null;
}

//* return multiple messages with given clientIds and a senderId
export async function findMessageByClientIds(clientMessageIds: string[], senderId: string){
    const messages = await db.select().from(userMessages)
        .where(
            and(
                inArray(userMessages.clientMessageId, clientMessageIds),
                eq(userMessages.senderId, senderId)
            )
        );
    return messages;
}

//* message before timestamp
export async function findMessagesBeforeTimestamp(userAId: string, userBId: string, timestamp: Date, limit: number) {
    const safeLimit = getSafeLimit(limit);

    const messages = await db.select()
        .from(userMessages)
        .where(
            and(
                getConversationCondition(userAId, userBId),
                getMessageVisibilityCondition(userAId),
                lt(userMessages.createdAt, timestamp)
            )
        )
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
        .limit(safeLimit + 1);

    return paginationMessages(messages, safeLimit);
}

//* message after timestamp
export async function findMessagesAfterTimestamp(userAId: string, userBId: string, timestamp: Date, limit: number) {
    const safeLimit = getSafeLimit(limit);

    const messages = await db.select()
        .from(userMessages)
        .where(
            and(
                getConversationCondition(userAId, userBId),
                getMessageVisibilityCondition(userAId),
                gt(userMessages.createdAt, timestamp)
            )
        )
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
        .limit(safeLimit + 1);

    return paginationMessages(messages, safeLimit);
}

