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

ministrateur dédié.
- Exécuter Trivy en CI et bloquer les images avec CVE CRITICAL.
