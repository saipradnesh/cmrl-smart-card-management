# Testing Guide — CMRL Smart Card Management System

Complete end-to-end testing instructions for the authentication and dashboard modules.

---

## Prerequisites

Before testing, ensure you have:

1. **Java 21+** — verify with `java -version`
2. **Maven 3.9+** — verify with `mvn -version`
3. **Node.js 20+** — verify with `node -version` and `npm -version`
4. **PostgreSQL 15+** running locally
5. **Git** (optional, for version control)

---

## Part 1: Database Setup

### Step 1.1 — Create PostgreSQL Database

Open PostgreSQL CLI or pgAdmin and run:

```sql
CREATE USER cmrl_user WITH PASSWORD 'cmrl_password';
CREATE DATABASE cmrl_smart_card OWNER cmrl_user;
GRANT ALL PRIVILEGES ON DATABASE cmrl_smart_card TO cmrl_user;
```

Verify connection:
```bash
psql -U cmrl_user -d cmrl_smart_card -h localhost
```

### Step 1.2 — Verify Database Configuration

Check backend configuration in `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/cmrl_smart_card
spring.datasource.username=cmrl_user
spring.datasource.password=cmrl_password
```

If using different credentials, override via environment:
```bash
# Windows CMD
set DB_USERNAME=your_user
set DB_PASSWORD=your_password

# Windows PowerShell
$env:DB_USERNAME="your_user"
$env:DB_PASSWORD="your_password"

# Linux/Mac
export DB_USERNAME=your_user
export DB_PASSWORD=your_password
```

---

## Part 2: Backend Build & Startup

### Step 2.1 — Build Backend

Navigate to backend directory:
```bash
cd backend
```

Clean and build (runs unit tests):
```bash
mvn clean install
```

Expected output:
```
[INFO] Building jar: .../target/smart-card-management-1.0.0-SNAPSHOT.jar
[INFO] BUILD SUCCESS
```

**If build fails:**
- Check Java version: `java -version` (should be 21+)
- Check Maven version: `mvn -version` (should be 3.9+)
- Delete `.m2` cache: `rmdir /s %USERPROFILE%\.m2\repository` (Windows) or `rm -rf ~/.m2/repository` (Linux/Mac)
- Retry build

### Step 2.2 — Run Flyway Migrations

Flyway automatically runs on application startup. You can verify migrations manually:

```bash
mvn flyway:info
```

Expected output should list V1 through V6 migrations with status "Success".

### Step 2.3 — Start Backend Server

From the `backend` directory, run:

```bash
mvn spring-boot:run
```

Or if you prefer to run the JAR directly:

```bash
java -jar target/smart-card-management-1.0.0-SNAPSHOT.jar
```

**Expected console output:**

```
.   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_|\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.3.2)

2024-01-15 10:30:45.123  INFO ... : Starting SmartCardApplication
...
2024-01-15 10:30:52.456  INFO ... : Tomcat started on port(s): 8080
2024-01-15 10:30:52.890  INFO ... : Application 'cmrl-smart-card-management' is running
```

**Server is ready when you see:** `Tomcat started on port(s): 8080`

### Step 2.4 — Verify Backend Health

Open browser and navigate to:

```
http://localhost:8080/api/actuator/health
```

Expected response:
```json
{
  "status": "UP"
}
```

---

## Part 3: Frontend Setup

### Step 3.1 — Install Dependencies

Navigate to frontend directory:

```bash
cd frontend
npm install
```

This installs all packages listed in `package.json`, including React 19, Material UI, react-hook-form, yup, axios, etc.

**Expected output:**
```
added 250+ packages, and audited 251 packages
```

### Step 3.2 — Verify Environment Configuration

Check that `.env.development` exists and has correct API base URL:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

If you're running the backend on a different host/port, update this value.

### Step 3.3 — Start Frontend Development Server

From the `frontend` directory, run:

```bash
npm run dev
```

**Expected console output:**

```
  VITE v5.4.8  ready in 245 ms

  ➜  Local:   http://localhost:3000/
  ➜  press h + enter to show help
```

Frontend is running on: `http://localhost:3000`

---

## Part 4: Manual Testing — Authentication Flow

### Step 4.1 — Navigate to Login Page

Open browser to:

```
http://localhost:3000
```

**Expected:**
- Redirects to `/login` (since not authenticated)
- Login page displays with:
  - CMRL branding and train icon
  - "Operator Sign In" heading
  - Username field (with person icon)
  - Password field (with lock icon)
  - Show/hide password toggle
  - Sign In button
  - Demo credentials hint at bottom

### Step 4.2 — Test Invalid Login

**Username field:** `invalid_user`  
**Password field:** `wrong_password`

Click **Sign In**.

**Expected:**
- Loading spinner in button
- After ~1-2 seconds: error alert appears
- Message: `"Invalid username or password."`

### Step 4.3 — Test Valid Login

**Username:** `operator1`  
**Password:** `Admin@1234`

Click **Sign In**.

**Expected:**
- Loading spinner
- After ~1-2 seconds: redirects to `/dashboard`
- Dashboard loads with:
  - Greeting: "Good [morning/afternoon/evening], operator1 👋"
  - Today's date
  - "Shift Active" status chip
  - 4 stat cards (placeholder values)
  - Quick actions grid
  - Operator info card (right column)
  - Device status widget (right column)

### Step 4.4 — Verify Operator Info Display

Check the **Operator Info Card** displays:
- Avatar with operator's initials (e.g., "OP" for Operator Priya)
- Full name: `Priya Rajan` (or whichever operator you logged in as)
- Role chip: `Station Operator` (color-coded)
- Employee ID: `EMP003`
- Username: `@operator1`
- Assigned Station: `High Court (HMS)` (or assigned station)
- Session Started: current time

### Step 4.5 — Verify Device Status Widget

Check **Device Status** card displays:
- **Summary chip** showing "All Systems Operational" (green)
- TOM terminal device code (e.g., `TOM-HMS-01`)
- **Card Reader** — Online (green status)
- **Receipt Printer** — Online (green status)
- **Network** — Online (green status)

All should have pulsing green indicators.

### Step 4.6 — Test Sidebar Navigation

Click the **menu icon** (☰) in top-left.

**Expected:**
- Sidebar slides in from left with:
  - "TOM Operator Panel" label
  - Navigation items: Dashboard, Smart Cards, Transactions, Stations, Reports
  - Operator info footer showing name, employee ID, and station code
  - All styled with Metro Blue color scheme

Click menu icon again.

**Expected:** Sidebar slides out

### Step 4.7 — Test Operator Dropdown Menu

Click the **avatar** in top-right corner.

**Expected:**
- Dropdown menu appears with:
  - Operator's full name
  - Employee ID
  - Role badge
  - Assigned station (if any)
  - "My Profile" menu item
  - Divider
  - "Sign Out" menu item (red text/icon)

### Step 4.8 — Test Logout

Click **Sign Out** from dropdown.

**Expected:**
- Menu closes
- Page redirects to `/login`
- Tokens are cleared from storage
- Login form is displayed again

### Step 4.9 — Test Token Refresh

1. Log in again with `operator1` / `Admin@1234`
2. **Wait 2-3 minutes** (to let browser dev tools show token expiry)
3. Open **Browser DevTools** → **Network tab**
4. Navigate to a different page or trigger an API call
5. Watch for a POST to `/v1/auth/refresh`

**Expected:**
- A POST request to `/v1/auth/refresh` is made automatically
- Response includes new `accessToken`
- Request continues without user intervention
- No logout or redirect occurs

### Step 4.10 — Test Direct URL Access (Protected Route)

1. Log out
2. Try to navigate directly to: `http://localhost:3000/dashboard`

**Expected:**
- Redirects to `/login`
- Shows login form

3. Log in again
4. Navigate to: `http://localhost:3000/dashboard`

**Expected:**
- Dashboard loads (you're already authenticated)

---

## Part 5: API Testing (Postman/cURL)

### Step 5.1 — Test Login Endpoint

**URL:** `http://localhost:8080/api/v1/auth/login`  
**Method:** `POST`  
**Content-Type:** `application/json`

**Body:**
```json
{
  "username": "operator1",
  "password": "Admin@1234"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": 86400000,
    "operator": {
      "id": "uuid-here",
      "employeeId": "EMP003",
      "username": "operator1",
      "fullName": "Priya Rajan",
      "role": "STATION_OPERATOR",
      "email": null,
      "mobileNumber": null,
      "assignedStation": {
        "id": "uuid-here",
        "stationCode": "HMS",
        "stationName": "High Court"
      }
    }
  },
  "timestamp": "2024-01-15T10:35:22"
}
```

### Step 5.2 — Test Profile Endpoint (with Token)

Copy the `accessToken` from the login response.

**URL:** `http://localhost:8080/api/v1/auth/me`  
**Method:** `GET`  
**Header:** `Authorization: Bearer <accessToken>`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "id": "uuid-here",
    "employeeId": "EMP003",
    "username": "operator1",
    "fullName": "Priya Rajan",
    "role": "STATION_OPERATOR",
    "email": null,
    "mobileNumber": null,
    "assignedStation": { ... }
  },
  "timestamp": "2024-01-15T10:36:00"
}
```

### Step 5.3 — Test Profile Endpoint (without Token)

**URL:** `http://localhost:8080/api/v1/auth/me`  
**Method:** `GET`  
**Header:** None (or invalid token)

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Unauthorized",
  "data": null,
  "timestamp": "2024-01-15T10:36:15"
}
```

### Step 5.4 — Test Refresh Endpoint

**URL:** `http://localhost:8080/api/v1/auth/refresh`  
**Method:** `POST`  
**Content-Type:** `application/json`

**Body:**
```json
{
  "refreshToken": "<refreshToken from login response>"
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Token refreshed",
  "data": {
    "accessToken": "eyJhbGc... (new token)",
    "refreshToken": "<same refresh token>",
    "expiresIn": 86400000,
    "operator": { ... }
  },
  "timestamp": "2024-01-15T10:37:00"
}
```

### Step 5.5 — Test Invalid Token

**URL:** `http://localhost:8080/api/v1/auth/me`  
**Method:** `GET`  
**Header:** `Authorization: Bearer invalid.token.here`

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Unauthorized",
  "data": null,
  "timestamp": "2024-01-15T10:37:15"
}
```

---

## Part 6: Browser DevTools Inspection

### Step 6.1 — Check Token Storage

1. Log in to the application
2. Open **Browser DevTools** (`F12`)
3. Go to **Application** tab
4. Expand **Storage** → **Session Storage**

**Expected:**
- Key `cmrl_access_token` with JWT value

5. Expand **Storage** → **Local Storage** → `http://localhost:3000`

**Expected:**
- Key `cmrl_refresh_token` with JWT value

### Step 6.2 — Inspect JWT Token

1. Copy any JWT token (access or refresh)
2. Go to [jwt.io](https://jwt.io)
3. Paste the token in the decoder

**Expected:**
- **Header:** `{ "alg": "HS256", "typ": "JWT" }`
- **Payload:** Contains `sub` (username), `iss` (issuer), `role`, `employeeId`, `fullName`, `exp` (expiration)
- **Signature:** Valid (green checkmark if secret is known)

### Step 6.3 — Inspect Network Requests

1. Open **Network tab** in DevTools
2. Log in
3. Filter by `XHR/Fetch`

**Expected requests:**
- `POST /v1/auth/login` → 200 response
- `GET /v1/auth/me` → 200 response (optional, if profile rehydration is implemented)

### Step 6.4 — Inspect Request Headers

1. Click on the login request
2. Go to **Request Headers** tab

**Expected:**
- `Content-Type: application/json`
- `Accept: application/json`

3. Check dashboard page load requests

**Expected on authenticated requests:**
- `Authorization: Bearer eyJhbGc...`

---

## Part 7: Database Inspection

### Step 7.1 — Verify Seed Data

Connect to PostgreSQL:

```bash
psql -U cmrl_user -d cmrl_smart_card -h localhost
```

Query operators:

```sql
SELECT id, employee_id, username, full_name, role, is_active
FROM operators
ORDER BY created_at;
```

**Expected output:**
```
                  id                  | employee_id | username  |   full_name    |        role        | is_active
--------------------------------------+-------------+-----------+----------------+--------------------+----------
 550e8400-e29b-41d4-a716-446655440000 | EMP001      | admin     | System Admin   | ADMIN              | t
 550e8400-e29b-41d4-a716-446655440001 | EMP002      | supervisor| Supervisor    | STATION_SUPERVISOR | t
 550e8400-e29b-41d4-a716-446655440002 | EMP003      | operator1 | Priya Rajan   | STATION_OPERATOR  | t
 550e8400-e29b-41d4-a716-446655440003 | EMP004      | operator2 | Karthik Selvam| STATION_OPERATOR  | t
```

### Step 7.2 — Verify Stations

```sql
SELECT station_code, station_name, line, is_active
FROM stations
WHERE line = 'BLUE_LINE'
ORDER BY sequence_number
LIMIT 5;
```

**Expected output:**
```
 station_code |      station_name       |  line     | is_active
--------------+------------------------+-----------+----------
 WMP          | Washermenpet           | BLUE_LINE | t
 SJP          | Sir Theagaraya College | BLUE_LINE | t
 KOT          | Korrukupet             | BLUE_LINE | t
 VPR          | Vinayagapuram          | BLUE_LINE | t
 WLR          | Wimco Nagar Depot      | BLUE_LINE | t
```

### Step 7.3 — Check Password Hash Format

```sql
SELECT username, password_hash
FROM operators
LIMIT 1;
```

**Expected:**
- `password_hash` starts with `$2a$` (BCrypt prefix)
- Example: `$2a$12$RpZ4Kk7e7V3h6Y1nX8cWb...` (very long string)

---

## Part 8: Testing Checklist

### Authentication

- [ ] Login with valid credentials (`operator1` / `Admin@1234`) succeeds
- [ ] Login with invalid credentials fails with proper error message
- [ ] Login button shows spinner while loading
- [ ] Token is stored in session storage (access) and local storage (refresh)
- [ ] Page redirects to dashboard after successful login
- [ ] `/dashboard` without auth redirects to `/login`
- [ ] Logout clears tokens and redirects to login
- [ ] Token refresh happens automatically on 401
- [ ] `/api/v1/auth/me` returns operator profile when authenticated
- [ ] `/api/v1/auth/me` returns 401 when not authenticated

### Dashboard

- [ ] Dashboard displays after login
- [ ] Greeting shows operator's first name
- [ ] Current date is displayed
- [ ] Assigned station is shown (if applicable)
- [ ] Operator info card displays all details (name, ID, role, station)
- [ ] Device status widget shows all devices as online/operational
- [ ] Quick action tiles render (Issue Card, Recharge, Inquiry, Transactions)
- [ ] Stat cards display (placeholder values are fine)

### UI/UX

- [ ] CMRL branding visible (train icon, colors)
- [ ] Sidebar opens and closes smoothly
- [ ] Sidebar shows operator info footer
- [ ] AppHeader shows operator avatar with initials
- [ ] Operator dropdown menu displays profile summary
- [ ] All buttons and links are clickable
- [ ] Form validation works (empty fields show errors)
- [ ] Password visibility toggle works

### API

- [ ] `/v1/auth/login` returns tokens and operator profile
- [ ] `/v1/auth/refresh` returns new access token
- [ ] `/v1/auth/me` returns authenticated operator
- [ ] `/v1/auth/logout` endpoint exists (even if stateless)
- [ ] All responses follow ApiResponse envelope structure
- [ ] Errors return proper HTTP status codes (401, 400, etc.)

---

## Part 9: Troubleshooting

### Backend Issues

**Error: "Connection refused" on `localhost:5432`**
- PostgreSQL is not running
- Start PostgreSQL service: `pg_ctl start -D "path/to/postgres/data"`
- Or use: `brew services start postgresql` (macOS)

**Error: "FATAL: Ident authentication failed"**
- Update `pg_hba.conf` to use `md5` or `trust` auth
- Or provide correct username/password in connection string

**Error: "Password authentication failed"**
- Wrong password in `application.properties`
- Check environment variables: `echo %DB_PASSWORD%` (Windows)
- Verify PostgreSQL user password: `ALTER USER cmrl_user WITH PASSWORD 'cmrl_password';`

**Error: "Migration V6 failed: duplicate key value"**
- Operators table has duplicate usernames
- Delete and re-seed via migration
- Or run: `DELETE FROM operators;` and restart app

**Error: "Flyway found non-empty schema without metadata table"**
- Database has tables but no flyway_schema_history
- Set `spring.flyway.baseline-on-migrate=true` (already done)
- Restart application

### Frontend Issues

**Error: "Cannot GET /dashboard"**
- You are not logged in
- Navigate to `http://localhost:3000` first (redirects to `/login`)

**Error: "CORS policy: Response to preflight request doesn't pass access control check"**
- Backend CORS not configured
- Check `WebConfig.java` has `addCorsMappings()`
- Verify `app.cors.allowed-origins` includes `http://localhost:3000`

**Error: "Failed to fetch" on login**
- Backend server not running
- Start backend with `mvn spring-boot:run`
- Verify backend is on `http://localhost:8080`

**Error: "Tokens are null after login"**
- Check browser Storage (Application tab)
- Verify login response includes `accessToken` and `refreshToken`
- Check `tokenStorage.setTokens()` is being called

**Blank white page after login redirect**
- Dashboard component may have an error
- Open browser console (F12) and check for JavaScript errors
- Check Network tab for failed API calls

### Database Issues

**Error: "UNIQUE constraint violation on username"**
- Try to create duplicate operator
- Use different username or delete existing one

**Error: "relation 'smart_cards' does not exist"**
- Migrations didn't run
- Check `application.properties` has `spring.flyway.enabled=true`
- Check logs for migration errors
- Manually verify: `SELECT * FROM information_schema.tables WHERE table_name = 'smart_cards';`

---

## Part 10: Performance Baseline (Reference)

### Expected Response Times

- **Login:** 1-2 seconds (includes password hash verification)
- **Dashboard page load:** < 500ms
- **Token refresh:** < 200ms
- **GET /me:** < 100ms

### Expected Bundle Sizes (Frontend)

- **JS (main):** ~150-200KB (gzipped)
- **Vendor (React, MUI, etc):** ~250-300KB (gzipped)

Monitor with:
```bash
npm run build
# Check dist/ folder sizes
```

---

## Testing Complete ✅

If all checks pass, the authentication and dashboard modules are working correctly. You are ready to proceed with implementing business logic (card issuance, recharge, etc.).
