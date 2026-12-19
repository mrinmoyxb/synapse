import { connectionManager } from "./connection.manager.js";
export class Broadcaster {
    broadcast(message) {
        connectionManager.broadcast(message);
    }
}
export const broadcaster = new Broadcaster();
//# sourceMappingURL=broadcaster.js.map