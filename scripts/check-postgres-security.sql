-- Run only against the disposable local test database after Payload migrations.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'orders') THEN
    RAISE EXCEPTION 'Payload tables are missing';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity) THEN
    RAISE EXCEPTION 'A public table lacks row security';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND
      (has_table_privilege('anon', format('%I.%I', schemaname, tablename), 'SELECT') OR
       has_table_privilege('authenticated', format('%I.%I', schemaname, tablename), 'SELECT'))
  ) THEN
    RAISE EXCEPTION 'A Supabase API role can read a Payload table';
  END IF;
END $$;
