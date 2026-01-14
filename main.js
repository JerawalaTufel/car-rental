const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const axios = require('axios');

let mainWindow;
const isDev = process.env.NODE_ENV === 'development';

const loadStyles = () => {
  if (isDev) {
    return 'styles.css'; // Raw Tailwind in development
  } else {
    return 'dist/output.css'; // Built CSS in production
  }
};
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
            // additionalArguments: [`--css-path=${loadStyles()}`]
        },
        icon: path.join(__dirname, 'assets', 'icon.png'),
        titleBarStyle: 'hiddenInset',
        frame: false
    });

    mainWindow.loadFile('index.html');
    
    // Open DevTools in development
    // if (process.env.NODE_ENV === 'development') {
        mainWindow.webContents.openDevTools();
    // }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    createWindow();
        
    // Create application menu
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'Export Report',
                    accelerator: 'CmdOrCtrl+E',
                    click: () => {
                        mainWindow.webContents.send('export-report');
                    }
                },
                { type: 'separator' },
                {
                    label: 'Exit',
                    accelerator: 'CmdOrCtrl+Q',
                    click: () => app.quit()
                }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'forceReload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        }
    ];
    
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// IPC Handlers
ipcMain.handle('minimize-window', () => {
    mainWindow.minimize();
});

ipcMain.handle('maximize-window', () => {
    if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
    } else {
        mainWindow.maximize();
    }
});

ipcMain.handle('close-window', () => {
    mainWindow.close();
});

ipcMain.handle('call-api', async (event, args) => {
  const { 
    method, 
    url, 
    data = null, 
    headers = {}, 
    params = {},
    // timeout = 30000,
    // responseType = 'json'
  } = args;

  console.log("args====>",args);
  
  // Validate required parameters
  if (!method) {
    throw new Error('HTTP method is required (GET, POST, PUT, PATCH, DELETE)');
  }
  
  if (!url) {
    throw new Error('URL is required');
  }

  // Normalize method
  const httpMethod = method.toLowerCase();
  const validMethods = ['get', 'post', 'put', 'patch', 'delete'];
  
  if (!validMethods.includes(httpMethod)) {
    throw new Error(`Invalid HTTP method: ${method}. Must be one of: ${validMethods.join(', ')}`);
  }

  // Configure axios request
  const config = {
    method: httpMethod,
    url,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    // timeout: timeout,
    // responseType: responseType,
    // validateStatus: function (status) {
    //   return status >= 200 && status < 500; // Resolve only if status code is less than 500
    // }
  };

  // Add data for methods that support body
  const bodyMethods = ['post', 'put', 'patch'];
  if (bodyMethods.includes(httpMethod) && data !== null && data !== undefined) {
    config.data = data;
  }

  // Add params for GET requests
  if (httpMethod === 'get' && params) {
    config.params = params;
  }

  try {
    console.log(`[API] ${httpMethod.toUpperCase()} ${url}`);
    
    if (config.data) {
      console.log('[API] Request body:', JSON.stringify(config.data, null, 2));
    }
    
    if (config.params && Object.keys(config.params).length > 0) {
      console.log('[API] Query params:', config.params);
    }

    const response = await axios(config);
    
    // Log response summary
    console.log(`[API] Response status: ${response.status} ${response.statusText}`);
    console.log(`[API] Response time: ${response.headers['request-duration'] || 'N/A'} ms`);
    
    console.log("response====>",response?.data);    
    
    // Return structured response
    return  {
        success : response?.data?.success,
        data: response?.data,
    }
    
  } catch (error) {
    
    // Handle different types of axios errors
    let errorResponse = {
      success: false,
      error: true,
      message: 'An unknown error occurred'
    };
    
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      errorResponse = {
        ...errorResponse,
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        message: `Server responded with ${error.response.status}: ${error.response.statusText}`
      };
    } else if (error.request) {
      // The request was made but no response was received
      errorResponse = {
        ...errorResponse,
        message: 'No response received from server',
        details: 'Network error or server is down'
      };
    } else {
      // Something happened in setting up the request that triggered an Error
      errorResponse = {
        ...errorResponse,
        message: error.message
      };
    }
    
    console.error(`[API Error] ${httpMethod.toUpperCase()} ${url}:`, errorResponse);

    return errorResponse
  }
});
