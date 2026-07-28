const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const backendUrl = 'http://localhost:8080/api/actuator/health';

let mainWindow;
let loadingWindow;
let backendProcess;

/**
 * Locate a working java executable.
 * Checks: JAVA_HOME env var, common Windows JDK/JRE install paths, then PATH fallback.
 */
function findJavaExecutable() {
  const candidates = [];

  // 1. JAVA_HOME environment variable
  if (process.env.JAVA_HOME) {
    candidates.push(path.join(process.env.JAVA_HOME, 'bin', 'java.exe'));
  }

  // 2. Common Windows install locations (JDK 17, 21, etc.)
  const programFiles = [
    process.env['ProgramFiles'] || 'C:\\Program Files',
    process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)',
  ];
  const javaVendors = ['Java', 'Eclipse Adoptium', 'Microsoft', 'Amazon Corretto', 'BellSoft', 'SapMachine'];

  for (const pf of programFiles) {
    for (const vendor of javaVendors) {
      const vendorDir = path.join(pf, vendor);
      if (fs.existsSync(vendorDir)) {
        try {
          const entries = fs.readdirSync(vendorDir);
          for (const entry of entries) {
            // Match jdk-21.x.x, jre-17, etc.
            if (/^(jdk|jre)/i.test(entry)) {
              candidates.push(path.join(vendorDir, entry, 'bin', 'java.exe'));
            }
          }
        } catch (_) { /* skip unreadable dirs */ }
      }
    }
  }

  // 3. Find the first candidate that actually exists on disk
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      console.log(`[Java] Found at: ${candidate}`);
      return candidate;
    }
  }

  // 4. Fall back to PATH — may still work if java is on the system PATH
  console.warn('[Java] Could not locate java.exe in common paths; falling back to PATH.');
  return 'java';
}


function showLoadingWindow() {
  loadingWindow = new BrowserWindow({
    width: 500,
    height: 350,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  loadingWindow.loadFile(path.join(__dirname, 'loading.html'));
  loadingWindow.on('closed', () => {
    loadingWindow = null;
  });
}

function checkBackendReady(callback) {
  const request = http.get(backendUrl, (res) => {
    if (res.statusCode === 200) {
      callback(true);
    } else {
      callback(false);
    }
  });

  request.on('error', () => {
    callback(false);
  });

  request.end();
}

function pollBackend(retries, delay, callback) {
  checkBackendReady((ready) => {
    if (ready) {
      callback(true);
    } else if (retries > 0) {
      setTimeout(() => {
        pollBackend(retries - 1, delay, callback);
      }, delay);
    } else {
      callback(false);
    }
  });
}

function startBackend() {
  return new Promise((resolve, reject) => {
    // Check if port 8080 is already active
    checkBackendReady((ready) => {
      if (ready) {
        console.log('Backend services are already running on port 8080.');
        resolve();
        return;
      }

      console.log('Starting packaged backend services...');
      
      let jarPath;
      if (isDev) {
        jarPath = path.join(__dirname, '../backend/target/smart-card-management-1.0.0-SNAPSHOT.jar');
      } else {
        jarPath = path.join(process.resourcesPath, 'backend.jar');
      }

      // Create the SQLite database directory (~/.cmrl) if it doesn't exist
      const os = require('os');
      const dbDir = path.join(os.homedir(), '.cmrl');
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
        console.log(`[Backend] Created database directory: ${dbDir}`);
      }

      // Copy the pre-seeded database file if not present
      const dbPath = path.join(dbDir, 'tom_database.db');
      if (!fs.existsSync(dbPath)) {
        try {
          const srcDbPath = isDev 
            ? path.join(__dirname, 'assets', 'db', 'tom_database.db')
            : path.join(app.getAppPath(), 'electron', 'assets', 'db', 'tom_database.db');
          
          if (fs.existsSync(srcDbPath)) {
            fs.copyFileSync(srcDbPath, dbPath);
            console.log(`[Backend] Copied pre-seeded SQLite database to: ${dbPath}`);
          } else {
            console.warn(`[Backend] Pre-seeded database not found at: ${srcDbPath}`);
          }
        } catch (copyErr) {
          console.error('[Backend] Failed to copy pre-seeded database:', copyErr);
        }
      }

      // Resolve the java executable (handles missing PATH in packaged Electron)
      const javaExe = findJavaExecutable();
      console.log(`[Backend] Launching: ${javaExe} -jar ${jarPath}`);

      // Spawning spring boot process
      const env = Object.assign({}, process.env, { SPRING_PROFILES_ACTIVE: 'prod' });
      backendProcess = spawn(javaExe, ['-jar', jarPath], { env, cwd: dbDir, windowsHide: true });

      backendProcess.stdout.on('data', (data) => {
        console.log(`[Backend stdout]: ${data}`);
      });

      backendProcess.stderr.on('data', (data) => {
        console.error(`[Backend stderr]: ${data}`);
      });

      backendProcess.on('error', (err) => {
        console.error('Failed to spawn java runtime:', err);
        reject(new Error(
          `Java runtime not found or failed to start.\n\nDetails: ${err.message}\n\nPlease ensure Java 21+ is installed.`
        ));
      });

      backendProcess.on('exit', (code, signal) => {
        if (code !== null && code !== 0) {
          console.error(`[Backend] exited with code ${code}`);
        }
      });

      // Resolve immediately — health polling will confirm when backend is truly ready
      resolve();
    });
  });
}


function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    title: "CMRL Smart Card Management System",
    icon: path.join(__dirname, 'assets', 'icon.png'),
    show: false, // Don't show until ready
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: false,
    },
  });

  mainWindow.setMenuBarVisibility(true);
  mainWindow.webContents.openDevTools({ mode: 'detach' }); // Open DevTools in a separate window

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    // __dirname is the electron/ directory inside app.asar — go up one level to reach frontend/dist
    const indexHtml = path.join(__dirname, '..', 'frontend', 'dist', 'index.html');
    console.log('[App] Loading frontend from:', indexHtml);
    mainWindow.loadFile(indexHtml).catch((err) => {
      console.error('[App] Failed to load frontend:', err);
    });
  }

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error(`[App] Page load failed: ${errorCode} ${errorDescription} — URL: ${validatedURL}`);
  });

  mainWindow.once('ready-to-show', () => {
    if (loadingWindow) {
      loadingWindow.close();
    }
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function shutdown() {
  if (backendProcess) {
    console.log('Stopping backend service cleanly...');
    backendProcess.kill();
  }
  app.quit();
}

app.whenReady().then(() => {
  // Prevent duplicate instances
  const gotTheLock = app.requestSingleInstanceLock();
  if (!gotTheLock) {
    app.quit();
    return;
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  showLoadingWindow();

  startBackend()
    .then(() => {
      // Poll health endpoint (max 60 retries × 1 s = 60 s timeout)
      pollBackend(60, 1000, (ready) => {
        if (ready) {
          createMainWindow();
        } else {
          dialog.showErrorBox(
            'Initialization Failed',
            'Could not establish connection to the backend TOM service. Please verify that Java 21+ JRE is installed and port 8080 is not blocked.'
          );
          shutdown();
        }
      });
    })
    .catch((err) => {
      dialog.showErrorBox(
        'Startup Failure',
        `Failed to start Java backend process: ${err.message}`
      );
      shutdown();
    });
});

app.on('window-all-closed', () => {
  shutdown();
});
