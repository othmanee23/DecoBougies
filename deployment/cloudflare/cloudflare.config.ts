import { bindings, defineConfig, defineContainer, exports } from 'cf/config'

const app = defineContainer({
  name: 'deco-bougies-preview',
  schedulingPolicy: 'durable-object',
  images: { base: { dockerfile: '../../Dockerfile', buildContext: '../..' } },
  ssh: { enabled: false },
})
export default defineConfig({
  accountId: 'be488f41cbf178266f7b5e248ce3137f',
  worker: {
    name: 'deco-bougies-preview',
    entrypoint: './worker.mjs',
    compatibilityDate: '2026-12-27',
    workersDev: true,
    previewUrls: false,
    limits: { cpuMs: 50 },
    observability: { enabled: false },
    env: {
      APP: bindings.durableObject({ worker: 'deco-bougies-preview', exportName: 'DecoApp' }),
      RUNTIME_CONFIG: bindings.secret(),
      PREVIEW_PASSWORD: bindings.secret(),
    },
    exports: { DecoApp: exports.durableObject({ storage: 'sqlite', container: app }) },
  },
  containers: [app],
})
