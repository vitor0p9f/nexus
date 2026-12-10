# --- Build stage ---
FROM node:26.14-alpine3.24 AS builder
WORKDIR /app

# Copy files ans install dependencies
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci

# Build Next.js app
COPY . .
RUN npm run build

# --- Running stage ---
FROM node:26.14-alpine3.24 AS runner
WORKDIR /app

# Copy built output from builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/static ./.next/static

USER node
ENTRYPOINT [ "node", "server.js" ]
