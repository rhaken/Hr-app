# Employee Service

Panduan instalasi, konfigurasi, endpoint, Compose, dan migrasi tersedia di [README utama](../../README.md).

Dari root project:

```sh
docker compose --env-file .env -f services/employee-service/docker-compose.yml up -d --build
```
