FROM node:22.23.5-bookworm-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY next.config.mjs next-env.d.ts tsconfig.json ./
COPY src ./src
COPY public ./public
# Only disposable build values; no production services or credentials are used.
RUN CONTAINER_BUILD=true ALLOW_LOCAL_SQLITE=true DB_DRIVER=sqlite \
    DATABASE_URL=file:/tmp/deco-build.db \
    PAYLOAD_SECRET=container-build-placeholder-not-a-runtime-secret \
    SITE_URL=https://preview.invalid SITE_INDEXABLE=false LEGAL_READY=false \
    npm run build

FROM node:22.23.5-bookworm-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 PORT=3000 DB_DRIVER=postgres MEDIA_STORAGE=s3 \
    SITE_INDEXABLE=false LEGAL_READY=false ENABLE_ORDERS=false ENABLE_LEADS=false
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --chown=node:node deployment/container-entrypoint.mjs ./container-entrypoint.mjs
USER node
EXPOSE 3000
CMD ["node", "container-entrypoint.mjs"]
