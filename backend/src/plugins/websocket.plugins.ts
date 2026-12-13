import websocket from "@fastify/websocket";
import type { FastifyInstance } from "fastify";

// export async function registerWebSocket(app: FastifyInstance){
//     await app.register(websocket, {
//         options: {
//             maxPayload: 64 * 1024
//         }
//     })
// }

export default websocket;