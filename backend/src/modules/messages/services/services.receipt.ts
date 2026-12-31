import { MessageBetweenUsers, MessageBetweenUsersCursor, MessageReadAndDelivered, MessagesReadAndDelivered } from "../../../types/types.messages.js";
import { getUserById } from "./services.messages.js";
import { NotFoundError } from "../../../errors/errors.HttpError.js";
import { findUnreadMessages, markMessageAsDelivered, markMessageAsRead, markMessagesAsDelivered, markMessagesAsRead } from "../repository/message.repository.delivery.js";
import { MessageCursor } from "../repository/message.repository.utils.js";
import { countTotalUnreadMessages, countUnreadMessages } from "../repository/message.repository.inbox.js";

export async function markMessageAsDeliveredService(message: MessageReadAndDelivered) {
    const existingUser = await getUserById(message.userBId);
    if (!existingUser) {
        throw new NotFoundError("user not found");
    }

    return markMessageAsDelivered(message.messageId, message.userAId, message.userBId);
}

export async function markMessagesAsDeliveredService(message: MessagesReadAndDelivered) {
    const existingUser = await getUserById(message.userBId);
    if (!existingUser) {
        throw new NotFoundError("user not found");
    }

    return markMessagesAsDelivered(message.messageIds, message.userAId, message.userBId);
}

export async function markMessageAsReadService(message: MessageReadAndDelivered) {
    const existingUser = await getUserById(message.userBId);
    if (!existingUser) {
        throw new NotFoundError("user not found");
    }

    return markMessageAsRead(message.messageId, message.userAId, message.userBId);
}

export async function markMessagesAsReadService(message: MessagesReadAndDelivered) {
    const existingUser = await getUserById(message.userBId);
    if (!existingUser) {
        throw new NotFoundError("user not found");
    }

    return markMessagesAsRead(message.messageIds, message.userAId, message.userBId);
}

export async function markConversationAsRead() {

}

export async function getUnreadMessages(message: MessageBetweenUsersCursor) {
    const existingUser = await getUserById(message.userBId);
    if (!existingUser) {
        throw new NotFoundError("user not found");
    }

    const cursor: MessageCursor | undefined = message.cursor ? {
        createdAt: new Date(message.cursor.createdAt),
        id: message.cursor.id
    }: undefined

    return findUnreadMessages(message.userAId, message.userBId, message.limit, cursor)
}

export async function countUnreadMessagesService(userAId: string) {
    return countTotalUnreadMessages(userAId);
}

export async function getUnreadCountForConversationService(message: MessageBetweenUsers) {
    const existingUser = await getUserById(message.userBId);
    if (!existingUser) {
        throw new NotFoundError("user not found");
    }

    return countUnreadMessages(message.userAId, message.userBId);
}

export async function getMessageReceiptStatus() {

}

export async function getMessageReceipts() {

}