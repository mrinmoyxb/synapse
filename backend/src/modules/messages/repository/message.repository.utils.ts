import { userMessages } from "../../../database/schemas/db.messages.schema.js";
import { and, eq, or, lt, isNull, SQL } from "drizzle-orm";

export type MessageCursor = {
    createdAt: Date;
    id: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function getSafeLimit(limit: number): number {
    if(!Number.isFinite(limit)) return DEFAULT_LIMIT;
    return Math.min(Math.max(Math.floor(limit),1), MAX_LIMIT);
}

// it considers the userId as both sender and receiver, checks both the conditions
// if the userId is sender then senderDeletedAt should be NULL for visibility
// if the userId is receiver then receiverDeletedAt should be NULL for visibility
export function getMessageVisibilityCondition(userId: string): SQL{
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

export function getConversationCondition(userAId: string, userBId: string): SQL{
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

export function getCursorCondition(cursor?: MessageCursor): SQL | undefined {
    if(!cursor) return undefined;
    return or(
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(userMessages.createdAt, cursor.createdAt),
            lt(userMessages.id, cursor.id)
        )
    )!;
}

export function paginationMessages(messages: (typeof userMessages.$inferInsert)[], limit: number){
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
