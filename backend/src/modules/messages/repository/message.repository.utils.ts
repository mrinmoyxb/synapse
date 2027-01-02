import { userMessages } from "../../../infrastructure/database/schemas/db.messages.schema.js"; 
import { and, eq, or, lt, isNull, SQL } from "drizzle-orm";

export type MessageCursor = {
    createdAt: Date;
    id: number;
}

export type MessageCursorRequest = {
    createdAt: string;
    id: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function getSafeLimit(limit: number): number {
    if(!Number.isFinite(limit)) return DEFAULT_LIMIT;
    return Math.min(Math.max(Math.floor(limit),1), MAX_LIMIT);
}

//* Message visibility from userA's perspective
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

export function getMessageVisibilityConditionForSenderAndReceiver(userAId: string, userBId: string) {
    return and(
        isNull(userMessages.deletedForEveryone),
        or(
            and(
                eq(userMessages.senderId, userAId),
                eq(userMessages.receiverId, userBId),
                isNull(userMessages.senderDeletedAt)
            ),
            and(
                eq(userMessages.senderId, userBId),
                eq(userMessages.receiverId, userAId),
                isNull(userMessages.receiverDeletedAt)
            )
        )
    );
}

//* Both directions of a 1:1 conversation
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

export function paginationMessages<T extends { id?: number; createdAt?: Date; }>( messages: T[], limit: number ) {
    const hasMore = messages.length > limit;
    const result = hasMore ? messages.slice(0, limit) : messages;
    const lastMessage = result[result.length - 1];

    return {
        messages: result,
        hasMore,
        nextCursor: hasMore && lastMessage?.createdAt && lastMessage.id
            ? {
                createdAt: lastMessage.createdAt,
                id: lastMessage.id
            }
            : null
    };
}