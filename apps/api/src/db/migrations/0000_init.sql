CREATE TYPE "public"."currency" AS ENUM('UAH', 'EUR', 'USD');
CREATE TYPE "public"."media_status" AS ENUM('uploading', 'processing', 'ready', 'failed');
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"user_agent" text,
	"ip_address" text,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);

CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);

CREATE TABLE "galleries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"share_token" text NOT NULL,
	"expires_at" timestamp with time zone,
	"included_count" integer NOT NULL,
	"extra_price" integer NOT NULL,
	"currency" "currency" NOT NULL,
	"trashed_at" timestamp with time zone,
	"selection_submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "galleries_share_token_unique" UNIQUE("share_token")
);

CREATE TABLE "gallery_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"media_id" uuid NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "gallery_media" (
	"id" uuid PRIMARY KEY NOT NULL,
	"gallery_id" uuid NOT NULL,
	"media_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"liked_at" timestamp with time zone,
	"is_cover" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gallery_media_media_id_unique" UNIQUE("media_id")
);

CREATE TABLE "media" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"original_name" text NOT NULL,
	"storage_key" text NOT NULL,
	"preview_key" text,
	"status" "media_status" NOT NULL,
	"content_type" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"width" integer,
	"height" integer,
	"taken_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_storage_key_unique" UNIQUE("storage_key")
);

ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "galleries" ADD CONSTRAINT "galleries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "gallery_comments" ADD CONSTRAINT "gallery_comments_media_id_gallery_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."gallery_media"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "gallery_media" ADD CONSTRAINT "gallery_media_gallery_id_galleries_id_fk" FOREIGN KEY ("gallery_id") REFERENCES "public"."galleries"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "gallery_media" ADD CONSTRAINT "gallery_media_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "media" ADD CONSTRAINT "media_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "galleries_user_id_idx" ON "galleries" USING btree ("user_id");
CREATE INDEX "gallery_comments_media_id_idx" ON "gallery_comments" USING btree ("media_id");
CREATE INDEX "gallery_media_gallery_position_idx" ON "gallery_media" USING btree ("gallery_id","position");
CREATE UNIQUE INDEX "gallery_media_one_cover_idx" ON "gallery_media" USING btree ("gallery_id") WHERE "gallery_media"."is_cover";
CREATE INDEX "media_user_status_idx" ON "media" USING btree ("user_id","status");