import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppSettings,
  DownloadProgressEvent,
  DownloadRequest,
  EngineStatusEvent,
  SwoopAPI,
} from '../src/types/swoop';

const swoopApi: SwoopAPI = {
  windowMinimize: () => ipcRenderer.invoke('window:minimize'),
  windowMaximize: () => ipcRenderer.invoke('window:maximize'),
  windowClose: () => ipcRenderer.invoke('window:close'),

  ensureEngine: () => ipcRenderer.invoke('engine:ensure'),
  onEngineStatus: (cb: (event: EngineStatusEvent) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: EngineStatusEvent) => cb(data);
    ipcRenderer.on('engine:status', listener);
    return () => ipcRenderer.removeListener('engine:status', listener);
  },

  inspectMedia: (url: string) => ipcRenderer.invoke('media:inspect', url),
  startDownload: (request: DownloadRequest) => ipcRenderer.invoke('download:start', request),
  cancelDownload: (id: string) => ipcRenderer.invoke('download:cancel', id),
  onDownloadProgress: (cb: (event: DownloadProgressEvent) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: DownloadProgressEvent) => cb(data);
    ipcRenderer.on('download:progress', listener);
    return () => ipcRenderer.removeListener('download:progress', listener);
  },

  selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
  openFolder: (dirPath: string) => ipcRenderer.invoke('shell:openFolder', dirPath),
  showInFolder: (filePath: string) => ipcRenderer.invoke('shell:showInFolder', filePath),
  openFile: (filePath: string) => ipcRenderer.invoke('shell:openFile', filePath),

  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (patch: Partial<AppSettings>) => ipcRenderer.invoke('settings:update', patch),

  readClipboard: () => ipcRenderer.invoke('clipboard:readText'),
};

contextBridge.exposeInMainWorld('swoop', swoopApi);
