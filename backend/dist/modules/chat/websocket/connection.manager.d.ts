import { WebSocket } from "ws";
declare class ConnectionManager {
    private connections;
    constructor();
    addConnection(clientId: string, socket: WebSocket): void;
    getConnection(clientId: string): WebSocket | undefined;
    removeConnection(clientId: string): boolean;
    getConnectionCount(): number;
    broadcast(message: string): void;
}
export declare const connectionManager: ConnectionManager;
export {};
