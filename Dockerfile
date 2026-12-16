# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# InterviewNest — production image (Next.js 15, output: "standalone")
#
# Build-time (inlined into the client JS bundle, NOT secret):
#   NEXT_PUBLIC_FIREBASE_*  and  NEXT_PUBLIC_VAPI_WEB_TOKEN   -> --build-arg
# Runtime (server-only secrets, never baked into the image):
#   FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY,
#   GOOGLE_GENERATIVE_AI_API_KEY                               -> docker run --env-file / -e
# ---------------------------------------------------------------------------

FROM node:20-alpine AS base
# libc6-compat: glibc shim some native npm binaries expect on musl/Alpine.
RUN apk add --no-cache libc6-compat
WORKDIR /app


# ---- Stage 1: deps --------------------------------------------------------
# Repo uses npm. With package-lock.json present, `npm ci` gives a
# reproducible, lockfile-exact install; without one, fall back to
# `npm install` so the build still works. Cached unless package*.json change.
FROM base AS deps
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; \
    else echo "WARN: no package-lock.json, using npm install (not reproducible)"; \
         npm install --no-audit --no-fund; fi


# ---- Stage 2: builder -----------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Public client config. Next.js replaces process.env.NEXT_PUBLIC_* with the
# literal values at `next build` time, so they must exist as ENV here.
ARG NEXT_PUBLIC_FIREBASE_API_KEY
ARG NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
ARG NEXT_PUBLIC_FIREBASE_PROJECT_ID
ARG NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
ARG NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
ARG NEXT_PUBLIC_FIREBASE_APP_ID
ARG NEXT_PUBLIC_VAPI_WEB_TOKEN
# Optional, not secret: extra Server Actions origins (see next.config.ts).
# Leave empty for production; use localhost:3000 when testing in Codespaces.
ARG SERVER_ACTIONS_ALLOWED_ORIGINS=""

ENV NEXT_PUBLIC_FIREBASE_API_KEY=$NEXT_PUBLIC_FIREBASE_API_KEY \
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN \
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=$NEXT_PUBLIC_FIREBASE_PROJECT_ID \
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=$NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET \
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=$NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID \
    NEXT_PUBLIC_FIREBASE_APP_ID=$NEXT_PUBLIC_FIREBASE_APP_ID \
    NEXT_PUBLIC_VAPI_WEB_TOKEN=$NEXT_PUBLIC_VAPI_WEB_TOKEN \
    SERVER_ACTIONS_ALLOWED_ORIGINS=$SERVER_ACTIONS_ALLOWED_ORIGINS \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

RUN npm run build


# ---- Stage 3: runner ------------------------------------------------------
# Fresh stage: no node_modules from deps, no source, no build args.
FROM base AS runner

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 --ingroup nodejs nextjs

# standalone = server.js + the minimal traced node_modules it needs.
# static assets and public/ are not part of standalone and must be copied.
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
