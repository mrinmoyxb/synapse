import "dotenv/config";
function getPort() {
    const port = Number(process.env.PORT ?? 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("invalid PORT configuration");
    }
    return port;
}
export const env = {
    NODE_ENV: process.env.NODE_ENV ?? "development",
    PORT: getPort(),
    HOST: process.env.HOST ?? "127.0.0.1",
};
//# sourceMappingURL=env.js.map