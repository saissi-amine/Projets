#!/bin/sh
# Script de sauvegarde quotidienne automatisée (Article 43 Règle 27 CPS)
set -e

BACKUP_DIR="${BACKUP_DIR:-/backups}"
DATE=$(date +"%Y%m%d_%H%M%S")
CONTAINER="${CONTAINER:-crism-egouv-app}"
mkdir -p "$BACKUP_DIR"

echo "[$(date -Iseconds)] Démarrage sauvegarde CRI Souss-Massa..."
docker cp "${CONTAINER}:/app/data/egouv_crism.db" "${BACKUP_DIR}/egouv_crism_${DATE}.db"
gzip -f "${BACKUP_DIR}/egouv_crism_${DATE}.db"

# Rétention 30 jours des sauvegardes locales
find "$BACKUP_DIR" -name "egouv_crism_*.db.gz" -mtime +30 -delete
echo "[$(date -Iseconds)] Sauvegarde terminée : ${BACKUP_DIR}/egouv_crism_${DATE}.db.gz"
