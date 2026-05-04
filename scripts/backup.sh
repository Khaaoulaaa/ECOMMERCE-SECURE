#!/bin/bash
set -euo pipefail

DATE=$(date +%Y%m%d-%H%M)
BACKUP_DIR="${BACKUP_DIR:-./backups}"
COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-ecommerce}"
mkdir -p "$BACKUP_DIR"

POSTGRES_CONTAINER="${COMPOSE_PROJECT_NAME}-postgres-1"
MONGODB_CONTAINER="${COMPOSE_PROJECT_NAME}-mongodb-1"

docker exec "$POSTGRES_CONTAINER" pg_dump -U ecommerce commandes > "$BACKUP_DIR/postgres-$DATE.sql"

docker exec "$MONGODB_CONTAINER" sh -c "rm -rf /data/backup && mongodump --out /data/backup"
docker cp "$MONGODB_CONTAINER:/data/backup" "$BACKUP_DIR/mongodb-$DATE"

for vol in "${COMPOSE_PROJECT_NAME}_mongodb-data" "${COMPOSE_PROJECT_NAME}_postgres-data" "${COMPOSE_PROJECT_NAME}_redis-data"; do
  docker run --rm -v "$vol:/source:ro" -v "$PWD/$BACKUP_DIR:/backup" alpine \
    tar czf "/backup/$vol-$DATE.tar.gz" -C /source .
done

find "$BACKUP_DIR" -type f -mtime +7 -delete
find "$BACKUP_DIR" -type d -name "mongodb-*" -mtime +7 -exec rm -rf {} +

echo "Backup terminé : $DATE"
