import { app, BrowserWindow, clipboard, dialog, ipcMain, shell } from 'electron';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { AppSettings, DownloadRequest } from '../src/types/swoop';
import { ensureYtDlp } from './services/binaries';
import { cancelAllDownloads, cancelDownload, inspectMedia, startDownload } from './services/downloader';
import { loadSettings, saveSettings } from './services/settings';

let mainWindow: BrowserWindow | null = null;

const isDev = !app.isPackaged && Boolean(process.env.VITE_DEV_SERVER_URL || !existsSync(join(__dirname, '../dist/index.html')));

function getIconPath(): string {
  const iconFile = process.platform === 'win32' ? 'icon.ico' : 'icon.png';
  const candidate = join(__dirname, '..', 'assets', iconFile);
  return candidate;
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 860,
    height: 640,
    minWidth: 720,
    minHeight: 520,
    frame: false,
    title: 'Swoop',
    backgroundColor: '#12151A',
    icon: existsSync(getIconPath()) ? getIconPath() : undefined,
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    const devUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize();
  });

  ipcMain.handle('window:maximize', () => {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.handle('window:close', () => {
    mainWindow?.close();
  });

  ipcMain.handle('engine:ensure', async () => {
    try {
      await ensureYtDlp((status) => {
        mainWindow?.webContents.send('engine:status', status);
      });
      return { ok: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize yt-dlp';
      mainWindow?.webContents.send('engine:status', { state: 'error', message });
      return { ok: false, error: message };
    }
  });

  ipcMain.handle('media:inspect', async (_event, url: string) => {
    try {
      const data = await inspectMedia(url);
      return { ok: true, data };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to inspect URL',
      };
    }
  });

  ipcMain.handle('download:start', async (_event, req: DownloadRequest) => {
    try {
      void startDownload(req, (progressEvent) => {
        mainWindow?.webContents.send('download:progress', progressEvent);
      });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to start download',
      };
    }
  });

  ipcMain.handle('download:cancel', (_event, id: string) => {
    const ok = cancelDownload(id);
    if (ok) {
      mainWindow?.webContents.send('download:progress', {
        id,
        status: 'cancelled',
        progress: 0,
        speed: null,
        eta: null,
      });
    }
    return { ok };
  });

  ipcMain.handle('dialog:selectFolder', async () => {
    if (!mainWindow) return null;
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'createDirectory'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  ipcMain.handle('shell:openFolder', async (_event, dirPath: string) => {
    if (dirPath && existsSync(dirPath)) {
      await shell.openPath(dirPath);
    }
  });

  ipcMain.handle('shell:showInFolder', (_event, filePath: string) => {
    if (filePath && existsSync(filePath)) {
      shell.showItemInFolder(filePath);
    }
  });

  ipcMain.handle('shell:openFile', async (_event, filePath: string) => {
    if (filePath && existsSync(filePath)) {
      await shell.openPath(filePath);
    }
  });

  ipcMain.handle('settings:get', () => loadSettings());

  ipcMain.handle('settings:update', (_event, patch: Partial<AppSettings>) => saveSettings(patch));

  ipcMain.handle('clipboard:readText', () => clipboard.readText());
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('before-quit', () => {
  cancelAllDownloads();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
