import { pgTable, serial, timestamp, uuid, varchar, index, uniqueIndex } from "drizzle-orm/pg-core";
import { users } from "./db.users.schema.js";

export const userMessages = pgTable("user_messages", {
    id: serial("id").primaryKey(),
    clientMessageId: uuid("client_message_id").notNull(),
    senderId: uuid("sender_id").references(()=>users.publicId, { onDelete: "cascade" }).notNull(),
    receiverId: uuid("receiver_id").references(()=>users.publicId).notNull(),
    content: varchar("content", { length: 5000 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    readAt: timestamp("read_at", { withTimezone: true }),
    senderDeletedAt: timestamp("sender_deleted_at", { withTimezone: true }),
    receiverDeletedAt: timestamp("receiver_deleted_at", { withTimezone: true }),
    deletedForEveryone: timestamp("deleted_for_everyone", { withTimezone: true})
}, 
    (table) => [
        uniqueIndex("sender_client_message_unique").on(table.senderId, table.clientMessageId),
        index("sender_idx").on(table.senderId),
        index("receiver_idx").on(table.receiverId),
        index("message_created_at_index").on(table.createdAt),
    ]
)