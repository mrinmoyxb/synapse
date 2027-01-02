import { FastifyReply, FastifyRequest } from "fastify";
import { MessageRequest } from "../../../types/types.messages.js";
import { InvalidRequest } from "../../../errors/errors.HttpError.js";
import { deleteMessageForEveryoneService, deleteMessageForMeService, editMessageService, getMessageByIdService, getMessagesBetweenUsersService, sendMessageService } from "../services/services.messages.js";
import { MessageCursorRequest } from "../repository/message.repository.utils.js";

const senderId: string = "101";

export async function sendMessageController(req: FastifyRequest<{Body: MessageRequest}>, res: FastifyReply){
    const { clientMessageId, receiverId, content } = req.body;

    if(!content.trim()){
        throw new InvalidRequest("content can't be empty");
    }

    const result = await sendMessageService({clientMessageId: clientMessageId, senderId: senderId, receiverId: receiverId, content: content.trim()});
    return res.status(201).send(result);
}

export async function getMessageController(req: FastifyRequest<{Body: {messageId: number}}>, res: FastifyReply){
    const { messageId  } = req.body;

    const result =  await getMessageByIdService({messageId: messageId, userId: senderId});
    return res.status(200).send(result);
}

export async function getMessagesController(req: FastifyRequest<{Body: {receiverId: string, limit: number, cursor?: MessageCursorRequest}}>, res: FastifyReply){
    const { receiverId, limit, cursor } = req.body;

    const result = await getMessagesBetweenUsersService({userAId: senderId, userBId: receiverId, limit, cursor });
    return res.status(200).send(result);
}

export async function editMessageController(req: FastifyRequest<{Body: {messageId: number, newMessage: string}}>, res: FastifyReply){
    const { messageId, newMessage } = req.body;
    if(!newMessage.trim()){
        throw new InvalidRequest("content can't be empty")
    }

    const result = await editMessageService({messageId: messageId, newMessage: newMessage.trim(), userId: senderId});
    return res.status(200).send(result);
}

export async function deleteMessageForMeController(req: FastifyRequest<{Body: {messageId: number}}>, res: FastifyReply){
    const { messageId } = req.body;
    
    const result =  await deleteMessageForMeService({messageId: messageId, userId: senderId});
    return res.status(200).send(result);
}

export async function deleteMessageForEveryoneController(req: FastifyRequest<{Body: {messageId: number}}>, res: FastifyReply){
    const { messageId } = req.body;
    
    const result =  await deleteMessageForEveryoneService({messageId: messageId, userId: senderId});
    return res.status(200).send(result);
}

export async function forwardMessageController(req: FastifyRequest, res: FastifyReply){
}

export async function replyToMessageController(req: FastifyRequest, res: FastifyReply){

}

export async function reactToMessageController(req: FastifyRequest, res: FastifyReply){

}
