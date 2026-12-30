import { db } from "../../../database/db.index.js";
import { userMessages } from "../../../database/schemas/db.messages.schema.js";
import { and, eq, or, desc, inArray, lt, ilike, isNull, SQL } from "drizzle-orm";

//! message retrieval: retrieve messages 
//* core rule: userA is a user
    //* if userA is the sender, retrives messages where senderDeletedAt is NULL and deletedForEveryone is NULL
    //* if userA is the receiver, retrives messages where receiverDeletedAt is NULL and deletedForEveryone is NULL

type MessageCursor = {
    createdAt: Date;
    id: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function getSafeLimit(limit: number): number {
    if(!Number.isFinite(limit)) return DEFAULT_LIMIT;
    return Math.min(Math.max(Math.floor(limit),1), MAX_LIMIT);
}

function getMessageVisibilityCondition(userId: string): SQL{
    return and(
        isNull(userMessages.deletedForEveryone),
        or(
            and(
                eq(userMessages.senderId, userId),
                isNull(userMessages.senderDeletedAt)
            ),
            and(
                eq(userMessages.receiverId, userId),
                isNull(userMessages.receiverDeletedAt)
            )
        )
    )!;
}

function getConversationCondition(userAId: string, userBId: string): SQL{
    return or(
        and(
            eq(userMessages.senderId, userAId),
            eq(userMessages.receiverId, userBId)
        ),
        and(
            eq(userMessages.senderId, userBId),
            eq(userMessages.receiverId, userAId)
        )
    )!;
}

function getCursorCondition(cursor?: MessageCursor): SQL | undefined {
    if(!cursor) return undefined;
    return or(
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(userMessages.createdAt, cursor.createdAt),
            lt(userMessages.id, cursor.id)
        )
    )!;
}

function paginationMessages(messages: (typeof userMessages.$inferInsert)[], limit: number){
    const hasMore = messages.length > limit;
    const resultMessage = messages.slice(0, limit);
    const lastMessage = resultMessage[resultMessage.length - 1];

    const nextCursor = hasMore && lastMessage ? {
        createdAt: lastMessage.createdAt,
        id: lastMessage.id
    } : null;

    return {
        messages: resultMessage.reverse(),
        hasMore,
        nextCursor
    };
}







// find a message irrespective of the user is sender or receiver
export async function findMessageForParticipant(userId: string, messageId: number) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.id, messageId),
                or(
                    eq(userMessages.senderId, userId),
                    eq(userMessages.receiverId, userId)
                ))
        ).limit(1);

    return message ?? null;
}

// return a message sent by a user based on userId and messageId
export async function findMessageBySenderId(messageId: number, userId: string) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.id, messageId),
                eq(userMessages.senderId, userId)
            ))
        .limit(1);

    return message ?? null;
}

// return a message received by a user based on userId and messageId
export async function findMessageByReceiverId(messageId: number, userId: string) {
    const [message] = await db.select().from(userMessages)
        .where(
            and(
                eq(userMessages.receiverId, userId),
                eq(userMessages.id, messageId)
            ))
        .limit(1);

    return message ?? null;
}

// return the latest message between two users
export async function findLatestMessageBetweenUsers(userAId: string, userBId: string) {
    const [message] = await db.select().from(userMessages)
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
            )
        )
        .orderBy(desc(userMessages.createdAt), desc(userMessages.id))
        .limit(1);

    return message ?? null;
}

// return all messages present in the message ids array sent or received by the given userId
export async function findMessageByIds(messageIds: number[], userId: string) {
    const messages = await db.select().from(userMessages)
        .where(
            and(
                inArray(userMessages.id, messageIds),
                or(
                    eq(userMessages.senderId, userId),
                    eq(userMessages.receiverId, userId)
                )
            )
        );

    return messages;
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