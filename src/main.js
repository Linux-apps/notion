const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const TARGET_URL = 'https://www.notion.so/';

// Work around GPU issues that can block rendering on some Linux setups.
app.commandLine.appendSwitch('disable-gpu');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: '#ffffff',
    icon: path.join(__dirname, '../build/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      partition: 'persist:notion',
    },
  });

  // Force a modern Chrome user agent for compatibility.
  win.webContents.setUserAgent(
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  win.loadURL(TARGET_URL);

  // Open external links in the default browser instead of new Electron windows.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith('https://www.notion.so')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
