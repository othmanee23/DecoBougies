import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import sharp from 'sharp'

assert.equal(process.env.NODE_ENV, 'test')
assert.equal(process.env.MEDIA_STORAGE, 's3')
assert.equal(new URL(process.env.S3_ENDPOINT!).hostname, '127.0.0.1')
assert.equal(new URL(process.env.DATABASE_URL!).hostname, '127.0.0.1')
assert.equal(new URL(process.env.DATABASE_URL!).pathname, '/deco_test')
assert.equal(process.env.S3_BUCKET, 'deco-media-test')
const require = createRequire(import.meta.url)
const { S3Client, CreateBucketCommand, ListObjectsV2Command, GetObjectCommand } = require(require.resolve('@aws-sdk/client-s3', { paths: [require.resolve('@payloadcms/storage-s3')] }))
const s3 = new S3Client({ endpoint: process.env.S3_ENDPOINT, region: process.env.S3_REGION, forcePathStyle: true, credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY } })
const Bucket = process.env.S3_BUCKET
await s3.send(new CreateBucketCommand({ Bucket })).catch((e: Error) => { if (!['BucketAlreadyOwnedByYou', 'BucketAlreadyExists'].includes(e.name)) throw e })
const { getPayload } = await import('payload')
const { default: config } = await import('../src/payload.config')
let payload = await getPayload({ config, key: 'media-test' })
const buffer = await sharp({ create: { width: 900, height: 900, channels: 3, background: '#c49561' } }).png().toBuffer()
const file = { data: buffer, mimetype: 'image/png', name: `fictional-media-${Date.now()}.png`, size: buffer.length }
try {
  await assert.rejects(payload.create({ collection: 'media', data: { alt: 'Fictional storage test' }, file, overrideAccess: false }))
  const doc = await payload.create({ collection: 'media', data: { alt: 'Fictional storage test' }, file })
  const keys = (await s3.send(new ListObjectsV2Command({ Bucket }))).Contents.map((o: { Key: string }) => o.Key)
  assert(keys.length >= 3, 'Original and both variants persisted')
  const key = keys.find((k: string) => k.endsWith(doc.filename!))
  assert(key)
  const object = await s3.send(new GetObjectCommand({ Bucket, Key: key }))
  assert((await object.Body.transformToByteArray()).length > 0)
  await payload.destroy()
  payload = await getPayload({ config, key: 'media-restart' })
  const persisted = await payload.findByID({ collection: 'media', id: doc.id })
  assert.equal(persisted.filename, doc.filename)
  assert(persisted.url?.includes('/api/media/file/'))
  await payload.delete({ collection: 'media', id: doc.id })
  assert.equal((await s3.send(new ListObjectsV2Command({ Bucket }))).KeyCount, 0)
  console.log('Media upload, variants, access restriction, restart and deletion passed.')
} finally {
  await payload.destroy()
  s3.destroy()
}

process.exit(0)
