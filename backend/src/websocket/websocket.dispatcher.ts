import { WebSocketEventSchema, WebSocketEvent } from "./websocket.protocol.js";
import { Value } from "@sinclair/typebox/value";
import type WebSocket from "ws";

interface DispatchContext {
    socket: WebSocket;
    userId: string;
}

export async function dispatchEvent(rawMessage: string, context: DispatchContext){
    // let parsed: unknown;
    // try {
    //     parsed = JSON.stringify(rawMessage);
    // }catch {
    //     return Error("invalid")
    // }

    // if(!Value.Check(WebSocketEventSchema, parsed)){
    //     return Error("invalid")
    // }

    // const event = parsed as WebSocketEvent;

    // try {
    //     // switch(event.type) {
    //     //     //

    //     //     default:

    //     // }
    // }

    
}