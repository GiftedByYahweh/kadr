CREATE TYPE "public"."job_status" AS ENUM('pending', 'running', 'done', 'failed');
CREATE TYPE "public"."job_type" AS ENUM('media.preview');
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"type" "job_type" NOT NULL,
	"payload" jsonb NOT NULL,
	"status" "job_status" NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"run_after" timestamp with time zone DEFAULT now() NOT NULL,
	"last_error" text,
	"locked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX "jobs_status_run_after_idx" ON "jobs" USING btree ("status","run_after");