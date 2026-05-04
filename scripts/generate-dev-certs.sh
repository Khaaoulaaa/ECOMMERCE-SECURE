#!/bin/bash
set -euo pipefail

mkdir -p certs
openssl req -x509 -nodes -newkey rsa:4096 -days 365 \
  -keyout certs/server.key \
  -out certs/server.crt \
  -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

chmod 600 certs/server.key
echo "Certificats de développement générés dans ./certs"
