import { sql } from '@payloadcms/db-postgres'
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "legacy_pages" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "path" varchar NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE TABLE "legacy_pages_blocks_v4_markup" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "section_name" varchar NOT NULL,
      "html" varchar NOT NULL,
      "block_name" varchar
    );
    ALTER TABLE "legacy_pages_blocks_v4_markup" ADD CONSTRAINT "legacy_pages_blocks_v4_markup_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legacy_pages"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "legacy_pages_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legacy_pages_fk" FOREIGN KEY ("legacy_pages_id") REFERENCES "public"."legacy_pages"("id") ON DELETE cascade ON UPDATE no action;
    CREATE UNIQUE INDEX "legacy_pages_path_idx" ON "legacy_pages" USING btree ("path");
    CREATE INDEX "legacy_pages_updated_at_idx" ON "legacy_pages" USING btree ("updated_at");
    CREATE INDEX "legacy_pages_created_at_idx" ON "legacy_pages" USING btree ("created_at");
    CREATE INDEX "legacy_pages_blocks_v4_markup_order_idx" ON "legacy_pages_blocks_v4_markup" USING btree ("_order");
    CREATE INDEX "legacy_pages_blocks_v4_markup_parent_id_idx" ON "legacy_pages_blocks_v4_markup" USING btree ("_parent_id");
    CREATE INDEX "legacy_pages_blocks_v4_markup_path_idx" ON "legacy_pages_blocks_v4_markup" USING btree ("_path");
    CREATE INDEX "payload_locked_documents_rels_legacy_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("legacy_pages_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX "payload_locked_documents_rels_legacy_pages_id_idx";
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_legacy_pages_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "legacy_pages_id";
    DROP TABLE "legacy_pages_blocks_v4_markup" CASCADE;
    DROP TABLE "legacy_pages" CASCADE;`)
}
