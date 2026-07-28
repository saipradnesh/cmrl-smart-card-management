# Architecture — CMRL Smart Card Management System

## Overview

The system is a three-tier web application:

```
┌─────────────────────┐        ┌──────────────────────┐        ┌──────────┐
│   React 19 SPA      │ REST   │  Spring Boot 3 API   │  JPA   │ PostgreSQL│
│   (Port 3000)       │ ──────▶│  (Port 8080)         │ ──────▶│ (Port 5432)│
│   Material UI       │        │  Layered Architecture│        │           │
└─────────────────────┘        └──────────────────────┘        └──────────┘
```

---

## Backend Layers

```
controller/          ← REST endpoints, request validation, HTTP mapping
service/             ← Business logic interfaces
service/impl/        ← Business logic implementations
repository/          ← Spring Data JPA repositories
domain/              ← JPA entities, enums
dto/                 ← Request/Response DTOs, API envelope
exception/           ← Custom exceptions, GlobalExceptionHandler
config/              ← Spring beans: Security, CORS, OpenAPI, Properties
```

### Request Flow

```
HTTP Request
    → Controller (validates input DTO)
        → Service (business logic, transactions)
            → Repository (database operations)
                → Domain entities
            ← Mapped to Response DTO
        ← ApiResponse<T> envelope
    ← HTTP Response (JSON)
```

---

## Frontend Structure

```
src/
  api/          ← Axios API clients per domain
  components/   ← Shared, reusable UI components
  hooks/        ← Custom React hooks (useApi, etc.)
  layouts/      ← Shell layouts (MainLayout)
  pages/        ← Route-level page components (lazy-loaded)
  router/       ← Route constants
  theme/        ← MUI theme configuration
  types/        ← TypeScript interfaces and enums
  utils/        ← Formatting, error handling helpers
```

---

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| DB migrations | Flyway | Version-controlled, reproducible schema |
| DTO mapping | MapStruct | Compile-time, no reflection overhead |
| Pagination | Spring Data Pageable | Consistent paging across all lists |
| Error envelope | `ApiResponse<T>` | Uniform `{ success, message, data }` shape |
| React code-splitting | React.lazy + Suspense | Fast initial load |
| Form validation | react-hook-form + yup | Minimal re-renders, declarative schemas |

---

## API Conventions

- Base path: `/api/v1/`
- All responses wrapped in `ApiResponse<T>`
- Paginated endpoints return `ApiResponse<PagedResponse<T>>`
- HTTP status codes:
  - `200 OK` — successful read/update
  - `201 Created` — successful create
  - `400 Bad Request` — validation failure
  - `404 Not Found` — resource missing
  - `409 Conflict` — duplicate resource
  - `422 Unprocessable Entity` — business rule violation
  - `500 Internal Server Error` — unexpected error

---

## Security (Skeleton)

- Spring Security with stateless JWT configuration placeholder
- All endpoints currently open for demo purposes
- Production implementation requires:
  - JWT token issuance on `/api/auth/login`
  - `JwtAuthenticationFilter` on each request
  - Role-based method security (`@PreAuthorize`)
