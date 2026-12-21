CREATE TABLE "user_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_message_id" uuid,
	"sender_id" uuid NOT NULL,
	"receiver_id" uuid NOT NULL,
	"content" varchar(5000) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"delivered_at" timestamp with time zone,
	"read_at" timestamp with time zone,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"public_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_public_id_unique" UNIQUE("public_id"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "user_messages" ADD CONSTRAINT "user_messages_sender_id_users_public_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("public_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_messages" ADD CONSTRAINT "user_messages_receiver_id_users_public_id_fk" FOREIGN KEY ("receiver_id") REFERENCES "public"."users"("public_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "sender_client_message_unique" ON "user_messages" USING btree ("sender_id","client_message_id");--> statement-breakpoint
CREATE INDEX "sender_idx" ON "user_messages" USING btree ("sender_id");--> statement-breakpoint
CREATE INDEX "receiver_idx" ON "user_messages" USING btree ("receiver_id");--> statement-breakpoint
CREATE INDEX "message_created_at_index" ON "user_messages" USING btree ("created_at");