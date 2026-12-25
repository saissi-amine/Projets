# Image Node.js officielle légère (Alpine) - Durcie selon les principes DNSSI
FROM node:22-alpine

# Métadonnées
LABEL maintainer="CRI Souss-Massa <contact@cri-souss-massa.ma>"
LABEL description="Plateforme E-Gouvernance CRI Souss-Massa (AOO n° 06/2026/CRISM)"
LABEL version="1.0.0"

# Définition du répertoire de travail
WORKDIR /app

# Installation de curl pour le healthcheck
RUN apk add --no-cache curl

# Copie des fichiers package
COPY package.json ./

# Copie du code source et des assets
COPY server.js ./
COPY public ./public

# Création du dossier data pour le volume persistant
RUN mkdir -p /app/data

# Sécurité DNSSI : Exécution sous utilisateur non-root (node)
RUN chown -R node:node /app
USER node

# Exposition du port applicatif
EXPOSE 3000

# Healthcheck de conformité (surveillance de disponibilité >= 99.5%)
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/stats || exit 1

# Commande de démarrage
CMD ["node", "server.js"]

