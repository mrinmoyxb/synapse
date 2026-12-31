import { ConflictError, NotFoundError } from "../../../errors/errors.HttpError.js";
import { MessageAtTimestamp, MessageBetweenUsers, MessageBetweenUsersCursor, MessageEdit, MessageInput, SearchMessage, UserMessage } from "../../../types/types.messages.js";
import { createMessage } from "../repository/message.repository.createMessage.js";
import { deleteMessageForUser, deleteMessageForEveryone } from "../repository/message.repository.delete.js";
import { editMessage } from "../repository/message.repository.edit.js";
import { countMessagesBetweenUsers } from "../repository/message.repository.inbox.js";
import { findAllMessagesBetweenUsers, findMessagesBeforeTimestamp, findMessageForParticipant, searchMessageBetweenUsers, findMessagesAfterTimestamp } from "../repository/message.repository.retrieval.js";
import { MessageCursor } from "../repository/message.repository.utils.js";

export async function getUserById(userId: string){
    return true;
}

export async function sendMessageService(message: MessageInput){
    const { clientMessageId, senderId, receiverId, content } = message;

    const existingUser = await getUserById(receiverId);
    if(!existingUser){
        throw new NotFoundError("user not found");
    }                

    return createMessage({
        clientMessageId,
        senderId,
        receiverId,
        content
    });
}

export async function editMessageService(message: MessageEdit){
    return editMessage(message.messageId, message.userId, message.newMessage);
}

export async function deleteMessageForMeService(message: UserMessage){
    return deleteMessageForUser(message.messageId, message.userId);
}

export async function deleteMessageForEveryoneService(message: UserMessage){
    return deleteMessageForEveryone(message.messageId, message.userId);
}

export async function getMessageByIdService(message: UserMessage){
    return findMessageForParticipant(message.userId, message.messageId);
}

export async function getMessagesBetweenUsersService(message: MessageBetweenUsersCursor){
    const existingUser = await getUserById(message.userBId);
    if(!existingUser){
        throw new NotFoundError("user not found");
    }

    const cursor: MessageCursor | undefined = message.cursor ? {
        createdAt: new Date(message.cursor.createdAt),
        id: message.cursor.id
    } : undefined;

    return findAllMessagesBetweenUsers(message.userAId, message.userBId, message.limit, cursor)

}

export async function getMessagesBeforeTimestampService(message: MessageAtTimestamp){
    const existingUser = await getUserById(message.userBId);
    if(!existingUser){
        throw new NotFoundError("user not found");
    }

    const timestamp = new Date(message.date);
    if(Number.isNaN(timestamp.getTime())){
        throw new ConflictError("invalid timestamp")
    }

    return findMessagesBeforeTimestamp(message.userAId, message.userBId, timestamp, 20);
}

export async function getMessagesAfterTimestampService(message: MessageAtTimestamp){
    const existingUser = await getUserById(message.userBId);
    if(!existingUser){
        throw new NotFoundError("user not found");
    }

    const timestamp = new Date(message.date);
    if(Number.isNaN(timestamp.getTime())){
        throw new ConflictError("invalid timestamp")
    }

    return findMessagesAfterTimestamp(message.userAId, message.userBId, timestamp, 20);
}

export async function searchMessagesService(message: SearchMessage){
    const existingUser = await getUserById(message.userBId);
    if(!existingUser){
        throw new NotFoundError("user not found");
    }

    const cursor : MessageCursor | undefined = message.cursor ? {
        createdAt: new Date(message.cursor.createdAt),
        id: message.cursor.id
    } : undefined;

    return searchMessageBetweenUsers(message.userAId, message.userBId, message.searchTerm, message.limit, cursor)
}

export async function countMessagesBetweenUsersService(users: MessageBetweenUsers ){
    const existingUser = await getUserById(users.userBId);
    if(!existingUser){
        throw new NotFoundError("user not found");
    }
    return countMessagesBetweenUsers (users.userAId, users.userBId)
}