import type { Language, Platform } from '../types/swoop';

export interface Translations {
  appTagline: string;
  urlPlaceholder: string;
  paste: string;
  inspect: string;
  inspecting: string;
  clear: string;
  engineChecking: string;
  engineDownloading: (progress: number) => string;
  engineError: string;
  engineRetry: string;
  video: string;
  audio: string;
  quality: string;
  qualityBest: string;
  format: string;
  saveTo: string;
  changeFolder: string;
  openFolder: string;
  download: string;
  downloadsHeading: string;
  clearCompleted: string;
  emptyTitle: string;
  emptySubtitle: string;
  emptyPasteAction: string;
  supportedSites: string;
  statusQueued: string;
  statusDownloading: string;
  statusProcessing: string;
  statusCompleted: string;
  statusCancelled: string;
  statusError: string;
  cancel: string;
  retry: string;
  openFile: string;
  showInFolder: string;
  removeItem: string;
  invalidUrl: string;
  clipboardEmpty: string;
  unknownAuthor: string;
  themeToDark: string;
  themeToLight: string;
  switchLanguage: string;
  platforms: Record<Platform, string>;
}

export const translations: Record<Language, Translations> = {
  cs: {
    appTagline: 'Jednoduchý stahovač videa a zvuku',
    urlPlaceholder: 'Vlož odkaz z YouTube, Shorts, TikTok nebo Instagram Reels…',
    paste: 'Vložit',
    inspect: 'Načíst',
    inspecting: 'Načítám…',
    clear: 'Vymazat',
    engineChecking: 'Kontroluji stahovací jádro…',
    engineDownloading: (p) => `Připravuji yt-dlp (${p}%)…`,
    engineError: 'Nepodařilo se připravit yt-dlp. Zkontroluj připojení k internetu.',
    engineRetry: 'Zkusit znovu',
    video: 'Video',
    audio: 'Zvuk',
    quality: 'Kvalita',
    qualityBest: 'Nejlepší',
    format: 'Formát',
    saveTo: 'Uložit do',
    changeFolder: 'Změnit',
    openFolder: 'Otevřít složku',
    download: 'Stáhnout',
    downloadsHeading: 'Stahování',
    clearCompleted: 'Vyčistit hotové',
    emptyTitle: 'Vlož odkaz a stáhni během vteřiny',
    emptySubtitle: 'Podporuje YouTube, Shorts, TikTok, Instagram Reels, X a přes 1 000 dalších webů.',
    emptyPasteAction: 'Vložit odkaz ze schránky',
    supportedSites: 'YouTube · Shorts · TikTok · Instagram Reels · X · 1 000+ webů',
    statusQueued: 'Ve frontě',
    statusDownloading: 'Stahuji',
    statusProcessing: 'Zpracovávám…',
    statusCompleted: 'Hotovo',
    statusCancelled: 'Zrušeno',
    statusError: 'Chyba',
    cancel: 'Zrušit',
    retry: 'Zkusit znovu',
    openFile: 'Otevřít soubor',
    showInFolder: 'Zobrazit ve složce',
    removeItem: 'Odebrat ze seznamu',
    invalidUrl: 'Zadej platný odkaz začínající na http:// nebo https://.',
    clipboardEmpty: 'Schránka neobsahuje odkaz.',
    unknownAuthor: 'Neznámý autor',
    themeToDark: 'Přepnout na tmavý režim',
    themeToLight: 'Přepnout na světlý režim',
    switchLanguage: 'Switch to English',
    platforms: {
      youtube: 'YouTube',
      shorts: 'YouTube Shorts',
      tiktok: 'TikTok',
      instagram: 'Instagram Reels',
      x: 'X / Twitter',
      other: 'Web',
    },
  },
  en: {
    appTagline: 'Simple video & audio downloader',
    urlPlaceholder: 'Paste a link from YouTube, Shorts, TikTok, or Instagram Reels…',
    paste: 'Paste',
    inspect: 'Fetch',
    inspecting: 'Fetching…',
    clear: 'Clear',
    engineChecking: 'Checking download engine…',
    engineDownloading: (p) => `Setting up yt-dlp (${p}%)…`,
    engineError: 'Could not set up yt-dlp. Check your internet connection.',
    engineRetry: 'Retry',
    video: 'Video',
    audio: 'Audio',
    quality: 'Quality',
    qualityBest: 'Best',
    format: 'Format',
    saveTo: 'Save to',
    changeFolder: 'Change',
    openFolder: 'Open folder',
    download: 'Download',
    downloadsHeading: 'Downloads',
    clearCompleted: 'Clear completed',
    emptyTitle: 'Paste a link to download in seconds',
    emptySubtitle: 'Works with YouTube, Shorts, TikTok, Instagram Reels, X, and 1,000+ sites.',
    emptyPasteAction: 'Paste link from clipboard',
    supportedSites: 'YouTube · Shorts · TikTok · Instagram Reels · X · 1,000+ sites',
    statusQueued: 'Queued',
    statusDownloading: 'Downloading',
    statusProcessing: 'Processing…',
    statusCompleted: 'Done',
    statusCancelled: 'Cancelled',
    statusError: 'Failed',
    cancel: 'Cancel',
    retry: 'Retry',
    openFile: 'Open file',
    showInFolder: 'Show in folder',
    removeItem: 'Remove from list',
    invalidUrl: 'Enter a valid link starting with http:// or https://.',
    clipboardEmpty: 'Clipboard does not contain a link.',
    unknownAuthor: 'Unknown creator',
    themeToDark: 'Switch to dark mode',
    themeToLight: 'Switch to light mode',
    switchLanguage: 'Přepnout do češtiny',
    platforms: {
      youtube: 'YouTube',
      shorts: 'YouTube Shorts',
      tiktok: 'TikTok',
      instagram: 'Instagram Reels',
      x: 'X / Twitter',
      other: 'Web',
    },
  },
};
