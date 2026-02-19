FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY packages/api/package.json packages/api/
RUN npm install --workspace=packages/api

COPY packages/api/ packages/api/

EXPOSE 10000

CMD ["npx", "tsx", "packages/api/src/index.ts"]
