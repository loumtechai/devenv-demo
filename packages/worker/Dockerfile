FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY packages/worker/package.json packages/worker/
RUN npm install --workspace=packages/worker

COPY packages/worker/ packages/worker/

EXPOSE 10001

CMD ["npx", "tsx", "packages/worker/src/index.ts"]
