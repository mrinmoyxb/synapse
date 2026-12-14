import { WebSocket } from "ws";

class ConnectionManager {
    private connections: Map<string, WebSocket>;

    constructor(){
        this.connections = new Map();
    }

    addConnection(clientId: string, socket: WebSocket): void {
        this.connections.set(clientId, socket);
    }

    getConnection(clientId: string): WebSocket | undefined {
        return this.connections.get(clientId);
    }

    removeConnection(clientId: string): boolean {
        return this.connections.has(clientId);
    }

    getConnectionCount(): number {
        return this.connections.size;
    }

    broadcast(message: string): void {
        for(const [clientId, socket] of this.connections) {
            if(socket.readyState === WebSocket.OPEN){
                socket.send(message); 
            }
        }
    }
}

export const connectionManager = new ConnectionManager();