import { pgTable, serial, timestamp, uuid, varchar, index, uniqueIndex } from "drizzle-orm/pg-core";
import { appUsers } from "./db.users.schema.js";

export const userMessages = pgTable("user_messages", {
    id: serial("id").primaryKey(),
    clientMessageId: uuid("client_message_id").notNull(),
    senderId: uuid("sender_id").references(()=>appUsers.publicId, { onDelete: "cascade" }).notNull(),
    receiverId: uuid("receiver_id").references(()=>appUsers.publicId).notNull(),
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
        index("messages_sender_receiver_created_idx").on(table.senderId, table.receiverId, table.createdAt, table.id),
        index("messages_receiver_sender_created_index").on(table.receiverId, table.senderId, table.createdAt, table.id),
        index("message_created_at_index").on(table.createdAt),
    ]
)
