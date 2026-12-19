import { writeFileSync } from 'node:fs'

// Refuse an incomplete hosted runtime before opening a listening socket.
const required = ['DATABASE_URL', 'PAYLOAD_SECRET', 'SITE_URL', 'S3_ENDPOINT',
  'S3_REGION', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY']
if (required.some((name) => !process.env[name])) {
  throw new Error('Missing required container runtime configuration')
}
if (process.env.DB_DRIVER !== 'postgres' || process.env.MEDIA_STORAGE !== 's3'
  || process.env.ALLOW_LOCAL_SQLITE === 'true'
  || process.env.PAYLOAD_SECRET.length < 32) {
  throw new Error('Invalid container database, storage or session configuration')
}
let validURLs = false
try {
  validURLs = ['postgres:', 'postgresql:'].includes(new URL(process.env.DATABASE_URL).protocol)
    && new URL(process.env.SITE_URL).protocol === 'https:'
} catch { /* Never include a malformed credential-bearing URL in an error. */ }
if (!validURLs) {
  throw new Error('Container requires PostgreSQL and an HTTPS site origin')
}
// Supply the public provider CA at runtime, never disable TLS verification.
if (process.env.SUPABASE_CA_PEM) {
  writeFileSync('/tmp/deco-database-ca.pem', process.env.SUPABASE_CA_PEM, { mode: 0o600 })
  process.env.NODE_EXTRA_CA_CERTS = '/tmp/deco-database-ca.pem'
}
const { spawn } = await import('node:child_process')
const server = spawn(process.execPath, ['server.js'], { stdio: 'inherit', env: process.env })
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.kill(signal))
server.on('exit', (code) => process.exit(code ?? 1))
server.on('error', () => process.exit(1))
