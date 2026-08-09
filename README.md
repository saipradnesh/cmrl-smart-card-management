# 🚇 CMRL Smart Card Management System

A production-quality **Windows Desktop Application** replicating the Chennai Metro Rail **Ticket Office Machine (TOM)** used by station operators to manage smart cards, recharges, card replacement, and end-of-shift reporting.

> **Disclaimer:** This application is built for demonstration/internship purposes and does not integrate with any real CMRL hardware or live systems.

---

## 📸 Overview

The CMRL Smart Card Management System is a full-stack desktop application that simulates the TOM (Ticket Office Machine) system used at Chennai Metro Rail stations. Station operators use this system to:

- 🪪 **Issue new smart cards** to passengers
- 💳 **Recharge existing cards** with balance
- 🔍 **Analyse card details** and detect mismatches
- 🔄 **Replace defective/damaged cards**
- 🛠️ **Manage card services** (block/unblock)
- 📊 **Generate End-of-Shift reports**
- 📦 **Track card stock inventory**
- 🏙️ **Manage station and operator data**

---

## 🏗️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Desktop Shell** | Electron 31 (Portable Windows EXE) |
| **Frontend UI** | React 19, TypeScript, Material UI (MUI) v5 |
| **Routing** | React Router v6 |
| **HTTP Client** | Axios |
| **Backend API** | Spring Boot 3, Java 21, Maven |
| **ORM** | Spring Data JPA + Hibernate 6 |
| **Database** | SQLite (embedded, no server required) |
| **Build Tools** | Vite 5, electron-builder |
| **Architecture** | REST API, MVC, DTO & Repository Patterns |

---

## 📁 Project Structure

```
cmrl project/
├── frontend/                   # React 19 + TypeScript SPA
│   ├── src/
│   │   ├── api/                # Axios API service calls
│   │   ├── components/         # Reusable UI components
│   │   │   ├── common/         # Shared modals, cards, inputs
│   │   │   └── navigation/     # AppHeader, SideNav
│   │   ├── context/            # React Context (auth, stock)
│   │   ├── layouts/            # MainLayout wrapper
│   │   ├── pages/              # All application pages
│   │   │   ├── auth/           # Login page
│   │   │   ├── dashboard/      # Dashboard
│   │   │   ├── shifts/         # End of Shift page
│   │   │   └── smartcards/     # Card Issue, Recharge, Analysis, Replacement, etc.
│   │   ├── router/             # Route definitions
│   │   └── types/              # TypeScript type definitions
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                    # Spring Boot 3 REST API
│   └── src/main/
│       ├── java/com/cmrl/
│       │   ├── controller/     # REST controllers
│       │   ├── service/        # Business logic layer
│       │   ├── repository/     # JPA repositories
│       │   ├── entity/         # JPA entities (DB tables)
│       │   ├── dto/            # Data Transfer Objects
│       │   └── config/         # Security, CORS, app config
│       └── resources/
│           ├── application.properties         # Dev config (PostgreSQL)
│           ├── application-prod.properties    # Prod config (SQLite)
│           └── db/migration/                  # Flyway SQL migrations
│
├── electron/                   # Electron desktop wrapper
│   ├── main.js                 # Main process (starts backend JAR + loads UI)
│   ├── preload.js              # Context bridge
│   ├── loading.html            # Splash screen while backend starts
│   └── assets/                 # App icon, GIFs, pre-seeded DB
│
├── database/                   # SQL seed scripts and migrations
├── docs/                       # Architecture and API docs
├── package.json                # Electron builder config
└── INSTALL_README.md           # End-user installation guide
```

---

## ✨ Key Features

### 🪪 Card Issuance
- Issue new smart cards with passenger details
- Auto card number generation
- Receipt printing with HTML canvas

### 💳 Card Recharge
- Top-up smart card balance
- Multiple denomination support
- Print recharge receipts

### 🔍 Card Analysis
- Read card via EDC terminal simulation
- Detect mismatch scenarios (balance, trip count, status)
- View full card transaction history

### 🔄 Card Replacement
- Replace defective or damaged cards
- Transfer balance to new card
- Applicable fee management

### 🛠️ Card Services
- Block and unblock cards with reason tracking
- Service creation workflow

### 📊 End-of-Shift Reports
- Daily transaction summaries
- Shift-wise operator reporting
- Export and print support

### 👥 Operator & Station Management
- Multi-operator login system
- Station-wise data segmentation
- Role-based access

---

## 🚀 Running in Development

### Prerequisites
- **Node.js** 20+
- **Java JDK 21+**
- **Maven 3.9+**

### Step 1 — Start Backend
```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run
# Backend runs at http://localhost:8080
```

### Step 2 — Start Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:5173
```

### Step 3 — Run Desktop App (Electron dev mode)
```bash
# From project root
npm install
npm run electron:dev
```

---

## 📦 Building the Windows EXE

```bash
# From project root (builds frontend + packages Electron EXE)
npm run electron:build
```

Output: `dist-desktop/CMRL-Smart-Card-Management-System.exe`

> The EXE is fully portable — it includes the backend JAR, frontend, and SQLite database setup inside one executable.

---

## 🖥️ Installing on a New Laptop (End Users)

See **[INSTALL_README.md](./INSTALL_README.md)** for the complete installation guide.

**Quick summary:**
1. Install **Java JRE 21** from [adoptium.net](https://adoptium.net)
2. Copy `CMRL-Smart-Card-Management-System.exe` to the laptop
3. Copy `tom_database.db` from USB to `C:\Users\<Username>\.cmrl\`
4. Run the EXE ✅

---

## 🗄️ Database

- **Development:** PostgreSQL (configured via `application.properties`)
- **Production (Desktop):** SQLite file stored at `C:\Users\<Username>\.cmrl\tom_database.db`
- No database server installation required for end users

---

## 🔐 Default Login

| Username | Password | Role |
|----------|----------|------|
| `admin` | `admin123` | Administrator |
| *(operator accounts created via the app)* | | Operator |

---

## 📖 Documentation

| File | Description |
|------|-------------|
| `docs/architecture.md` | System architecture overview |
| `docs/api-reference.md` | REST API endpoints reference |
| `INSTALL_README.md` | End-user installation & transfer guide |
| `TESTING.md` | Test scenarios and QA guide |

---

## 👨‍💻 Built By

**CMRL Internship Project** — Chennai Metro Rail Limited Smart Card Management System
Developed as part of internship training program.

---

## ⚠️ Important Notes

- This application **simulates** EDC terminal card reading — no real hardware is required
- All smart card read operations use **on-screen GIF animations** to simulate the physical process
- The backend starts automatically when the `.exe` is launched (takes ~15–30 seconds on first start)
- Data is persisted in a **local SQLite file** — no internet connection required
