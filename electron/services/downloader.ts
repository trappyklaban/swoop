import { spawn, execFile, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type {
  DownloadProgressEvent,
  DownloadRequest,
  MediaInfo,
  Platform,
} from '../../src/types/swoop';
import { ensureYtDlp, getFfmpegPath } from './binaries';

const activeJobs = new Map<string, ChildProcess>();

function detectPlatform(url: string, extractor?: string): Platform {
  const lowerUrl = url.toLowerCase();
  const lowerExt = (extractor || '').toLowerCase();

  if (lowerUrl.includes('youtube.com/shorts/')) return 'shorts';
  if (lowerExt.includes('youtube') || lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
    return 'youtube';
  }
  if (lowerExt.includes('tiktok') || lowerUrl.includes('tiktok.com')) return 'tiktok';
  if (lowerExt.includes('instagram') || lowerUrl.includes('instagram.com')) return 'instagram';
  if (lowerExt.includes('twitter') || lowerUrl.includes('x.com') || lowerUrl.includes('twitter.com')) {
    return 'x';
  }
  return 'other';
}

function cleanErrorMessage(stderr: string): string {
  const lines = stderr
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('WARNING:'));

  const errorLine = lines.find((l) => l.startsWith('ERROR:')) || lines[lines.length - 1];
  if (!errorLine) return 'Download failed. Check the link and try again.';

  const cleaned = errorLine.replace(/^ERROR:\s*(\[[^\]]+\]\s*[^:]+:\s*)?/i, '').trim();
  return cleaned || errorLine;
}

export async function inspectMedia(url: string): Promise<MediaInfo> {
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error('INVALID_URL');
  }

  const ytDlpPath = await ensureYtDlp();

  return new Promise((resolve, reject) => {
    const args = [
      '--dump-single-json',
      '--no-playlist',
      '--no-warnings',
      '--skip-download',
      '--socket-timeout',
      '20',
      trimmed,
    ];

    const proc = spawn(ytDlpPath, args, {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf-8');
    });

    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf-8');
    });

    proc.on('error', (err) => reject(err));

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(cleanErrorMessage(stderr)));
        return;
      }

      try {
        const json = JSON.parse(stdout) as {
          id?: string;
          title?: string;
          uploader?: string;
          channel?: string;
          creator?: string;
          duration?: number;
          thumbnail?: string;
          extractor_key?: string;
          extractor?: string;
          webpage_url?: string;
          formats?: Array<{ height?: number; vcodec?: string }>;
        };

        const heightsSet = new Set<number>();
        if (Array.isArray(json.formats)) {
          for (const f of json.formats) {
            if (typeof f.height === 'number' && f.height >= 240 && f.vcodec !== 'none') {
              heightsSet.add(f.height);
            }
          }
        }
        const availableHeights = Array.from(heightsSet).sort((a, b) => b - a);

        resolve({
          id: json.id || String(Date.now()),
          url: json.webpage_url || trimmed,
          title: json.title || 'Untitled media',
          uploader: json.uploader || json.channel || json.creator || '',
          duration: typeof json.duration === 'number' ? Math.round(json.duration) : null,
          thumbnail: json.thumbnail || null,
          platform: detectPlatform(trimmed, json.extractor_key || json.extractor),
          availableHeights,
        });
      } catch {
        reject(new Error('Failed to read media metadata.'));
      }
    });
  });
}

export async function startDownload(
  req: DownloadRequest,
  onProgress: (event: DownloadProgressEvent) => void
): Promise<void> {
  const ytDlpPath = await ensureYtDlp();
  const ffmpegPath = getFfmpegPath();

  if (!existsSync(req.outputDir)) {
    mkdirSync(req.outputDir, { recursive: true });
  }

  const outputTemplate = join(req.outputDir, '%(title).110B.%(ext)s');
  const args: string[] = [
    '--no-playlist',
    '--newline',
    '--no-warnings',
    '--windows-filenames',
    '--progress-template',
    'download:SWOOP_PROG|%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s|%(progress.status)s',
    '--print',
    'after_move:SWOOP_FILE|%(filepath)s',
    '-o',
    outputTemplate,
  ];

  if (ffmpegPath) {
    args.push('--ffmpeg-location', ffmpegPath);
  }

  if (req.kind === 'audio') {
    args.push(
      '-f',
      'bestaudio/best',
      '-x',
      '--audio-format',
      req.audioFormat,
      '--audio-quality',
      '0'
    );
  } else {
    const heightMap: Record<string, string | null> = {
      best: null,
      '1080': '1080',
      '720': '720',
      '480': '480',
    };
    const maxHeight = heightMap[req.videoQuality];
    const formatSelector = maxHeight
      ? `bestvideo[height<=${maxHeight}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=${maxHeight}]+bestaudio/best[height<=${maxHeight}]/best`
      : 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best';

    args.push('-f', formatSelector, '--merge-output-format', 'mp4');
  }

  args.push(req.url);

  onProgress({
    id: req.id,
    status: 'downloading',
    progress: 0,
    speed: null,
    eta: null,
  });

  const proc = spawn(ytDlpPath, args, {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  activeJobs.set(req.id, proc);

  let finalFilePath: string | null = null;
  let stderr = '';
  let stdoutBuffer = '';
  let lastPercent = 0;

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('SWOOP_PROG|')) {
      const [, percentRaw, speedRaw, etaRaw, statusRaw] = trimmed.split('|');
      const parsedPercent = Number.parseFloat((percentRaw || '').replace('%', '').trim());
      if (!Number.isNaN(parsedPercent)) {
        lastPercent = Math.min(99, Math.max(0, Math.round(parsedPercent)));
      }

      const cleanVal = (v?: string) => {
        const s = (v || '').trim();
        return !s || s === 'NA' || s === 'Unknown' ? null : s;
      };

      onProgress({
        id: req.id,
        status: statusRaw === 'finished' ? 'processing' : 'downloading',
        progress: lastPercent,
        speed: cleanVal(speedRaw),
        eta: cleanVal(etaRaw),
      });
      return;
    }

    if (trimmed.startsWith('SWOOP_FILE|')) {
      finalFilePath = trimmed.slice('SWOOP_FILE|'.length).trim();
      return;
    }

    if (
      trimmed.startsWith('[Merger]') ||
      trimmed.startsWith('[ExtractAudio]') ||
      trimmed.startsWith('[Fixup')
    ) {
      onProgress({
        id: req.id,
        status: 'processing',
        progress: Math.max(lastPercent, 95),
        speed: null,
        eta: null,
      });
    }
  };

  proc.stdout.on('data', (chunk: Buffer) => {
    stdoutBuffer += chunk.toString('utf-8');
    const lines = stdoutBuffer.split(/\r?\n/);
    stdoutBuffer = lines.pop() ?? '';
    for (const line of lines) {
      handleLine(line);
    }
  });

  proc.stderr.on('data', (chunk: Buffer) => {
    stderr += chunk.toString('utf-8');
  });

  proc.on('error', (err) => {
    activeJobs.delete(req.id);
    onProgress({
      id: req.id,
      status: 'error',
      progress: lastPercent,
      error: err.message,
    });
  });

  proc.on('close', (code, signal) => {
    const wasActive = activeJobs.delete(req.id);
    if (stdoutBuffer.trim()) {
      handleLine(stdoutBuffer);
    }

    // If removed by cancelDownload, status was already reported as cancelled
    if (!wasActive || signal === 'SIGTERM' || signal === 'SIGKILL') {
      return;
    }

    if (code === 0) {
      let fileSize: number | null = null;
      if (finalFilePath && existsSync(finalFilePath)) {
        try {
          fileSize = statSync(finalFilePath).size;
        } catch {
          fileSize = null;
        }
      }

      onProgress({
        id: req.id,
        status: 'completed',
        progress: 100,
        speed: null,
        eta: null,
        filePath: finalFilePath,
        fileSize,
      });
    } else {
      onProgress({
        id: req.id,
        status: 'error',
        progress: lastPercent,
        speed: null,
        eta: null,
        error: cleanErrorMessage(stderr),
      });
    }
  });
}

export function cancelDownload(id: string): boolean {
  const proc = activeJobs.get(id);
  if (!proc) return false;

  activeJobs.delete(id);

  if (process.platform === 'win32' && proc.pid) {
    execFile('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { windowsHide: true }, () => {
      // process tree terminated
    });
  } else {
    proc.kill('SIGTERM');
  }

  return true;
}

export function cancelAllDownloads(): void {
  for (const id of Array.from(activeJobs.keys())) {
    cancelDownload(id);
  }
}
