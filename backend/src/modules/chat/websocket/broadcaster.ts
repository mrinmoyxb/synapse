import { connectionManager } from "./connection.manager.js";

export class Broadcaster {
    broadcast(message: string): void {
        connectionManager.broadcast(message);
    }
}

export const broadcaster = new Broadcaster();