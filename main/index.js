const { app, BrowserWindow, ipcMain, screen } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const DashboardServer = require("./dashboard-server");

// Add error handling for uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

// Environment
const isDev = process.env.NODE_ENV === "development";
const PRELOAD = path.join(__dirname, "../preload/preload.js");

let mainWindow = null;
let navWindow = null;
let dashboardServer = null;
let nextServer = null;

// Ports
const NEXT_PORT = 3001;
const DASHBOARD_PORT = 18574;

// Ensure single instance (prevents port collisions, duplicate windows)
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

app.on("second-instance", () => {
  // Focus existing window when a second instance is attempted
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// Recommended on Windows for notifications / jump lists
if (process.platform === "win32") {
  try {
    app.setAppUserModelId(app.name);
  } catch (e) {
    // non-fatal
  }
}

function startNextServer() {
  if (isDev) {
    // In development, assume dev server is already running
    return Promise.resolve(`http://localhost:${NEXT_PORT}`);
  }

  return new Promise((resolve, reject) => {
    console.log("Starting Next.js production server...");

    try {
      // Try to start Next.js server programmatically
      const next = require("next");
      const app = next({ dev: false, dir: path.join(__dirname, "..") });
      const handle = app.getRequestHandler();

      app
        .prepare()
        .then(() => {
          const http = require("http");
          const server = http.createServer((req, res) => {
            handle(req, res);
          });

          server.listen(NEXT_PORT, (err) => {
            if (err) {
              console.error("Failed to start Next.js server:", err);
              reject(err);
            } else {
              console.log(
                `Next.js server ready on http://localhost:${NEXT_PORT}`
              );
              resolve(`http://localhost:${NEXT_PORT}`);
            }
          });

          // Store server reference for cleanup
          nextServer = { server, kill: () => server.close() };
        })
        .catch(reject);
    } catch (error) {
      console.error("Failed to import Next.js:", error);
      reject(error);
    }
  });
}

function createNavigationWindow() {
  navWindow = new BrowserWindow({
    width: 300,
    height: 800,
    x: 0,
    y: 100,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      preload: PRELOAD,
      enableRemoteModule: false,
      sandbox: false,
    },
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 10, y: 10 },
    resizable: true,
    minimizable: false,
    maximizable: false,
    alwaysOnTop: false,
    frame: true,
  });

  const url = `http://localhost:${NEXT_PORT}/nav`;
  console.log(`Loading navigation window URL: ${url}`);

  navWindow.loadURL(url).catch((err) => {
    console.error("navigation window loadURL failed:", err);
  });

  navWindow.webContents.on("will-navigate", (event, navigationUrl) => {
    try {
      const u = new URL(navigationUrl);
      if (u.origin === `http://localhost:${NEXT_PORT}`) {
        return; // Allow same-origin navigation
      }
    } catch (e) {
      // malformed URL -> block
    }
    event.preventDefault();
  });

  navWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  navWindow.once("ready-to-show", () => {
    navWindow.show();
    if (isDev) navWindow.webContents.openDevTools({ mode: "detach" });
  });

  navWindow.on("closed", () => {
    navWindow = null;
  });

  return navWindow;
}

function createMainWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: width - 300,
    height: 800,
    x: 300,
    y: 100,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      preload: PRELOAD,
      enableRemoteModule: false,
      sandbox: false,
    },
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 10, y: 10 },
    resizable: true,
    minimizable: true,
    maximizable: true,
    alwaysOnTop: false,
    frame: true,
  });

  const url = `http://localhost:${NEXT_PORT}/dashboard`;
  console.log(`Loading main window URL: ${url}`);

  mainWindow.loadURL(url).catch((err) => {
    console.error("main window loadURL failed:", err);
  });

  mainWindow.webContents.on("will-navigate", (event, navigationUrl) => {
    try {
      const u = new URL(navigationUrl);
      if (u.origin === `http://localhost:${NEXT_PORT}`) {
        return; // Allow same-origin navigation
      }
    } catch (e) {
      // malformed URL -> block
    }
    event.preventDefault();
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    if (isDev) mainWindow.webContents.openDevTools({ mode: "detach" });
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  return mainWindow;
}

function createWindow(options = {}) {
  const win = new BrowserWindow({
    width: options.width || 1200,
    height: options.height || 800,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true, // Can keep enabled with localhost
      preload: PRELOAD,
      enableRemoteModule: false,
      sandbox: false,
    },
  });

  const startPath = options.startPath || "/";
  const url = `http://localhost:${NEXT_PORT}${startPath}`;

  console.log(`Loading URL: ${url}`);

  win.loadURL(url).catch((err) => {
    console.error("loadURL failed:", err);
  });

  // Allow navigation within the Next.js app
  win.webContents.on("will-navigate", (event, navigationUrl) => {
    try {
      const u = new URL(navigationUrl);
      if (u.origin === `http://localhost:${NEXT_PORT}`) {
        return; // Allow same-origin navigation
      }
    } catch (e) {
      // malformed URL -> block
    }
    event.preventDefault();
  });

  // Deny requests to open new windows by default; use setWindowOpenHandler if needed
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  win.once("ready-to-show", () => {
    win.show();
    if (isDev) win.webContents.openDevTools({ mode: "detach" });
  });

  win.webContents.on(
    "did-fail-load",
    (event, errorCode, errorDescription, validatedURL) => {
      console.error("Page failed to load", {
        errorCode,
        errorDescription,
        validatedURL,
      });
    }
  );

  return win;
}

app.whenReady().then(async () => {
  try {
    console.log("App ready, starting servers...");

    // Start dashboard server and wait for it to be ready
    console.log("Starting dashboard server...");
    dashboardServer = new DashboardServer(DASHBOARD_PORT);
    if (typeof dashboardServer.start === "function") {
      dashboardServer.start();
      // Give the server a moment to start listening
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("Dashboard server started on port", DASHBOARD_PORT);
    }

    // Start Next.js server (only in production)
    if (!isDev) {
      console.log("Production mode: starting Next.js server...");
      try {
        await startNextServer();
        console.log("Next.js server ready");
      } catch (serverError) {
        console.error("Failed to start Next.js server:", serverError);
        // Don't quit immediately, try to show the error
        setTimeout(() => {
          app.quit();
        }, 5000);
        return;
      }
    } else {
      console.log("Development mode: assuming Next.js dev server is running");
    }

    // Create both navigation and main windows
    console.log("Creating navigation window...");
    createNavigationWindow();

    console.log("Creating main window...");
    createMainWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createNavigationWindow();
        createMainWindow();
      }
    });
  } catch (error) {
    console.error("Failed to start app:", error);
    setTimeout(() => {
      app.quit();
    }, 5000);
  }
});
app.on("window-all-closed", () => {
  // Clear main window reference
  mainWindow = null;

  // Stop servers
  if (dashboardServer && typeof dashboardServer.stop === "function") {
    try {
      dashboardServer.stop();
    } catch (e) {}
    dashboardServer = null;
  }

  if (nextServer) {
    if (nextServer.kill) {
      nextServer.kill();
    } else if (nextServer.server) {
      nextServer.server.close();
    }
    nextServer = null;
  }

  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  // Stop servers before quitting
  if (dashboardServer && typeof dashboardServer.stop === "function") {
    try {
      dashboardServer.stop();
    } catch (e) {}
    dashboardServer = null;
  }

  if (nextServer) {
    if (nextServer.kill) {
      nextServer.kill();
    } else if (nextServer.server) {
      nextServer.server.close();
    }
    nextServer = null;
  }
});

// IPC handlers
ipcMain.handle("create-window", () => {
  const w = createWindow();
  return { id: w.id };
});

ipcMain.handle("create-chart-window", () => {
  const chartWindow = createWindow({
    width: 900,
    height: 600,
    startPath: "/isolated-chart",
  });
  return { id: chartWindow.id };
});

ipcMain.handle("navigate-to", async (event, routePath) => {
  const senderWin = BrowserWindow.fromWebContents(event.sender);
  if (!senderWin || senderWin.isDestroyed())
    return { success: false, error: "no window" };

  if (typeof routePath !== "string") {
    return { success: false, error: "invalid path" };
  }

  if (!routePath.startsWith("/")) routePath = `/${routePath}`;

  const url = `http://localhost:${NEXT_PORT}${routePath}`;
  console.log("Navigating to:", url);

  await senderWin.loadURL(url).catch((err) => {
    console.error("navigate-to failed:", err);
  });

  return { success: true };
});

ipcMain.handle("navigate-main-window", async (event, routePath) => {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return { success: false, error: "main window not available" };
  }

  if (typeof routePath !== "string") {
    return { success: false, error: "invalid path" };
  }

  if (!routePath.startsWith("/")) routePath = `/${routePath}`;

  const url = `http://localhost:${NEXT_PORT}${routePath}`;
  console.log("Navigating main window to:", url);

  try {
    await mainWindow.loadURL(url);
    return { success: true };
  } catch (err) {
    console.error("navigate-main-window failed:", err);
    return { success: false, error: err.message };
  }
});

module.exports = { createWindow };
