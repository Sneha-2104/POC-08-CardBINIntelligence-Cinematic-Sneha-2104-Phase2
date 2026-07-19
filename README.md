# Card BIN Intelligence Dashboard (Cinematic) — PoC 8

Real Rails Batch 5 — Phase 2 (Containerized)

## Overview

A dashboard for looking up card BIN (Bank Identification Number) data, including issuer information, country, and decline-rate statistics.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js, TypeScript |
| Backend | FastAPI, Python, Pandas |
| Data | CSV-based BIN dataset |

## Docker Setup (Phase 2)

This application is fully containerized for consistent, reproducible deployment.

### Prerequisites
- Docker Desktop installed and running
- At least 10GB free disk space

### Running with Docker

1. Clone this repository
2. From the project root, run:
   ```
   docker-compose up --build
   ```
3. Wait for both containers to build and start (first build takes a few minutes; subsequent builds are faster due to caching)
4. Access the application:
   - Frontend: http://localhost:3000
   - Backend health check: http://localhost:8001/api/health

### Important: Port Mapping

The frontend code has the backend API URL hardcoded to `http://localhost:8001`. To match this without modifying the frontend source, `docker-compose.yml` maps host port **8001** to the backend container's internal port 8000:

```yaml
ports:
  - "8001:8000"
```

If you ever change the frontend's hardcoded API URL, update this port mapping to match.

### Restarting

To stop the containers:
```
docker-compose down
```

To start them again without rebuilding:
```
docker-compose up
```

### Troubleshooting

- **"Failed to fetch" on frontend**: Confirm the backend is reachable at `http://localhost:8001/api/health`. If not, check the port mapping in `docker-compose.yml` matches the hardcoded URL in `frontend/app/page.tsx`.
- **Backend build fails on pandas/numpy**: Ensure the Dockerfile uses `python:3.11-slim` (or another version with pre-built wheels available) rather than a very new Python version that may lack pre-compiled binaries.
- **Docker engine errors (500 Internal Server Error)**: Run `wsl --shutdown`, wait 15-20 seconds, then restart Docker Desktop.
- **Disk space / export errors during build**: Ensure at least 10GB free disk space; Docker needs room to write image layers.

## API Endpoints

- `GET /api/health` — health check, returns count of loaded BIN records
- `GET /api/bin/lookup?bin=XXXXXX` — look up a specific 6-digit BIN
- `GET /api/bin/stats` — aggregate stats (total BINs, issuers, countries, avg decline rate)
- `GET /api/bin/issuers` — BIN count grouped by issuer
