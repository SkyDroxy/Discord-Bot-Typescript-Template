# syntax=docker/dockerfile:1.7@sha256:a57df69d0ea827fb7266491f2813635de6f17269be881f696fbfdf2d83dda33e
#
# Bot image, ready for BaseBrick (background app) and any Docker host:
# - distroless "nonroot" Debian 13 (UID/GID 65532, the one BaseBrick enforces), no shell;
# - works with a read-only root filesystem: only /tmp is written (tsx cache);
# - Internet through the host's egress proxy when HTTP(S)_PROXY is set: NODE_USE_ENV_PROXY=1
#   and src/proxy.ts for the Discord gateway;
# - NODE_ENV=production: the bot registers its own commands at startup (src/handlers/sync.ts);
# - variables (BOT_TOKEN, API_URL…) come from the host (`docker run --env-file .env`,
#   BaseBrick variables): no .env in the image.
#
# Base images pinned by digest (Dependabot or a manual bump updates them).

# ---- Production dependencies ----
FROM node:24-trixie-slim@sha256:83079001d4ca6bf276035aa1c7b819b9542fc87a858a4fdc52ccc014bbf92143 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

# ---- Final image ----
FROM gcr.io/distroless/nodejs24-debian13:nonroot@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe
WORKDIR /app
ENV NODE_ENV=production \
    NODE_USE_ENV_PROXY=1
COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json ./
COPY src ./src
USER 65532:65532
ENTRYPOINT ["/nodejs/bin/node"]
CMD ["--import", "tsx", "src/index.ts"]
