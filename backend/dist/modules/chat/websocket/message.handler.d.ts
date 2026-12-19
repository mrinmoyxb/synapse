import { WebSocket } from "ws";
export declare function handleMessage(socket: WebSocket, clientId: string, rawMessage: Buffer): void;
