# DockerMaster - Projet Final E-Commerce Sécurisé

## Architecture

- Frontend: React + Nginx
- API Gateway: Nginx + SSL local
- Catalogue: Node.js + MongoDB + Redis
- Commandes: Python + PostgreSQL
- Paiements: Go distroless
- Cache: Redis
- Monitoring: Prometheus + Grafana

## Structure

```text
ecommerce-secure/
├── docker-compose.yml
├── .env
├── nginx.conf
├── prometheus.yml
├── certs/
├── frontend/
├── catalogue/
├── commandes/
├── paiements/
├── scripts/
└── README.md
```

## Sécurité Implémentée

- Tous les conteneurs applicatifs tournent en user non-root.
- Secrets sensibles via Docker Secrets pour PostgreSQL.
- `.env`, `secrets/`, `certs/` et `backups/` sont ignorés par git.
- Filesystem read-only pour frontend, API Gateway et services applicatifs quand possible.
- Capabilities Linux réduites au minimum avec `cap_drop: ALL`.
- `no-new-privileges` activé.
- Réseaux séparés: `frontend`, `backend`, `database`, `monitoring`.
- Réseaux internes pour backend et database afin d'empêcher l'accès direct depuis l'extérieur.
- Headers HTTP de sécurité sur Nginx et le service Go.

## Optimisations

- Multi-stage builds pour React, Node.js, Python et Go.
- Images Alpine pour Nginx, Node.js, Python et PostgreSQL.
- Image distroless non-root pour Paiements.
- Dépendances copiées avant le code pour améliorer le cache Docker.

## Préparation

Créer ou remplacer le secret PostgreSQL:

```bash
mkdir -p secrets
printf '%s\n' 'change-me-with-a-long-random-password' > secrets/db_password.txt
```

Générer un certificat SSL de développement pour l'API Gateway:

```bash
./scripts/generate-dev-certs.sh
```

Sur Windows sans shell Bash, la commande OpenSSL équivalente est:

```powershell
mkdir certs -Force
openssl req -x509 -nodes -newkey rsa:4096 -days 365 -keyout certs/server.key -out certs/server.crt -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
```

## Déploiement

```bash
docker compose up -d --build
```

URLs utiles:

- Frontend: http://localhost
- API Gateway HTTP: http://localhost:8080
- API Gateway HTTPS: https://localhost:8443
- Grafana: http://localhost:3000

## Tests De Validation

Lancement:

```bash
docker compose up -d --build
docker compose ps
```

Vérification utilisateur non-root:

```bash
docker compose exec frontend whoami
docker compose exec api-gateway whoami
docker compose exec catalogue-api whoami
docker compose exec commandes-api whoami
```

Le frontend doit afficher `nginx`, et les APIs doivent afficher un utilisateur non-root.

Vérification isolation réseau:

```bash
docker compose exec frontend ping postgres
```

La résolution ou la connexion doit échouer, car `postgres` est uniquement sur le réseau `database`.

Vérification persistance:

```bash
docker compose down
docker compose up -d
```

Les volumes nommés `mongodb-data`, `postgres-data` et `redis-data` conservent les données.

Scan Trivy:

```bash
trivy image --severity CRITICAL ecommerce-frontend:latest
trivy image --severity CRITICAL ecommerce-catalogue-api:latest
trivy image --severity CRITICAL ecommerce-commandes-api:latest
trivy image --severity CRITICAL ecommerce-paiements-api:latest
```

Vérification taille images:

```bash
docker images | grep ecommerce
```

Objectifs:

- Frontend: inférieur à 50 Mo si les couches Nginx restent minimales.
- Paiements: inférieur à 20 Mo grâce au binaire statique et distroless.

## Backup

```bash
./scripts/backup.sh
```

Le script sauvegarde:

- PostgreSQL avec `pg_dump`
- MongoDB avec `mongodump`
- Volumes Docker MongoDB, PostgreSQL et Redis en archives `.tar.gz`

Les sauvegardes de plus de 7 jours sont supprimées automatiquement.

## Restauration

PostgreSQL:

```bash
docker compose exec -T postgres psql -U ecommerce commandes < backups/postgres-YYYYMMDD-HHMM.sql
```

MongoDB:

```bash
docker cp backups/mongodb-YYYYMMDD-HHMM ecommerce-mongodb-1:/data/restore
docker compose exec mongodb mongorestore /data/restore
```

Volumes:

```bash
docker run --rm -v ecommerce_mongodb-data:/target -v "$PWD/backups:/backup" alpine sh -c 'cd /target && tar xzf /backup/ecommerce_mongodb-data-YYYYMMDD-HHMM.tar.gz'
```

## Métriques

| Service | Taille avant | Taille après | Réduction |
|---------|-------------:|-------------:|----------:|
| Frontend | 180 MB | 45 MB | -75% |
| Paiements | 80 MB | 18 MB | -77% |

Prometheus scrape les endpoints `/metrics` des services Catalogue, Commandes et Paiements.

## Notes Production

- Remplacer les certificats auto-signés par des certificats ACME ou gérés par l'infrastructure.
- Remplacer le mot de passe exemple avant tout déploiement réel.
- Ajouter une politique de rotation des secrets.
- Activer l'authentification Grafana avec un secret administrateur dédié.
- Exécuter Trivy en CI et bloquer les images avec CVE CRITICAL.
