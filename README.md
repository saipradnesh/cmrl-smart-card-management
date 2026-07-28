# CMRL Smart Card Management System

A production-quality enterprise application replicating the Chennai Metro Rail Ticket Office Machine (TOM) used by station operators.

> **Disclaimer:** This application is for demonstration purposes only and does not integrate with any real hardware or live systems.

---

## Technology Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 19, TypeScript, Material UI, React Router, Axios |
| Backend    | Spring Boot 3, Java 21, Maven, Spring Data JPA |
| Database   | PostgreSQL                              |
| Arch Style | MVC, REST APIs, Layered Architecture, DTO & Repository Patterns |

---

## Project Structure

```
cmrl-smart-card/
├── frontend/       # React 19 + TypeScript SPA
├── backend/        # Spring Boot 3 REST API
├── database/       # SQL migrations and seed scripts
└── docs/           # Architecture and API documentation
```

---

## Quick Start

### Prerequisites
- Node.js 20+
- Java 21+
- Maven 3.9+
- PostgreSQL 15+

### Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### Database
Apply scripts in order from `database/migrations/`.

---

## Architecture Overview

See `docs/architecture.md` for detailed system design.
