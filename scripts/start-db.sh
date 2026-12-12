#!/usr/bin/env bash
# start-db.sh — starts the Zora PostgreSQL container (podman)
# Usage: bash scripts/start-db.sh
set -euo pipefail

CONTAINER_NAME="zora-postgres"

if podman ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
  echo "✅ ${CONTAINER_NAME} is already running."
  exit 0
fi

if podman ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
  echo "▶  Starting existing ${CONTAINER_NAME} container..."
  podman start "${CONTAINER_NAME}"
else
  echo "🆕 Creating and starting ${CONTAINER_NAME} container..."
  podman run -d --name "${CONTAINER_NAME}" \
    -e POSTGRES_PASSWORD=postgres \
    -e POSTGRES_USER=postgres \
    -e POSTGRES_DB=zora \
    -p 5432:5432 \
    docker.io/library/postgres:16-alpine
fi

echo "⏳ Waiting for Postgres to be ready..."
for i in $(seq 1 15); do
  if podman exec "${CONTAINER_NAME}" pg_isready -U postgres -q 2>/dev/null; then
    echo "✅ Database is ready!"
    exit 0
  fi
  sleep 1
done

echo "❌ Database did not become ready in time." >&2
exit 1
