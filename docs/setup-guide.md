# Setup Guide — CMRL Smart Card Management System

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 21+ |
| Maven | 3.9+ |
| Node.js | 20+ |
| PostgreSQL | 15+ |

---

## 1. Database Setup

```sql
-- Connect as postgres superuser
CREATE USER cmrl_user WITH PASSWORD 'cmrl_password';
CREATE DATABASE cmrl_smart_card OWNER cmrl_user;
GRANT ALL PRIVILEGES ON DATABASE cmrl_smart_card TO cmrl_user;
```

---

## 2. Backend Setup

```bash
cd backend

# Build (skip tests for first-time setup)
mvn clean install -DskipTests

# Run with dev profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

The API will be available at: `http://localhost:8080/api`
Swagger UI: `http://localhost:8080/api/swagger-ui.html`

### Environment Variables (optional override)

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_USERNAME` | `cmrl_user` | PostgreSQL username |
| `DB_PASSWORD` | `cmrl_password` | PostgreSQL password |

---

## 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at: `http://localhost:3000`

---

## 4. Verify

1. Open `http://localhost:3000` — see the CMRL dashboard
2. Open `http://localhost:8080/api/swagger-ui.html` — see API docs
3. Open `http://localhost:8080/api/actuator/health` — should return `{"status":"UP"}`

---

## Project Structure Quick Reference

```
cmrl project/
├── backend/
│   ├── src/main/java/com/cmrl/smartcard/
│   │   ├── config/          Spring config beans
│   │   ├── controller/      REST controllers
│   │   ├── domain/          JPA entities
│   │   ├── dto/             Request/response DTOs
│   │   ├── exception/       Error handling
│   │   ├── repository/      Spring Data repos
│   │   └── service/         Business logic
│   └── src/main/resources/
│       ├── application.properties
│       └── db/migration/    Flyway SQL scripts
├── frontend/
│   └── src/
│       ├── api/             Axios API clients
│       ├── components/      Shared UI components
│       ├── hooks/           Custom React hooks
│       ├── layouts/         Page shells
│       ├── pages/           Route page components
│       ├── router/          Route constants
│       ├── theme/           MUI theme
│       ├── types/           TypeScript types
│       └── utils/           Utility functions
├── database/
│   ├── seeds/               Dev seed SQL scripts
│   └── README.md
└── docs/
    ├── architecture.md
    ├── api-reference.md
    └── setup-guide.md
```
