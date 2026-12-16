import { Loader2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadList } from './components/DownloadList';
import { MediaPreviewCard } from './components/MediaPreviewCard';
import { TitleBar } from './components/TitleBar';
import { UrlInputBar } from './components/UrlInputBar';
import { translations } from './i18n/translations';
import type {
  AudioFormat,
  DownloadItem,
  EngineStatusEvent,
  Language,
  MediaInfo,
  MediaKind,
  Theme,
  VideoQuality,
} from './types/swoop';

export function App() {
  const [language, setLanguage] = useState<Language>('cs');
  const [theme, setTheme] = useState<Theme>('light');
  const [downloadDir, setDownloadDir] = useState<string>('');
  const [engineStatus, setEngineStatus] = useState<EngineStatusEvent>({ state: 'checking' });

  const [url, setUrl] = useState('');
  const [isInspecting, setIsInspecting] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [media, setMedia] = useState<MediaInfo | null>(null);

  const [kind, setKind] = useState<MediaKind>('video');
  const [videoQuality, setVideoQuality] = useState<VideoQuality>('best');
  const [audioFormat, setAudioFormat] = useState<AudioFormat>('mp3');

  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const historyLoadedRef = useRef(false);

  const t = translations[language];

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Load persisted settings and initialize yt-dlp engine
  useEffect(() => {
    if (!window.swoop) return;

    void window.swoop.getSettings().then((settings) => {
      setLanguage(settings.language);
      setTheme(settings.theme);
      setDownloadDir(settings.downloadDir);
      setDownloads(settings.history || []);
      historyLoadedRef.current = true;
    });

    const offEngine = window.swoop.onEngineStatus((status) => {
      setEngineStatus(status);
    });

    const offProgress = window.swoop.onDownloadProgress((event) => {
      setDownloads((prev) =>
        prev.map((item) => {
          if (item.id !== event.id) return item;
          return {
            ...item,
            status: event.status,
            progress: event.progress,
            speed: event.speed !== undefined ? event.speed : item.speed,
            eta: event.eta !== undefined ? event.eta : item.eta,
            filePath: event.filePath !== undefined ? event.filePath : item.filePath,
            fileSize: event.fileSize !== undefined ? event.fileSize : item.fileSize,
            error: event.error !== undefined ? event.error : item.error,
          };
        })
      );
    });

    void window.swoop.ensureEngine();

    return () => {
      offEngine();
      offProgress();
    };
  }, []);

  // Persist completed/failed download history
  useEffect(() => {
    if (!window.swoop || !historyLoadedRef.current) return;
    const persistable = downloads.filter(
      (d) => d.status === 'completed' || d.status === 'error' || d.status === 'cancelled'
    );
    const timer = setTimeout(() => {
      void window.swoop.updateSettings({ history: persistable });
    }, 400);
    return () => clearTimeout(timer);
  }, [downloads]);

  const handleToggleLanguage = () => {
    const next: Language = language === 'cs' ? 'en' : 'cs';
    setLanguage(next);
    void window.swoop?.updateSettings({ language: next });
  };

  const handleToggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    void window.swoop?.updateSettings({ theme: next });
  };

  const handleInspect = useCallback(
    async (targetUrl?: string) => {
      const value = (targetUrl ?? url).trim();
      if (!value) return;

      if (!/^https?:\/\//i.test(value)) {
        setInspectError(t.invalidUrl);
        return;
      }

      setInspectError(null);
      setIsInspecting(true);

      try {
        const res = await window.swoop.inspectMedia(value);
        if (res.ok && res.data) {
          setMedia(res.data);
          setInspectError(null);
        } else {
          setMedia(null);
          setInspectError(res.error === 'INVALID_URL' ? t.invalidUrl : res.error || t.statusError);
        }
      } catch (err) {
        setMedia(null);
        setInspectError(err instanceof Error ? err.message : t.statusError);
      } finally {
        setIsInspecting(false);
      }
    },
    [url, t]
  );

  const handlePaste = useCallback(async () => {
    if (!window.swoop) return;
    const clip = (await window.swoop.readClipboard()).trim();
    if (!clip) {
      setInspectError(t.clipboardEmpty);
      return;
    }
    setUrl(clip);
    setInspectError(null);
    if (/^https?:\/\//i.test(clip)) {
      void handleInspect(clip);
    }
  }, [handleInspect, t]);

  const handleChangeFolder = async () => {
    if (!window.swoop) return;
    const selected = await window.swoop.selectFolder();
    if (selected) {
      setDownloadDir(selected);
      void window.swoop.updateSettings({ downloadDir: selected });
    }
  };

  const enqueueDownload = async (params: {
    url: string;
    title: string;
    thumbnail: string | null;
    platform: DownloadItem['platform'];
    kind: MediaKind;
    videoQuality: VideoQuality;
    audioFormat: AudioFormat;
    outputDir: string;
  }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const formatLabel =
      params.kind === 'audio'
        ? params.audioFormat.toUpperCase()
        : params.videoQuality === 'best'
          ? 'MP4'
          : `MP4 ${params.videoQuality}p`;

    const newItem: DownloadItem = {
      id,
      url: params.url,
      title: params.title,
      thumbnail: params.thumbnail,
      platform: params.platform,
      kind: params.kind,
      formatLabel,
      status: 'queued',
      progress: 0,
      speed: null,
      eta: null,
      filePath: null,
      fileSize: null,
      error: null,
      createdAt: Date.now(),
      videoQuality: params.videoQuality,
      audioFormat: params.audioFormat,
      outputDir: params.outputDir,
    };

    setDownloads((prev) => [newItem, ...prev]);

    await window.swoop.startDownload({
      id,
      url: params.url,
      title: params.title,
      thumbnail: params.thumbnail,
      platform: params.platform,
      kind: params.kind,
      videoQuality: params.videoQuality,
      audioFormat: params.audioFormat,
      outputDir: params.outputDir,
    });
  };

  const handleStartDownload = async () => {
    if (!media || !downloadDir) return;
    await enqueueDownload({
      url: media.url,
      title: media.title,
      thumbnail: media.thumbnail,
      platform: media.platform,
      kind,
      videoQuality,
      audioFormat,
      outputDir: downloadDir,
    });
  };

  const handleRetry = async (item: DownloadItem) => {
    setDownloads((prev) => prev.filter((d) => d.id !== item.id));
    await enqueueDownload({
      url: item.url,
      title: item.title,
      thumbnail: item.thumbnail,
      platform: item.platform,
      kind: item.kind,
      videoQuality: item.videoQuality,
      audioFormat: item.audioFormat,
      outputDir: item.outputDir || downloadDir,
    });
  };

  const handleCancel = (id: string) => {
    void window.swoop?.cancelDownload(id);
  };

  const handleRemove = (id: string) => {
    setDownloads((prev) => prev.filter((d) => d.id !== id));
  };

  const handleClearCompleted = () => {
    setDownloads((prev) =>
      prev.filter((d) => d.status === 'queued' || d.status === 'downloading' || d.status === 'processing')
    );
  };

  const engineBusy = engineStatus.state === 'checking' || engineStatus.state === 'downloading';

  return (
    <div className="flex h-full flex-col bg-canvas-light text-[#14181F] dark:bg-canvas-dark dark:text-[#F1F5F9]">
      <TitleBar
        language={language}
        theme={theme}
        t={t}
        onToggleLanguage={handleToggleLanguage}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-4 overflow-hidden px-5 py-5">
        {/* Subtle first-run yt-dlp engine bootstrap banner */}
        {engineStatus.state !== 'ready' && (
          <div className="flex items-center justify-between rounded-xl border border-[#DCE1E8] bg-surface-light px-3.5 py-2.5 text-xs dark:border-[#28303D] dark:bg-surface-dark">
            <div className="flex items-center gap-2 text-[#475569] dark:text-[#CBD5E1]">
              {engineBusy && <Loader2 className="h-3.5 w-3.5 animate-spin text-accent dark:text-accent-dark" />}
              <span>
                {engineStatus.state === 'checking' && t.engineChecking}
                {engineStatus.state === 'downloading' && t.engineDownloading(engineStatus.progress ?? 0)}
                {engineStatus.state === 'error' && (engineStatus.message || t.engineError)}
              </span>
            </div>
            {engineStatus.state === 'error' && (
              <button
                type="button"
                onClick={() => void window.swoop?.ensureEngine()}
                className="inline-flex items-center gap-1 font-semibold text-accent hover:underline dark:text-[#60A5FA]"
              >
                <RefreshCw className="h-3 w-3" />
                <span>{t.engineRetry}</span>
              </button>
            )}
          </div>
        )}

        <UrlInputBar
          url={url}
          isInspecting={isInspecting}
          disabled={engineBusy}
          error={inspectError}
          t={t}
          onChange={(val) => {
            setUrl(val);
            if (inspectError) setInspectError(null);
          }}
          onPasteClick={() => void handlePaste()}
          onSubmit={() => void handleInspect()}
          onClear={() => {
            setUrl('');
            setMedia(null);
            setInspectError(null);
          }}
        />

        {media && (
          <MediaPreviewCard
            media={media}
            kind={kind}
            videoQuality={videoQuality}
            audioFormat={audioFormat}
            downloadDir={downloadDir}
            t={t}
            onKindChange={setKind}
            onVideoQualityChange={setVideoQuality}
            onAudioFormatChange={setAudioFormat}
            onChangeFolder={() => void handleChangeFolder()}
            onDownload={() => void handleStartDownload()}
          />
        )}

        <DownloadList
          items={downloads}
          t={t}
          onCancel={handleCancel}
          onRetry={(item) => void handleRetry(item)}
          onRemove={handleRemove}
          onClearCompleted={handleClearCompleted}
          onOpenFile={(filePath) => void window.swoop?.openFile(filePath)}
          onShowInFolder={(filePath) => void window.swoop?.showInFolder(filePath)}
          onPasteEmpty={() => void handlePaste()}
        />
      </main>
    </div>
  );
}

export default App;
