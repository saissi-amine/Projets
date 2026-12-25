#!/bin/sh
# Script de test de restauration mensuel (Article 43 Règle 27 CPS)
set -e

ARCHIVE="$1"
CONTAINER="${CONTAINER:-crism-egouv-app}"

if [ -z "$ARCHIVE" ] || [ ! -f "$ARCHIVE" ]; then
  echo "Usage: $0 /chemin/vers/egouv_crism_YYYYMMDD_HHMMSS.db.gz"
  exit 1
fi

TMP_DB="/tmp/restore_test.db"
gunzip -c "$ARCHIVE" > "$TMP_DB"
docker cp "$TMP_DB" "${CONTAINER}:/app/data/egouv_crism.db"
rm -f "$TMP_DB"
docker restart "$CONTAINER"
echo "Restauration effectuée et conteneur redémarré avec succès."
