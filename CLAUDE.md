# devenv-demo

Showcase todo app proving devenv works end-to-end.

## Architecture

- **npm workspaces** monorepo with 3 packages: `api`, `web`, `worker`
- **5 services**: postgres, redis, api, web, worker (defined in `docker-compose.yml`)
- **4 launch targets**: iOS simulator, Android emulator, web browser, QR code

## Quick Start

```bash
devenv up          # Start all services
devenv health      # Check service health
devenv launch web  # Open in browser
```

## Key Files

- `docker-compose.yml` — service definitions with x-devenv extensions
- `devenv.toml` — prerequisites (node >= 20, docker >= 24)
- `.devenv/launchers.yml` — iOS, Android, web, and QR launch targets
- `packages/api/` — Express + TypeScript REST API with Knex migrations
- `packages/web/` — React + Vite frontend
- `packages/worker/` — BullMQ job processor

## Ports

| Service  | Port  |
|----------|-------|
| postgres | 5432  |
| redis    | 6379  |
| api      | 10000 |
| web      | 3000  |
| worker   | 10001 |

## Migrations

Knex migrations live in `packages/api/migrations/`. Run via:

```bash
devenv migrate              # Through devenv
npm run migrate             # Directly
```

## Structured Logging

All Node.js services use pino with W3C traceparent propagation. Logs are JSON with `traceId`, `spanId`, and `service` fields for `devenv logs` trace correlation.
