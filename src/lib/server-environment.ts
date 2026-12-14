export interface ServerEnvironment {
  NODE_ENV?: string
  NEXT_PHASE?: string
  ALLOW_LOCAL_SQLITE?: string
  DB_DRIVER?: string
  DATABASE_URL?: string
  PAYLOAD_SECRET?: string
  SITE_URL?: string
}

export function productionEnvironmentErrors(env: ServerEnvironment): string[] {
  if (env.NODE_ENV !== 'production') return []
  if (env.NEXT_PHASE === 'phase-production-build' && env.ALLOW_LOCAL_SQLITE === 'true') return []

  const errors: string[] = []
  if (env.DB_DRIVER !== 'postgres') errors.push('DB_DRIVER must be postgres at runtime')
  try {
    const databaseURL = new URL(env.DATABASE_URL ?? '')
    if (!['postgres:', 'postgresql:'].includes(databaseURL.protocol) || !databaseURL.hostname) errors.push('DATABASE_URL must be a PostgreSQL URL with a host')
  } catch {
    errors.push('DATABASE_URL must be a PostgreSQL URL with a host')
  }
  if (!env.PAYLOAD_SECRET || env.PAYLOAD_SECRET.length < 32) errors.push('PAYLOAD_SECRET must contain at least 32 characters')
  try {
    const siteURL = new URL(env.SITE_URL ?? '')
    if (siteURL.protocol !== 'https:' || !siteURL.hostname) errors.push('SITE_URL must be the approved HTTPS origin')
  } catch {
    errors.push('SITE_URL must be the approved HTTPS origin')
  }
  return errors
}

export function assertProductionEnvironment(env: ServerEnvironment): void {
  const errors = productionEnvironmentErrors(env)
  if (errors.length) throw new Error(`Invalid production server configuration: ${errors.join('; ')}`)
}
