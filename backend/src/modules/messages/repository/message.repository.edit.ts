import { db } from "../../../infrastructure/database/db.index.js";
import { userMessages } from "../../../infrastructure/database/schemas/db.messages.schema.js";
import { and, eq, isNull } from "drizzle-orm";


export async function editMessage(messageId: number, userId: string, newMessage: string) {
    const [updatedMessage] = await db.update(userMessages)
        .set({ content: newMessage })
        .where(
            and(
                eq(userMessages.id, messageId),
                eq(userMessages.senderId, userId),
                isNull(userMessages.senderDeletedAt),
                isNull(userMessages.deletedForEveryone)
            )
    ).returning()

    return updatedMessage ?? null;
}