export type Language = 'cs' | 'en';
export type Theme = 'light' | 'dark';
export type MediaKind = 'video' | 'audio';
export type VideoQuality = 'best' | '1080' | '720' | '480';
export type AudioFormat = 'mp3' | 'm4a';
export type Platform = 'youtube' | 'shorts' | 'tiktok' | 'instagram' | 'x' | 'other';

export interface MediaInfo {
  id: string;
  url: string;
  title: string;
  uploader: string;
  duration: number | null;
  thumbnail: string | null;
  platform: Platform;
  availableHeights: number[];
}

export interface DownloadRequest {
  id: string;
  url: string;
  title: string;
  thumbnail: string | null;
  platform: Platform;
  kind: MediaKind;
  videoQuality: VideoQuality;
  audioFormat: AudioFormat;
  outputDir: string;
}

export type DownloadStatus =
  | 'queued'
  | 'downloading'
  | 'processing'
  | 'completed'
  | 'cancelled'
  | 'error';

export interface DownloadItem {
  id: string;
  url: string;
  title: string;
  thumbnail: string | null;
  platform: Platform;
  kind: MediaKind;
  formatLabel: string;
  status: DownloadStatus;
  progress: number;
  speed: string | null;
  eta: string | null;
  filePath: string | null;
  fileSize: number | null;
  error: string | null;
  createdAt: number;
  videoQuality: VideoQuality;
  audioFormat: AudioFormat;
  outputDir: string;
}

export interface DownloadProgressEvent {
  id: string;
  status: DownloadStatus;
  progress: number;
  speed?: string | null;
  eta?: string | null;
  filePath?: string | null;
  fileSize?: number | null;
  error?: string | null;
}

export interface EngineStatusEvent {
  state: 'checking' | 'downloading' | 'ready' | 'error';
  progress?: number;
  message?: string;
}

export interface AppSettings {
  language: Language;
  theme: Theme;
  downloadDir: string;
  history: DownloadItem[];
}

export interface SwoopAPI {
  windowMinimize: () => Promise<void>;
  windowMaximize: () => Promise<void>;
  windowClose: () => Promise<void>;
  ensureEngine: () => Promise<{ ok: boolean; error?: string }>;
  onEngineStatus: (cb: (event: EngineStatusEvent) => void) => () => void;
  inspectMedia: (url: string) => Promise<{ ok: boolean; data?: MediaInfo; error?: string }>;
  startDownload: (request: DownloadRequest) => Promise<{ ok: boolean; error?: string }>;
  cancelDownload: (id: string) => Promise<{ ok: boolean }>;
  onDownloadProgress: (cb: (event: DownloadProgressEvent) => void) => () => void;
  selectFolder: () => Promise<string | null>;
  openFolder: (dirPath: string) => Promise<void>;
  showInFolder: (filePath: string) => Promise<void>;
  openFile: (filePath: string) => Promise<void>;
  getSettings: () => Promise<AppSettings>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<AppSettings>;
  readClipboard: () => Promise<string>;
}

declare global {
  interface Window {
    swoop: SwoopAPI;
  }
}
