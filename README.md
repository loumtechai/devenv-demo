# devenv-demo

A showcase todo-list application that exercises every devenv feature end-to-end. Built as a rich reproduction environment for AI agents debugging user-reported issues.

## What's Inside

**5 services** (2 infrastructure + 3 application):

| Service    | Stack              | Port  | Health Check        |
|------------|--------------------|-------|---------------------|
| `postgres` | PostgreSQL 16      | 5432  | `pg_isready`        |
| `redis`    | Redis 7            | 6379  | `redis-cli ping`    |
| `api`      | Express + TypeScript| 10000 | `GET /health`       |
| `web`      | React + Vite       | 3000  | `GET /`             |
| `worker`   | BullMQ + TypeScript| 10001 | `GET /health`       |

**4 launch targets**: iOS simulator, Android emulator, web browser, QR code.

## Getting Started

### Prerequisites

- [devenv CLI](https://github.com/loumtechai/devenv) installed
- Node.js >= 20
- Docker >= 24
- (Optional) Xcode + xcodegen for iOS
- (Optional) Android Studio for Android

### Quick Start

```bash
# Clone and enter the project
git clone https://github.com/loumtechai/devenv-demo.git
cd devenv-demo

# Initialize devenv (creates .env from .env.example)
devenv init

# Validate configuration
devenv validate

# Check prerequisites
devenv doctor

# Start everything
devenv up
```

### Verify It Works

```bash
# Check all services are healthy
devenv health

# Test the API
curl http://localhost:10000/health
curl http://localhost:10000/todos
curl -X POST http://localhost:10000/todos \
  -H 'Content-Type: application/json' \
  -d '{"title": "My first todo"}'

# Open the web UI
devenv launch web

# View structured logs
devenv logs --raw
```

## devenv Commands Reference

Every devenv command exercised by this project:

| Command | What It Does |
|---------|-------------|
| `devenv init` | Creates `.env`, sets up agent integration files |
| `devenv validate` | Validates `docker-compose.yml` and `devenv.toml` |
| `devenv doctor` | Checks all prerequisites are met |
| `devenv up` | Starts infra → health check → migrate → apps → health check |
| `devenv up --dry-run` | Shows orchestration plan without starting |
| `devenv down` | Stops and removes all containers |
| `devenv health` | Checks health of all running services |
| `devenv logs` | Streams structured logs with trace correlation |
| `devenv logs --raw` | Shows raw JSON log output |
| `devenv restart <svc>` | Restarts a specific service |
| `devenv migrate` | Runs pending database migrations |
| `devenv mode <svc> local` | Switches a service to run on the host |
| `devenv mode <svc> docker` | Switches a service back to Docker |
| `devenv launch web` | Opens the web app in default browser |
| `devenv launch ios` | Opens the iOS simulator |
| `devenv launch android` | Opens the Android emulator |
| `devenv launch qr` | Shows a QR code for the web app |
| `devenv launch status` | Shows all launch target statuses |
| `devenv tunnel start` | Creates a tunnel for remote access |
| `devenv tunnel status` | Shows tunnel status |
| `devenv repair` | Repairs broken devenv state |

## Project Structure

```
devenv-demo/
├── packages/
│   ├── api/              # Express REST API
│   │   ├── migrations/   # Knex database migrations
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── db.ts
│   │   │   ├── queue.ts
│   │   │   ├── middleware/tracing.ts
│   │   │   └── routes/{health,todos}.ts
│   │   ├── knexfile.ts
│   │   └── Dockerfile
│   ├── web/              # React + Vite frontend
│   │   ├── src/
│   │   │   ├── main.tsx
│   │   │   ├── App.tsx
│   │   │   └── App.css
│   │   ├── vite.config.ts
│   │   └── Dockerfile
│   └── worker/           # BullMQ job processor
│       ├── src/index.ts
│       └── Dockerfile
├── ios/                  # SwiftUI app (xcodegen)
│   ├── project.yml
│   └── DevenvDemo/
├── android/              # Jetpack Compose app
│   └── app/
├── scripts/
│   └── verify-devenv.sh  # End-to-end verification
├── docker-compose.yml
├── devenv.toml
├── .devenv/launchers.yml
└── .env.example
```

## iOS App

Requires Xcode and [xcodegen](https://github.com/yonaskolb/XcodeGen):

```bash
cd ios && make generate   # Generates .xcodeproj
open DevenvDemo.xcodeproj # Open in Xcode, build & run
devenv launch ios         # Opens in simulator via URL scheme
```

## Android App

Requires Android Studio:

```bash
cd android && ./gradlew installDebug  # Build and install
devenv launch android                  # Opens in emulator
```

## Structured Logging

All Node.js services emit pino JSON logs with W3C trace context:

```json
{
  "level": "info",
  "time": 1700000000000,
  "msg": "Todo created",
  "service": "api",
  "traceId": "abc123...",
  "spanId": "def456..."
}
```

Use `devenv logs` for correlated, color-coded output across services.

## License

MIT
