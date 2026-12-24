ALTER TABLE "user_messages" ALTER COLUMN "client_message_id" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "publicId_index" ON "users" USING btree ("public_id");