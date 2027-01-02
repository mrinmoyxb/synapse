import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../../config/env.js";
import * as authSchema from "./schemas/auth.schema.js";
import * as appSchema from "./schemas/db.users.schema.js";
import * as messageSchema from "./schemas/db.messages.schema.js";

const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: 12,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000
});

export const db = drizzle({ client: pool, schema: { ...authSchema, ...appSchema, ...messageSchema } });
