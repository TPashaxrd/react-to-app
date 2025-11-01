const { app, BrowserWindow } = require('electron')
const path = require('path')

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
    }
  })

    // It's frontend dist, you should take build 
  win.loadFile(path.join(__dirname, 'frontend', 'dist', 'index.html'))

  // win.webContents.openDevTools()
}

app.whenReady().then(() => createWindow())

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// Created by TPashaxrd
// github.com/TPashaxrd