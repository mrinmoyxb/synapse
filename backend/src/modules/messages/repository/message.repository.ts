import { db } from "../../database/db.index.js";
import { userMessages } from "../../database/schemas/db.messages.schema.js";
import { CreateMessageInput } from "./message.types.js";
import { and, eq, or, desc, inArray, lt, sql, isNotNull, isNull, count, ilike } from "drizzle-orm";

//! A. Message Retrieval 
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

// pending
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

//! B. Check Idempotency
// return a message that matches the given clientMessageId and senderId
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

//! C. Create Message
// this method inserts the data in the db, first checks the idempotency key(senderId + clientMessageId) so that there's no duplicates
export async function createMessage(input: CreateMessageInput) {
    const { clientMessageId, senderId, receiverId, content } = input;
    const [insertedMessage] = await db.insert(userMessages).values({
        clientMessageId,
        senderId,
        receiverId,
        content
    })
        .onConflictDoNothing({
            target: [
                userMessages.senderId,
                userMessages.clientMessageId
            ]
        })
        .returning();

    // inserted new message
    if (insertedMessage) {
        return {
            message: insertedMessage,
            duplicate: false
        }
    }

    // failed to insert message which means idempotency key already exists
    const [existingMessage] = await db.select()
        .from(userMessages)
        .where(
            and(
                eq(userMessages.senderId, senderId),
                eq(userMessages.clientMessageId, clientMessageId)
            )
        )
        .limit(1)

    if (!existingMessage) {
        throw new Error("message conflict, but existing record was not found");
    }

    if (existingMessage.receiverId !== receiverId || existingMessage.content !== content) {
        throw new Error("idempotency key reused with a different payload");
    }

    return {
        message: existingMessage,
        duplicate: true
    }

}

//! D. Conversation / inbox retrieval 
export async function findConversationsForUser(userId: string, limit: number, cursor?: { createdAt: Date, id: number }) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const participationId = sql<string>`
        CASE 
            WHEN ${userMessages.senderId} = ${userId} THEN ${userMessages.receiverId} // A -> B: if senderID = givenId(A), then return receiverID which is B; if senderID != givenID(A) return senderId
            ELSE ${userMessages.senderId}
        END
        `;
    const visibilityCondition = and(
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
    );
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

    const cursorCondition = cursor ? or(
        lt(userMessages.createdAt, cursor.createdAt),
        and(
            eq(latestMessages.createdAt, cursor.createdAt),
            lt(userMessages.id, cursor.id)
        )
    ) : undefined;

    const conversations = await db.select()
        .from(userMessages)
        .where(cursorCondition)
        .orderBy(
            desc(userMessages.createdAt),
            desc(userMessages.id)
        )
        .limit(limit+1);

    const hasMore = conversations.length > safeLimit;
    const resultConversations = conversations.slice(0, safeLimit);
    const lastConversation =
        resultConversations[resultConversations.length - 1];
    const nextCursor = hasMore && lastConversation
        ? {
            createdAt: lastConversation.createdAt,
            id: lastConversation.id
        }
        : null;

    return {
        conversations: resultConversations,
        hasMore,
        nextCursor
    };
}

// return true or false, if there exists a previous conversation between users
export async function findConversationBetweenUsers(userAId: string, userBId: string) {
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
            )).limit(1);

    return message ? true : false
}

// returns number of unread messages
export async function countUnreadMessages(senderId: string, receiverId: string) {
    const [{ totalMessages }]: any = await db.select({ totalMessages: count() }).from(userMessages)
        .where(
            and(
                eq(userMessages.senderId, senderId),
                eq(userMessages.receiverId, receiverId),
                isNull(userMessages.readAt),
                isNull(userMessages.senderDeletedAt),
                isNull(userMessages.deletedForEveryone)
            )
        )

    return totalMessages ?? 0;
}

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