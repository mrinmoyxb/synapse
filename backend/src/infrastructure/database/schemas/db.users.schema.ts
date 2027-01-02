import { pgTable, uuid, varchar, serial, timestamp, index } from "drizzle-orm/pg-core";
import { user } from "./auth.schema.js";

export const appUsers = pgTable("app_users", {
    id: serial("id").primaryKey(),
    publicId: uuid("public_id").defaultRandom().notNull().unique(),
    name: varchar("name", { length: 100 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    authUserId: varchar("auth_user_id", { length: 255 }).notNull().unique().references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("createdAt", { withTimezone: true}).defaultNow().notNull()
}, 
    (table)=>([
        index("publicId_index").on(table.publicId),
        index("authUserId_index").on(table.authUserId)
    ])
);
