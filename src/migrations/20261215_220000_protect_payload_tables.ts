import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'

// Payload accesses these tables through its database connection. Supabase's
// public API roles must never inherit access to CMS or customer records.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $protect$
    DECLARE
      table_name text;
      role_name text;
      sequence_name text;
    BEGIN
      FOREACH table_name IN ARRAY ARRAY[
        'users_sessions', 'users', 'categories', 'collections', 'products',
        'products_rels', 'media', 'orders_lines', 'orders_history', 'orders',
        'leads', 'payload_kv', 'payload_locked_documents',
        'payload_locked_documents_rels', 'payload_preferences',
        'payload_preferences_rels', 'payload_migrations', 'articles',
        'site_settings_navigation', 'site_settings_footer_links', 'site_settings',
        'site_settings_shop_navigation', 'legacy_pages', 'legacy_pages_blocks_v4_markup'
      ] LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
        EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM PUBLIC', table_name);
        sequence_name := pg_get_serial_sequence(format('public.%I', table_name), 'id');
        FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated'] LOOP
          IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = role_name) THEN
            EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM %I', table_name, role_name);
            IF sequence_name IS NOT NULL THEN
              EXECUTE format('REVOKE ALL PRIVILEGES ON SEQUENCE %s FROM %I', sequence_name, role_name);
            END IF;
          END IF;
        END LOOP;
      END LOOP;
    END $protect$;
  `)
}

export async function down(): Promise<void> {
  throw new Error('Security migration cannot be reversed automatically. Review access grants and restore from a reviewed backup if required.')
}
