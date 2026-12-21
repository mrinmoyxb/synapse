import { db } from "../../database/db.index.js";
import { userMessages } from "../../database/schemas/db.messages.schema.js";
import { CreateMessageInput } from "./message.types.js";
import { and, eq } from "drizzle-orm";

export async function createMessage(input: CreateMessageInput){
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
    if(insertedMessage){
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
    
    if(!existingMessage){
        throw new Error("message conflict, but existing record was not found");
    }

    if(existingMessage.receiverId !== receiverId || existingMessage.content !== content){
        throw new Error("idempotency key reused with a different payload");
    }

    return {
        message: existingMessage,
        duplicate: true
    }

}