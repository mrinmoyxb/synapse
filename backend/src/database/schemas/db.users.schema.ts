import { pgTable, uuid, varchar, serial, timestamp, index } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    publicId: uuid("public_id").defaultRandom().notNull().unique(),
    name: varchar("name", { length: 100 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    createdAt: timestamp("createdAt", { withTimezone: true}).defaultNow().notNull()
}, 
    (table)=>([
        index("publicId_index").on(table.publicId)
    ])
);