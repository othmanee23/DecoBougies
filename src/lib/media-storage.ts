import { s3Storage } from '@payloadcms/storage-s3'

export function mediaStorage(env: NodeJS.ProcessEnv) {
  const enabled = env.MEDIA_STORAGE === 's3'
  if (env.MEDIA_STORAGE && !['local', 's3'].includes(env.MEDIA_STORAGE)) {
    throw new Error('MEDIA_STORAGE must be local or s3')
  }
  if (enabled) {
    for (const name of ['S3_ENDPOINT', 'S3_REGION', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY']) {
      if (!env[name]) throw new Error(`Missing storage configuration: ${name}`)
    }
    const endpoint = new URL(env.S3_ENDPOINT!)
    if (endpoint.protocol !== 'https:' && !(env.NODE_ENV === 'test' && endpoint.hostname === '127.0.0.1')) {
      throw new Error('Storage endpoint requires HTTPS')
    }
  }
  return s3Storage({
    enabled,
    alwaysInsertFields: true,
    bucket: env.S3_BUCKET || 'unused-local-storage',
    collections: { media: true },
    clientUploads: false,
    disableLocalStorage: true,
    config: {
      endpoint: enabled ? env.S3_ENDPOINT : undefined,
      region: env.S3_REGION || 'eu-west-1',
      forcePathStyle: true,
      credentials: enabled ? {
        accessKeyId: env.S3_ACCESS_KEY_ID!,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY!,
      } : undefined,
    },
  })
}
