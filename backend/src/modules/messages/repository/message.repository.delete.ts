import { db } from "../../../infrastructure/database/db.index.js";
import { userMessages } from "../../../infrastructure/database/schemas/db.messages.schema.js";
import { and, eq, or, desc, lt, sql, isNull, count } from "drizzle-orm";
import { getCursorCondition, getMessageVisibilityCondition, MessageCursor } from "./message.repository.utils.js";

//! G. Delete
//* Rules: 
//* 1. Sender can perform both "delete for me" and "delete for everyone", 
//* 2. Receiver can perfrom only "delete for me"
//* 3. For "delete for everyone", the message will be deleted for both sender and user, hence we will set "deletedForEveryone"
//* 4. "delete for me" it is valid for both sender and receiver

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
