# CMRL Smart Card Management System — Desktop App Build Process

This document details how to build and package the CMRL Smart Card Management System as a standalone Windows desktop application (`.exe`).

## Build Pipeline Flowchart

```mermaid
graph TD
    A[Start Build] --> B[Build Spring Boot JAR]
    B --> C[Build React Frontend]
    C --> D[Compile Electron App]
    D --> E[Package JAR as Extra Resource]
    E --> F[Generate Windows Installer .exe]
```

## Prerequisites

Ensure the following tools are installed on your build machine:
1. **Java Development Kit (JDK) 21+**
2. **Maven 3.9+**
3. **Node.js 20+ (with npm)**

---

## Step-by-Step Build Instructions

### Step 1: Build the Executable Backend JAR
Navigate to the `backend` directory and compile the Spring Boot application:
```powershell
cd backend
mvn clean package -DskipTests
```
This produces the executable JAR:
`backend/target/smart-card-management-1.0.0-SNAPSHOT.jar`

### Step 2: Build the Frontend Assets
Navigate to the `frontend` directory and compile the React production bundle:
```powershell
cd ../frontend
npm install
npm run build
```
This outputs static assets into:
`frontend/dist/`

### Step 3: Run the Electron Packager
From the root workspace directory, execute the Electron Builder command:
```powershell
cd ..
npm install
npm run electron:build
```

---

## Technical Details

- **Extra Resources**: The `package.json` configures `electron-builder` to copy the backend JAR into Electron's app resources:
  ```json
  "extraResources": [
    {
      "from": "backend/target/smart-card-management-1.0.0-SNAPSHOT.jar",
      "to": "backend.jar"
    }
  ]
  ```
- **Lifecycle Integration**: The Electron main process (`electron/main.js`) handles verification of port `8080`, spawns `java -jar resources/backend.jar` automatically upon launch if no instance is active, and gracefully sends a termination signal to the child process when the GUI window is closed.
