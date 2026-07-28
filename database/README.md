# Database — CMRL Smart Card Management System

PostgreSQL 15+ database. Migrations are managed by **Flyway** and live inside
`backend/src/main/resources/db/migration/`.

---

## Setup

### 1. Create the database and user

```sql
CREATE USER cmrl_user WITH PASSWORD 'cmrl_password';
CREATE DATABASE cmrl_smart_card OWNER cmrl_user;
GRANT ALL PRIVILEGES ON DATABASE cmrl_smart_card TO cmrl_user;
```

### 2. Run migrations

Flyway runs automatically on Spring Boot startup.
To run manually:

```bash
cd backend
mvn flyway:migrate
```

---

## Migration files

| File | Description |
|------|-------------|
| `V1__create_initial_schema.sql` | Tables: stations, smart_cards, operators, transactions |
| `V2__seed_stations.sql`         | Reference data: CMRL Blue Line stations |

---

## Seed scripts (manual / dev only)

Scripts in `database/seeds/` are for developer convenience only.
Do NOT run in production.
