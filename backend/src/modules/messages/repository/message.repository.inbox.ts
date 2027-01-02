import { db } from "../../../infrastructure/database/db.index.js";
import { userMessages } from "../../../infrastructure/database/schemas/db.messages.schema.js";
import { and, eq, or, desc, lt, sql, isNull, count } from "drizzle-orm";
import { getMessageVisibilityCondition, MessageCursor } from "./message.repository.utils.js";

//* retrives all the latest messages/conversation for a user to display 
export async function findConversationsForUser(userId: string, limit: number, cursor?: MessageCursor) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const participationId = sql<string>`
        CASE 
            WHEN ${userMessages.senderId} = ${userId}
            THEN ${userMessages.receiverId} // A -> B: if senderID = givenId(A), then return receiverID which is B; if senderID != givenID(A) return senderId
            ELSE ${userMessages.senderId}
        END
        `;

    const visibilityCondition = getMessageVisibilityCondition(userId);

    const latestMessages = db.selectDistinctOn([participationId], {
        participationId,
        messageId: userMessages.id,
        senderId: userMessages.senderId,
        receiverId: userMessages.receiverId,
        content: userMessages.content,
        createdAt: userMessages.createdAt
    })
        .from(userMessages)
        .where(
            and(
                or(
                    eq(userMessages.senderId, userId),
                    eq(userMessages.receiverId, userId)
                ),
                visibilityCondition
            )
        ).orderBy(
            participationId,
            desc(userMessages.createdAt),
            desc(userMessages.id)
        ).as("latest_messages");

    const cursorCondition = cursor !== undefined ? or(
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(userMessages.createdAt, cursor.createdAt),
            lt(latestMessages.messageId, cursor.id)
        )
    ) : undefined;

    const conversations = await db.select()
        .from(latestMessages)
        .where(cursorCondition)
        .orderBy(
            desc(latestMessages.createdAt),
            desc(latestMessages.messageId)
        )
        .limit(safeLimit + 1);

    const hasMore = conversations.length > safeLimit;
    const resultConversations = conversations.slice(0, safeLimit);
    const lastConversation = resultConversations[resultConversations.length - 1];
    const nextCursor = hasMore && lastConversation
        ? {
            createdAt: lastConversation.createdAt,
            id: lastConversation.messageId
        }
        : null;

    return {
        conversations: resultConversations,
        hasMore,
        nextCursor
    };
}

//* return the message, if there exists a previous conversation between users
export async function findConversationBetweenUsers(userAId: string, userBId: string) {
    const [message] = await db.select({ id: userMessages.id }).from(userMessages)
        .where(
            and(
                or(
                    and(
                        eq(userMessages.senderId, userAId),
                        eq(userMessages.receiverId, userBId)
                    ),
                    and(
                        eq(userMessages.senderId, userBId),
                        eq(userMessages.receiverId, userAId)
                    )
                ),
                isNull(userMessages.deletedForEveryone)
            )).limit(1);

    return !!message;
}

//* returns total number of unread messages between two users -> not read by the receiver
export async function countUnreadMessages(senderId: string, receiverId: string) {
    const result = await db.select({ totalMessages: count() }).from(userMessages)
        .where(
            and(
                eq(userMessages.senderId, senderId),
                eq(userMessages.receiverId, receiverId),
                isNull(userMessages.readAt),
                isNull(userMessages.receiverDeletedAt),
                isNull(userMessages.deletedForEveryone)
            )
        )

    return result[0]?.totalMessages ?? 0;
}

//* returns total number of unread messages -> not read by the receiver
export async function countTotalUnreadMessages(userId: string) {
    const result = await db.select({ totalMessages: count() }).from(userMessages)
        .where(
            and(
                eq(userMessages.receiverId, userId),
                isNull(userMessages.readAt),
                isNull(userMessages.receiverDeletedAt),
                isNull(userMessages.deletedForEveryone)
            )
        )

    return result[0]?.totalMessages ?? 0;
}

//* returns total number of messages between users
export async function countMessagesBetweenUsers(userAId: string, userBId: string) {
    const result = await db.select({ totalMessages: count() }).from(userMessages)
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
    return result[0]?.totalMessages ?? 0;
}