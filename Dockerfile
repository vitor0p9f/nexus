# --- Build stage ---
FROM node:26.14-alpine3.24 AS builder
WORKDIR /app

# Copy files ans install dependencies
COPY . .
RUN npm install

# Build Next.js app
RUN npm run build

# --- Running stage ---
FROM node:26.14-alpine3.24 AS runner
WORKDIR /app

# Copy built output from builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/static ./.next/static

ENTRYPOINT [ "node", "server.js" ]
