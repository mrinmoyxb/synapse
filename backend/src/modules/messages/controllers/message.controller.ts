// import { FastifyReply, FastifyRequest } from "fastify";
// import { MsgFetch, MsgRequest } from "../../../types/types.messages.js";
// import { sendMessageService, fetchMessageService } from "../services/message.service.js";

// export async function sendMessage(req: FastifyRequest<{Body: MsgRequest}>, res: FastifyReply){
//     const { clientMessageId, receiverId, content } = req.body;
//     const msg = {
//         clientMessageId: clientMessageId,
//         senderId: "userA101",
//         receiverId: receiverId,
//         content: content
//     }
//     const response = await sendMessageService(msg)
//     return res.send(response).status(200);
// }

// export function editMessage(){

// }

// export function deleteMessageForMe(){

// }

// export function deleteMessageForEveryone(){

// }

// export async function retrieveMessage(req: FastifyRequest<{Body: MsgFetch}>, res: FastifyReply){
//     const { userBId, limit, cursor } = req.body;

//     const messageCursor = cursor
//         ? {
//             createdAt: new Date(cursor.createdAt),
//             id: cursor.id
//         }
//         : undefined;

//     const response = await fetchMessageService("userA101", userBId, limit, messageCursor)
//     return res.send(response).status(200);
// }

// export function messageHistory(){

// }