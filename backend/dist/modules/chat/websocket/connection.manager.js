import { WebSocket } from "ws";
class ConnectionManager {
    connections;
    constructor() {
        this.connections = new Map();
    }
    addConnection(clientId, socket) {
        this.connections.set(clientId, socket);
    }
    getConnection(clientId) {
        return this.connections.get(clientId);
    }
    removeConnection(clientId) {
        return this.connections.delete(clientId);
    }
    getConnectionCount() {
        return this.connections.size;
    }
    broadcast(message) {
        for (const socket of this.connections.values()) {
            if (socket.readyState === WebSocket.OPEN) {
                socket.send(message);
            }
        }
    }
}
export const connectionManager = new ConnectionManager();
//# sourceMappingURL=connection.manager.js.map