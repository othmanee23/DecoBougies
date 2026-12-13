import { sql } from '@payloadcms/db-postgres'
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_articles_status" AS ENUM('draft', 'published');
    CREATE TABLE "articles" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "slug" varchar NOT NULL,
      "excerpt" varchar NOT NULL,
      "body" varchar NOT NULL,
      "cover_id" integer,
      "status" "enum_articles_status" DEFAULT 'draft' NOT NULL,
      "published_at" timestamp(3) with time zone,
      "seo_title" varchar,
      "seo_description" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    ALTER TABLE "articles" ADD CONSTRAINT "articles_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "articles_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
    CREATE UNIQUE INDEX "articles_slug_idx" ON "articles" USING btree ("slug");
    CREATE INDEX "articles_cover_idx" ON "articles" USING btree ("cover_id");
    CREATE INDEX "articles_status_idx" ON "articles" USING btree ("status");
    CREATE INDEX "articles_published_at_idx" ON "articles" USING btree ("published_at");
    CREATE INDEX "articles_updated_at_idx" ON "articles" USING btree ("updated_at");
    CREATE INDEX "articles_created_at_idx" ON "articles" USING btree ("created_at");
    CREATE INDEX "payload_locked_documents_rels_articles_id_idx" ON "payload_locked_documents_rels" USING btree ("articles_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX "payload_locked_documents_rels_articles_id_idx";
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_articles_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "articles_id";
    DROP TABLE "articles" CASCADE;
    DROP TYPE "public"."enum_articles_status";`)
}
