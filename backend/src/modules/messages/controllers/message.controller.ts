import { FastifyReply, FastifyRequest } from "fastify";
import { MsgRequest } from "../../../types/types.MsgInput.js";

export function sendMessage(req: FastifyRequest<{Body: MsgRequest}>, res: FastifyReply){
    const { clientMessageId, receiverId, content } = req.body;
    
}

export function editMessage(){

}

export function deleteMessageForMe(){

}

export function deleteMessageForEveryone(){

}

export function retrieveMessage(){

}

export function messageHistory(){

}