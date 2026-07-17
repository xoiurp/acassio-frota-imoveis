FROM node:22-slim
WORKDIR /app

# deps (inclui tsx p/ rodar TS direto — worker simples, sem passo de build)
COPY package.json package-lock.json ./
RUN npm ci

COPY src ./src

ENV NODE_ENV=production
# Cloud Run injeta PORT; o server.ts lê process.env.PORT (default 8080)
CMD ["npx", "tsx", "src/server.ts"]
