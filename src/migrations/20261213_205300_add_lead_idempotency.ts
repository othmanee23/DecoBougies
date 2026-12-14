import { sql } from '@payloadcms/db-postgres'
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "leads" ADD COLUMN "request_id" varchar;
    CREATE UNIQUE INDEX "leads_request_id_idx" ON "leads" USING btree ("request_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX "leads_request_id_idx";
    ALTER TABLE "leads" DROP COLUMN "request_id";`)
}
