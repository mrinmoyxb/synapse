import "dotenv/config";
import { Type, type Static } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";

function getPort(): number {
    const port = Number(process.env.PORT ?? 3000);
    if(!Number.isInteger(port) || port < 1 || port > 65535){
        throw new Error("invalid PORT configuration");
    }
    return port;
}

const EnvSchema = Type.Object({
    NODE_ENV: Type.Optional(
        Type.Union([
            Type.Literal("development"),
            Type.Literal("production"),
            Type.Literal("test")
        ])
    ),
    PORT: Type.Optional(Type.String({
        pattern: "^[0-9]+$"
    })),
    HOST: Type.String({minLength: 1, maxLength: 255}),
    DATABASE_URL: Type.String({minLength: 1}),
    // DATABSE_URL_POOLED: Type.String({minLength: 1}),
    BETTER_AUTH_SECRET: Type.String({
        minLength: 32
    }),
    BETTER_AUTH_URL: Type.String({
        format: "uri"
    }),
    CLIENT_ORIGIN: Type.String({
        format: "uri"
    })
});

type EnvType = Static<typeof EnvSchema>;
const parsedEnv = process.env as EnvType;

if(!Value.Check(EnvSchema, process.env)){
    const errors = [...Value.Errors(EnvSchema, process.env)];
    throw new Error(`invalid environment variables: ${errors.map(e=>`${e.path}: ${e.message}`).join(", ")}`);
}

export const env = {
    NODE_ENV: parsedEnv.NODE_ENV ?? "development",
    HOST: parsedEnv.HOST,
    PORT: getPort(),
    DATABASE_URL: parsedEnv.DATABASE_URL,
    BETTER_AUTH_SECRET: parsedEnv.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: parsedEnv.BETTER_AUTH_URL,
    CLIENT_ORIGIN: parsedEnv.CLIENT_ORIGIN
};