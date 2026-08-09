# CMRL Smart Card Management System
## Installation & Transfer Guide

---

## 📋 What You Need

| Requirement | Download Link | Notes |
|---|---|---|
| **Java JRE 21** | [adoptium.net](https://adoptium.net) | Free — Eclipse Temurin JRE 21, Windows x64 `.msi` |
| **CMRL App (.exe)** | Provided on USB | Portable executable |
| **Database file** | Provided on USB | `tom_database.db` — contains all card data |

---

## 🚀 Step-by-Step Installation on New Laptop

### Step 1 — Install Java JRE
1. Go to [https://adoptium.net](https://adoptium.net)
2. Download **Eclipse Temurin JRE 21 → Windows x64** (`.msi` file)
3. Run the installer → Click **Next** → **Next** → **Finish**

---

### Step 2 — Copy Files from USB
Copy these 2 files from the USB pendrive to your new laptop:
- `CMRL-Smart-Card-Management-System.exe` → Save anywhere (e.g., Desktop)
- `tom_database.db` → Keep it on USB for now (used in Step 4)

---

### Step 3 — Run the App Once
- Double-click `CMRL-Smart-Card-Management-System.exe`
- Wait for it to load fully (it sets up the database folder automatically)
- **Close the app**

---

### Step 4 — Restore Your Database
1. Open **File Explorer**
2. Navigate to:
   ```
   C:\Users\<YourWindowsUsername>\.cmrl\
   ```
   *(Replace `<YourWindowsUsername>` with your actual Windows login name)*
3. Copy `tom_database.db` from USB into this folder
4. If asked to replace, click **Yes / Replace**

---

### Step 5 — Launch the App
- Double-click `CMRL-Smart-Card-Management-System.exe`
- All your card data, operators, and transactions will be fully restored ✅

---

## 🔄 Transferring Updated Database Back

If you want to copy the latest database **back to the old laptop** or to another laptop:

1. Go to `C:\Users\<YourWindowsUsername>\.cmrl\`
2. Copy `tom_database.db`
3. Paste it into the same `.cmrl` folder on the other laptop (replace existing file)

---

## ❓ Troubleshooting

| Problem | Solution |
|---|---|
| App shows "Java not found" | Install Java JRE 21 from [adoptium.net](https://adoptium.net) |
| App opens but no data shows | Make sure `tom_database.db` is in `C:\Users\<Username>\.cmrl\` |
| Port 8080 already in use | Restart the laptop and try again |
| App won't open at all | Right-click the `.exe` → Run as Administrator |

---

## 📁 File Locations Summary

```
C:\Users\<Username>\.cmrl\
    └── tom_database.db          ← All card & transaction data stored here

Desktop (or anywhere)
    └── CMRL-Smart-Card-Management-System.exe   ← The application
```

---

*CMRL Smart Card Management System — TOM Desktop Application*
