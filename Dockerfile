# ----- Base: install root deps (workspaces) -----
FROM node:20-alpine AS base
WORKDIR /app
COPY package.json ./
COPY client/package.json ./client/package.json
COPY client/package-lock.json ./client/package-lock.json
COPY server/package.json ./server/package.json
COPY server/package-lock.json ./server/package-lock.json
RUN npm install --no-audit --no-fund

# ----- Build client -----
FROM base AS build-client
WORKDIR /app
# build args for client
ARG VITE_API_BASE
ARG VITE_GOOGLE_CLIENT_ID
ENV VITE_API_BASE=${VITE_API_BASE}
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}
# copy full source
COPY . .
RUN npm run build --workspace client

# ----- Build server -----
FROM base AS build-server
WORKDIR /app
COPY . .
# Copy client dist into server public within workspace after server build
RUN npm run build --workspace server && mkdir -p server/dist/public && cp -r client/dist/* server/dist/public/

# ----- Runtime -----
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
# copy only server dist and package files for prod install (if needed)
COPY --from=build-server /app/server/dist ./dist
COPY server/package.json ./package.json
COPY server/package-lock.json ./package-lock.json
# Install production deps for the server runtime
RUN npm ci --omit=dev --no-audit --no-fund \
    && addgroup -g 1001 -S nodegrp \
    && adduser -S -D -H -u 1001 node -G nodegrp \
    && chown -R 1001:1001 /app

USER 1001
EXPOSE 8080
ENV PORT=8080
# Lightweight healthcheck using Node (no extra packages)
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD node -e "const http=require('http');const req=http.request({host:'127.0.0.1',port:process.env.PORT||8080,path:'/healthz',timeout:2000},res=>{process.exit(res.statusCode===200?0:1)});req.on('error',()=>process.exit(1));req.end();"
CMD ["node", "dist/server.js"]
