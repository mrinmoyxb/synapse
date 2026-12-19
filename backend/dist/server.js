import { env } from "./config/env.js";
import { createApp } from "./app.js";
async function startServer() {
    const app = await createApp();
    try {
        await app.listen({
            port: env.PORT,
            host: env.HOST,
        });
        app.log.info(`✅ synapse server running at http://${env.HOST}:${env.PORT}`);
    }
    catch (error) {
        app.log.error(error);
        process.exit(1);
    }
    const shutdown = async (signal) => {
        app.log.info(`${signal} received, shutting down...`);
        try {
            await app.close();
            process.exit(0);
        }
        catch (error) {
            app.log.error(error);
            process.exit(1);
        }
    };
    process.once("SIGINT", () => void shutdown("SIGINT"));
    process.once("SIGTERM", () => void shutdown("SIGTERM"));
}
void startServer();
//# sourceMappingURL=server.js.map