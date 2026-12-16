import { app } from 'electron';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AppSettings, Language } from '../../src/types/swoop';

function detectDefaultLanguage(): Language {
  const locale = (app.getLocale() || 'en').toLowerCase();
  if (locale.startsWith('cs') || locale.startsWith('sk')) {
    return 'cs';
  }
  return 'en';
}

function getDefaultDownloadDir(): string {
  const dir = join(app.getPath('downloads'), 'Swoop');
  if (!existsSync(dir)) {
    try {
      mkdirSync(dir, { recursive: true });
    } catch {
      return app.getPath('downloads');
    }
  }
  return dir;
}

function getSettingsPath(): string {
  return join(app.getPath('userData'), 'settings.json');
}

export function loadSettings(): AppSettings {
  const defaults: AppSettings = {
    language: detectDefaultLanguage(),
    theme: 'light',
    downloadDir: getDefaultDownloadDir(),
    history: [],
  };

  const filePath = getSettingsPath();
  if (!existsSync(filePath)) {
    return defaults;
  }

  try {
    const raw = JSON.parse(readFileSync(filePath, 'utf-8')) as Partial<AppSettings>;
    return {
      language: raw.language === 'cs' || raw.language === 'en' ? raw.language : defaults.language,
      theme: raw.theme === 'dark' || raw.theme === 'light' ? raw.theme : defaults.theme,
      downloadDir: typeof raw.downloadDir === 'string' && raw.downloadDir.length > 0 ? raw.downloadDir : defaults.downloadDir,
      history: Array.isArray(raw.history) ? raw.history.slice(0, 40) : [],
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(patch: Partial<AppSettings>): AppSettings {
  const current = loadSettings();
  const next: AppSettings = {
    ...current,
    ...patch,
    history: Array.isArray(patch.history) ? patch.history.slice(0, 40) : current.history,
  };

  const filePath = getSettingsPath();
  mkdirSync(app.getPath('userData'), { recursive: true });
  writeFileSync(filePath, JSON.stringify(next, null, 2), 'utf-8');
  return next;
}
