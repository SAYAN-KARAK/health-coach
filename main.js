const { app, BrowserWindow, Menu } = require('electron');
if (!app.requestSingleInstanceLock()) app.quit();
function create() {
  const w = new BrowserWindow({ width: 1180, height: 860, minWidth: 360, minHeight: 600, title: 'Health Coach',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  Menu.setApplicationMenu(null);
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F12' || (i.control && i.shift && String(i.key).toUpperCase() === 'I'))) w.webContents.toggleDevTools(); });
  w.loadFile('index.html');
}
app.whenReady().then(() => { create(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
