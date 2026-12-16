import pg from 'pg'

// This command only reads PostgreSQL catalogs. It never initializes Payload.
const ref = process.env.SUPABASE_PROJECT_REF
let url
try {
  url = new URL(process.env.DATABASE_URL ?? '')
} catch {
  console.error('Set DATABASE_URL in the protected environment file.')
  process.exit(1)
}
const direct = url.hostname === `db.${ref}.supabase.co`
const pooler = url.hostname.endsWith('.pooler.supabase.com') && decodeURIComponent(url.username).endsWith(`.${ref}`)
if (!ref || !/^[a-z0-9]{20}$/.test(ref) || !['postgres:', 'postgresql:'].includes(url.protocol) || (!direct && !pooler)) {
  console.error('The database endpoint does not match SUPABASE_PROJECT_REF.')
  process.exit(1)
}
if (!['require', 'verify-full'].includes(url.searchParams.get('sslmode'))) {
  console.error('DATABASE_URL must include sslmode=require or sslmode=verify-full.')
  process.exit(1)
}

const client = new pg.Client({ connectionString: url.toString(), connectionTimeoutMillis: 10000, statement_timeout: 10000 })
try {
  await client.connect()
  await client.query('BEGIN READ ONLY')
  const version = await client.query('SHOW server_version')
  const tables = await client.query(`SELECT c.relname AS name, c.relrowsecurity AS rls
    FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') ORDER BY c.relname`)
  await client.query('ROLLBACK')
  console.log(JSON.stringify({ version: version.rows[0].server_version, publicTables: tables.rows }, null, 2))
} catch (error) {
  console.error(`Read-only database inspection failed (${typeof error.code === 'string' ? error.code : 'connection error'}).`)
  process.exitCode = 1
} finally {
  await client.end().catch(() => {})
}
