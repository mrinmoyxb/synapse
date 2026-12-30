import { MsgInput } from "../../../types/types.MsgInput.js";
import { createMessage } from "../repository/message.repository.createMessage.js";
import { findAllMessagesBetweenUsers } from "../repository/message.repository.retrieval.js";
import { MessageCursor } from "../repository/message.repository.utils.js";

// dummy function 
export async function userExists(userId: string){
    return true;
}

export async function sendMessageService(msgInput: MsgInput){
    const existingUser = await userExists(msgInput.receiverId);
    if(!existingUser){
        return Error("user not found");
    }

    const msg = {
        clientMessageId: msgInput.clientMessageId,
        senderId: msgInput.senderId,
        receiverId: msgInput.receiverId,
        content: msgInput.content
    }
    
    return createMessage(msg);

}

export async function fetchMessageService(userAId: string, userBId: string, limit: number, cursor?: MessageCursor){
    const existingUser = await userExists(userBId);
    if(!existingUser){
        return Error("user not found");
    }

    return findAllMessagesBetweenUsers(userAId, userBId, limit, cursor);
}