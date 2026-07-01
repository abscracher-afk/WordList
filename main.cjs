const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    autoHideMenuBar: true,
    icon: path.join(__dirname, "icon.ico") // optional (remove if you don't have icon yet)
  });

  // completely remove menu
  Menu.setApplicationMenu(null);

  win.loadFile(path.join(__dirname, "dist", "index.html"));

  // window title
  win.setTitle("WordList");
}

app.whenReady().then(createWindow);