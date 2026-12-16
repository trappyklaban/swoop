import { app } from 'electron';
import { execFileSync } from 'node:child_process';
import { chmodSync, createWriteStream, existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { get as httpsGet } from 'node:https';
import { join } from 'node:path';
import ffmpegStatic from 'ffmpeg-static';
import type { EngineStatusEvent } from '../../src/types/swoop';

const YT_DLP_URLS: Record<string, string> = {
  win32: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe',
  darwin: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos',
  linux: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp',
};

let cachedYtDlpPath: string | null = null;

export function getFfmpegPath(): string | null {
  if (!ffmpegStatic) return null;
  // When packaged with electron-builder asarUnpack, binary lives in app.asar.unpacked
  const resolved = ffmpegStatic.replace('app.asar', 'app.asar.unpacked');
  return existsSync(resolved) ? resolved : ffmpegStatic;
}

function getManagedYtDlpPath(): string {
  const binDir = join(app.getPath('userData'), 'bin');
  mkdirSync(binDir, { recursive: true });
  const fileName = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
  return join(binDir, fileName);
}

function findSystemYtDlp(): string | null {
  const cmd = process.platform === 'win32' ? 'where' : 'which';
  try {
    const out = execFileSync(cmd, ['yt-dlp'], { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] });
    const firstLine = out.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
    if (firstLine && existsSync(firstLine)) {
      return firstLine;
    }
  } catch {
    // Not in system PATH
  }
  return null;
}

function downloadFileWithRedirects(
  url: string,
  destPath: string,
  onProgress?: (percent: number) => void,
  redirects = 0
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (redirects > 6) {
      reject(new Error('Too many redirects while downloading yt-dlp'));
      return;
    }

    httpsGet(
      url,
      {
        headers: {
          'User-Agent': 'Swoop-Desktop/1.0',
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;

        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          res.resume();
          downloadFileWithRedirects(res.headers.location, destPath, onProgress, redirects + 1)
            .then(resolve)
            .catch(reject);
          return;
        }

        if (status !== 200) {
          res.resume();
          reject(new Error(`HTTP ${status} while downloading yt-dlp`));
          return;
        }

        const total = Number(res.headers['content-length'] || 0);
        let received = 0;
        const tempPath = `${destPath}.tmp`;
        const fileStream = createWriteStream(tempPath);

        res.on('data', (chunk: Buffer) => {
          received += chunk.length;
          if (total > 0 && onProgress) {
            onProgress(Math.min(99, Math.round((received / total) * 100)));
          }
        });

        res.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close(() => {
            try {
              if (existsSync(destPath)) {
                unlinkSync(destPath);
              }
              const { renameSync } = require('node:fs') as typeof import('node:fs');
              renameSync(tempPath, destPath);
              if (process.platform !== 'win32') {
                chmodSync(destPath, 0o755);
              }
              onProgress?.(100);
              resolve();
            } catch (err) {
              reject(err);
            }
          });
        });

        fileStream.on('error', (err) => {
          fileStream.close();
          try {
            if (existsSync(tempPath)) unlinkSync(tempPath);
          } catch {
            // ignore cleanup error
          }
          reject(err);
        });
      }
    ).on('error', reject);
  });
}

export async function ensureYtDlp(onStatus?: (status: EngineStatusEvent) => void): Promise<string> {
  if (cachedYtDlpPath && existsSync(cachedYtDlpPath)) {
    onStatus?.({ state: 'ready' });
    return cachedYtDlpPath;
  }

  onStatus?.({ state: 'checking' });

  const managedPath = getManagedYtDlpPath();
  if (existsSync(managedPath)) {
    cachedYtDlpPath = managedPath;
    onStatus?.({ state: 'ready' });
    return managedPath;
  }

  const systemPath = findSystemYtDlp();
  if (systemPath) {
    cachedYtDlpPath = systemPath;
    onStatus?.({ state: 'ready' });
    return systemPath;
  }

  const downloadUrl = YT_DLP_URLS[process.platform] || YT_DLP_URLS.linux;
  onStatus?.({ state: 'downloading', progress: 0 });

  await downloadFileWithRedirects(downloadUrl, managedPath, (progress) => {
    onStatus?.({ state: 'downloading', progress });
  });

  cachedYtDlpPath = managedPath;
  onStatus?.({ state: 'ready' });
  return managedPath;
}
