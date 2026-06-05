# KINO Frontend — Production Dockerfile
# Deploys to Cloud Run as stateless SSR service

FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
ENV NEXT_PUBLIC_PRIVY_APP_ID="cmpwk9p2000jn0djx00wlaumz"
ENV NEXT_PUBLIC_BACKEND_URL="http://localhost:4000"
ENV NEXT_PUBLIC_WS_URL="ws://localhost:4000"
ENV NEXT_PUBLIC_SEPOLIA_RPC="https://ethereum-sepolia-rpc.publicnode.com"
ENV NEXT_PUBLIC_FACTORY_ADDRESS="0x14CDca0518f076b8E657F0F5149737ad6EDE7Af8"
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 8080
CMD ["node", "server.js"]
