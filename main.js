const { app, BrowserWindow, ipcMain, Notification } = require("electron");
const path = require("path");
const { fork } = require("child_process");
const fs = require("fs");

let mainWindow;
let backendProcess;

// Check if running in development mode
const isDev = !app.isPackaged;

// User data path for storing app data
const userDataPath = app.getPath("userData");
const dataFilePath = path.join(userDataPath, "app-data.json");


function startBackend() {
  let backendPath;
  let backendDir;

  if (isDev) {
    backendPath = path.join(__dirname, "backend/server.js");
    backendDir = path.join(__dirname, "backend");
  } else {
    const resourcesPath = process.resourcesPath; // .../Contents/Resources

    // ✅ fork() must run from unpacked path
    backendPath = path.join(resourcesPath, "app.asar.unpacked", "backend", "server.js");
    backendDir = path.join(resourcesPath, "app.asar.unpacked", "backend");

    console.log("📦 resourcesPath:", resourcesPath);
    console.log("🔍 Checking:", backendPath);

    if (!fs.existsSync(backendPath)) {
      console.error("❌ Backend not found (must be unpacked):", backendPath);
      return;
    }

    console.log("✅ Found backend at:", backendPath);
  }

  console.log("🚀 Starting backend from:", backendPath);
  console.log("📂 Backend directory:", backendDir);

  // ✅ Make backend resolve dependencies from packaged node_modules
  // In dev, node_modules is normal. In prod, it's inside app.asar/node_modules.
  const nodeModulesPath = isDev
    ? path.join(__dirname, "node_modules")
    : path.join(process.resourcesPath, "app.asar", "node_modules");

  backendProcess = fork(backendPath, [], {
    env: {
      ...process.env,
      NODE_ENV: isDev ? "development" : "production",
      PORT: "7869",
      API_URL: "http://127.0.0.1:7869",

      // ✅ Critical: allows require("dotenv"), mongoose, etc. to resolve
      NODE_PATH: nodeModulesPath,
    },
    cwd: backendDir,
    stdio: ["pipe", "pipe", "pipe", "ipc"],
  });

  backendProcess.stdout.on("data", (data) =>
    console.log(`[Backend] ${data.toString().trim()}`)
  );

  backendProcess.stderr.on("data", (data) =>
    console.error(`[Backend Error] ${data.toString().trim()}`)
  );

  backendProcess.on("error", (error) =>
    console.error("❌ Failed to start backend:", error)
  );

  backendProcess.on("close", (code) => {
    console.log(`Backend process exited with code ${code}`);
    backendProcess = null;
  });
}



function createWindow() {

    console.log("=== PRODUCTION DEBUG INFO ===");
  console.log("App path:", app.getAppPath());
  console.log("User data:", app.getPath("userData"));
  console.log("Exe path:", app.getPath("exe"));
  console.log("Resources path:", process.resourcesPath);
  console.log("CWD:", process.cwd());
  console.log("=============================");

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
    frame: true,
    autoHideMenuBar: true,
    show: false, // Don't show until ready
  });

  // Wait for backend to start before loading frontend
  setTimeout(() => {
    const frontendPath = path.join(__dirname, "index.html");
    console.log("📱 Loading frontend from:", frontendPath);

    mainWindow.loadFile(frontendPath);

    // Show window when ready
    mainWindow.once("ready-to-show", () => {
      mainWindow.show();
    });

    // Open DevTools in development
    if (isDev) {
      mainWindow.webContents.openDevTools();
    }
  }, 2000); // Wait 2 seconds for backend to start

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Handle navigation
  mainWindow.webContents.on("will-navigate", (event, url) => {
    // Allow navigation within the app
    if (!url.startsWith("file://")) {
      event.preventDefault();
    }
  });
}

// IPC Handlers

// Window controls
ipcMain.handle("minimize-window", () => {
  if (mainWindow) {
    mainWindow.minimize();
  }
});

ipcMain.handle("maximize-window", () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.handle("close-window", () => {
  if (mainWindow) {
    mainWindow.close();
  }
});

// Notifications
ipcMain.on("show-notification", (event, title, body) => {
  new Notification({ title, body }).show();
});

// Data operations
ipcMain.on("save-data", (event, key, data) => {
  try {
    let appData = {};

    // Read existing data
    if (fs.existsSync(dataFilePath)) {
      const fileContent = fs.readFileSync(dataFilePath, "utf8");
      appData = JSON.parse(fileContent);
    }

    // Update data
    appData[key] = data;

    // Save to file
    fs.writeFileSync(dataFilePath, JSON.stringify(appData, null, 2));
    console.log(`✅ Data saved: ${key}`);
  } catch (error) {
    console.error("❌ Error saving data:", error);
  }
});

ipcMain.handle("load-data", (event, key) => {
  try {
    if (fs.existsSync(dataFilePath)) {
      const fileContent = fs.readFileSync(dataFilePath, "utf8");
      const appData = JSON.parse(fileContent);
      console.log(`✅ Data loaded: ${key}`);
      return appData[key] || null;
    }
    return null;
  } catch (error) {
    console.error("❌ Error loading data:", error);
    return null;
  }
});

// Main API call handler - Using fetch (Node.js 18+ has native fetch)
// Main API call handler - Using fetch (Node.js 18+ has native fetch)
ipcMain.handle("call-api", async (event, args) => {
  const {
    method,
    url,
    data = null,
    headers = {},
    params = {},
  } = args;

  console.log("args====>", args);

  // Validate required parameters
  if (!method) {
    throw new Error("HTTP method is required (GET, POST, PUT, PATCH, DELETE)");
  }

  if (!url) {
    throw new Error("URL is required");
  }

  // Normalize method
  const httpMethod = method.toUpperCase();
  const validMethods = ["GET", "POST", "PUT", "PATCH", "DELETE"];

  if (!validMethods.includes(httpMethod)) {
    throw new Error(
      `Invalid HTTP method: ${method}. Must be one of: ${validMethods.join(", ")}`
    );
  }

  try {
    // Check if this is a file download endpoint
    const isFileDownload = url.includes('/driver-report/');

    // Build URL with query params for GET requests
    let finalUrl = url;
    if (httpMethod === "GET" && params && Object.keys(params).length > 0) {
      const queryString = new URLSearchParams(params).toString();
      finalUrl = `${url}?${queryString}`;
    }

    console.log(`[API] ${httpMethod} ${finalUrl}`);

    // Configure fetch options
    const fetchOptions = {
      method: httpMethod,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    };

    // Add body for methods that support it
    const bodyMethods = ["POST", "PUT", "PATCH"];
    if (bodyMethods.includes(httpMethod) && data !== null && data !== undefined) {
      fetchOptions.body = JSON.stringify(data);
      console.log("[API] Request body:", JSON.stringify(data, null, 2));
    }

    // Make the request
    const response = await fetch(finalUrl, fetchOptions);

    console.log(`[API] Response status: ${response.status} ${response.statusText}`);

    // Handle file download response
    if (isFileDownload && response.ok) {
      console.log('[API] Handling file download...');
      
      // Get the filename from Content-Disposition header
      const contentDisposition = response.headers.get('content-disposition');
      let filename = 'Driver_Report.xlsx';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename=(.+)/);
        if (match) {
          filename = match[1].replace(/["']/g, '');
        }
      }

      // Get the file as buffer
      const buffer = await response.arrayBuffer();

      // Show save dialog
      const { dialog } = require('electron');
      const fs = require('fs');
      
      const { filePath, canceled } = await dialog.showSaveDialog({
        title: 'Save Driver Report',
        defaultPath: filename,
        filters: [
          { name: 'Excel Files', extensions: ['xlsx'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (!canceled && filePath) {
        // Write file to disk
        fs.writeFileSync(filePath, Buffer.from(buffer));
        
        console.log(`[API] File saved successfully at: ${filePath}`);
        
        return { 
          success: true,
          isFileDownload: true,
          message: 'Report downloaded successfully',
          filePath,
          status: response.status
        };
      }

      return { 
        success: false,
        isFileDownload: true,
        message: 'Download canceled',
        status: response.status
      };
    }

    // Parse JSON response for regular API calls
    const responseData = await response.json();
    console.log("response====>", responseData);

    // Return structured response
    if (response.ok) {
      return {
        success: responseData?.success !== undefined ? responseData.success : true,
        data: responseData,
        status: response.status,
      };
    } else {
      return {
        success: false,
        error: true,
        message: responseData?.message || `Server responded with ${response.status}`,
        data: responseData,
        status: response.status,
      };
    }

  } catch (error) {
    // Handle fetch errors
    console.error(`[API Error] ${httpMethod} ${url}:`, error);

    return {
      success: false,
      error: true,
      message: error.message || "Network error or server is down",
      details: error.toString(),
    };
  }
});

// App lifecycle
app.whenReady().then(() => {
  console.log("🎯 App is ready");
  console.log("📂 User Data Path:", app.getPath("userData"));
  console.log("📂 App Path:", app.getAppPath());

  startBackend();

  // Wait a bit before creating window
  setTimeout(() => {
    createWindow();
  }, 1000);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  // Stop backend process (macOS, Windows, Linux)
  if (backendProcess) {
    console.log("🛑 Stopping backend...");

    try {
      if (process.platform === "win32") {
        // Windows: kill the whole process tree (node child may spawn more)
        const { execSync } = require("child_process");
        execSync(`taskkill /PID ${backendProcess.pid} /T /F`, { stdio: "ignore" });
      } else {
        // macOS/Linux
        backendProcess.kill("SIGTERM");
      }
    } catch (e) {
      // Fallback
      try {
        backendProcess.kill();
      } catch (_) {}
    }

    backendProcess = null;
  }

  if (process.platform !== "darwin") {
    app.quit();
  }
});


app.on("before-quit", (e) => {
  if (backendProcess) {
    e.preventDefault();

    console.log("🛑 Shutting down backend...");

    // Send shutdown signal to backend
    try {
      backendProcess.send({ type: "shutdown" });
    } catch (err) {
      console.error("Error sending shutdown signal:", err);
    }

    setTimeout(() => {
      if (backendProcess) {
        backendProcess.kill("SIGTERM");
      }
      app.exit(0);
    }, 1000);
  }
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error);
});