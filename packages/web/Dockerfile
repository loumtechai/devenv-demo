FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY packages/web/package.json packages/web/
RUN npm install --workspace=packages/web

COPY packages/web/ packages/web/

EXPOSE 3000

CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "3000", "--config", "packages/web/vite.config.ts"]
