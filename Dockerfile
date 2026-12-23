# syntax=docker/dockerfile:1
FROM node:24-alpine AS deps
WORKDIR /app
# O postinstall aplica os patches, então eles precisam existir antes do npm ci.
COPY package.json package-lock.json ./
COPY patches ./patches
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ARG IMAGE_HOSTS=
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# O usuário node é dono de .next para gravar o cache de páginas (ISR).
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
CMD ["node", "server.js"]
