#!/bin/sh
set -e

mkdir -p /etc/nginx/certs
if [ ! -f /etc/nginx/certs/server.crt ] || [ ! -f /etc/nginx/certs/server.key ]; then
  echo "Generating self-signed TLS certificate for local/staging HTTPS..."
  openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/certs/server.key \
    -out /etc/nginx/certs/server.crt \
    -subj "/C=MA/ST=Souss-Massa/L=Agadir/O=CRI Souss-Massa/CN=egouv.cri-souss-massa.ma"
fi

exec nginx -g "daemon off;"
