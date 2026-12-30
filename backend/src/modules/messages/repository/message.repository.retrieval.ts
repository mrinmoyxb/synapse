import { db } from "../../../database/db.index.js";
import { userMessages } from "../../../database/schemas/db.messages.schema.js";
import { and, eq, or, desc, inArray, lt, ilike, isNull, SQL } from "drizzle-orm";

//! message retrieval: retrieve messages 
//* core rule: userA is a user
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

// return all messages between two users -> cursor based pagination technique is implemented: cursor [createdAt, messageId]
export async function findAllMessagesBetweenUsers(senderId: string, receiverId: string, limit: number, cursor?: { createdAt: Date, id: number }) {
    const conversationCondition = or(
        and(
            eq(userMessages.senderId, senderId),
            eq(userMessages.receiverId, receiverId)
        ),
        and(
            eq(userMessages.senderId, receiverId),
            eq(userMessages.receiverId, senderId)
        )
    );

    const cursorCondition = cursor ? or(
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(userMessages.createdAt, cursor.createdAt),
            lt(userMessages.id, cursor.id)
        ))
        : undefined;

    const messages = await db.select().from(userMessages)
        .where(
            cursorCondition ? and(conversationCondition, cursorCondition) : conversationCondition
        )
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
        .limit(limit + 1);

    const hasMore = messages.length > limit;
    const resultMessages = messages.slice(0, limit);
    const lastMessage = resultMessages[resultMessages.length - 1];
    const nextCursor = hasMore && lastMessage ? { createdAt: lastMessage.createdAt, id: lastMessage.id } : null;

    return {
        messages: resultMessages.reverse(),
        hasMore,
        nextCursor
    }
}

export async function searchMessageBetweenUsers(userAId: string, userBId: string, searchTerm: string, limit: number, cursor?: { createdAt: Date, id: number }) {
    const conversationCondition = and(or(
        and(
            eq(userMessages.senderId, userAId),
            eq(userMessages.receiverId, userBId)
        ),
        and(
            eq(userMessages.senderId, userBId),
            eq(userMessages.receiverId, userAId)
        )),
        and(ilike(userMessages.content, `%${searchTerm}%`)
        ));

    const cursorCondition = cursor ? or(
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(userMessages.createdAt, cursor.createdAt),
            lt(userMessages.id, cursor.id)
        )) : undefined;

    const messages = await db.select().from(userMessages)
        .where(
            cursorCondition ? and(conversationCondition, cursorCondition) : conversationCondition
        )
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
        .limit(limit + 1);

    const hasMore = messages.length > limit;
    const resultMessages = messages.slice(0, limit);
    const lastMessage = resultMessages[resultMessages.length - 1];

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