import { Download, Film, FolderOpen, Music } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { AudioFormat, MediaInfo, MediaKind, VideoQuality } from '../types/swoop';
import { formatDuration, platformDotColor, shortenPath } from '../utils/format';

interface MediaPreviewCardProps {
  media: MediaInfo;
  kind: MediaKind;
  videoQuality: VideoQuality;
  audioFormat: AudioFormat;
  downloadDir: string;
  t: Translations;
  onKindChange: (kind: MediaKind) => void;
  onVideoQualityChange: (q: VideoQuality) => void;
  onAudioFormatChange: (fmt: AudioFormat) => void;
  onChangeFolder: () => void;
  onDownload: () => void;
}

const VIDEO_QUALITIES: VideoQuality[] = ['best', '1080', '720', '480'];
const AUDIO_FORMATS: AudioFormat[] = ['mp3', 'm4a'];

export function MediaPreviewCard({
  media,
  kind,
  videoQuality,
  audioFormat,
  downloadDir,
  t,
  onKindChange,
  onVideoQualityChange,
  onAudioFormatChange,
  onChangeFolder,
  onDownload,
}: MediaPreviewCardProps) {
  const durationLabel = formatDuration(media.duration);

  return (
    <section className="rounded-xl border border-[#E4E7EC] bg-surface-light p-4 shadow-sm dark:border-[#28303D] dark:bg-surface-dark">
      <div className="flex gap-4">
        {/* Thumbnail */}
        <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-lg bg-[#E9EDF2] dark:bg-[#232A36]">
          {media.thumbnail ? (
            <img
              src={media.thumbnail}
              alt={media.title}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#8E99A8]">
              <Film className="h-6 w-6" />
            </div>
          )}
          {durationLabel && (
            <span className="tabular-nums absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-white">
              {durationLabel}
            </span>
          )}
        </div>

        {/* Info + controls */}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas-light px-2 py-0.5 text-[11px] font-medium text-[#475569] dark:bg-canvas-dark dark:text-[#94A3B8]">
                <span className={`h-1.5 w-1.5 rounded-full ${platformDotColor(media.platform)}`} />
                {t.platforms[media.platform]}
              </span>
              {media.uploader && (
                <span className="truncate text-xs text-[#606A78] dark:text-[#8E99A8]">
                  {media.uploader}
                </span>
              )}
            </div>

            <h2 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-[#14181F] dark:text-[#F1F5F9]">
              {media.title}
            </h2>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {/* Video / Audio segmented switch */}
            <div className="inline-flex rounded-lg border border-[#E4E7EC] bg-canvas-light p-0.5 dark:border-[#2B3442] dark:bg-canvas-dark">
              <button
                type="button"
                onClick={() => onKindChange('video')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  kind === 'video'
                    ? 'bg-surface-light text-[#14181F] shadow-sm dark:bg-[#263040] dark:text-white'
                    : 'text-[#606A78] hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:text-white'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                <span>{t.video}</span>
              </button>
              <button
                type="button"
                onClick={() => onKindChange('audio')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  kind === 'audio'
                    ? 'bg-surface-light text-[#14181F] shadow-sm dark:bg-[#263040] dark:text-white'
                    : 'text-[#606A78] hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:text-white'
                }`}
              >
                <Music className="h-3.5 w-3.5" />
                <span>{t.audio}</span>
              </button>
            </div>

            {/* Quality or Audio format pills */}
            <div className="inline-flex items-center gap-1">
              {kind === 'video'
                ? VIDEO_QUALITIES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onVideoQualityChange(q)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        videoQuality === q
                          ? 'bg-accent/10 text-accent dark:bg-accent-dark/20 dark:text-[#60A5FA]'
                          : 'text-[#606A78] hover:bg-black/5 hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:bg-white/5 dark:hover:text-white'
                      }`}
                    >
                      {q === 'best' ? t.qualityBest : `${q}p`}
                    </button>
                  ))
                : AUDIO_FORMATS.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onAudioFormatChange(fmt)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium uppercase transition-colors ${
                        audioFormat === fmt
                          ? 'bg-accent/10 text-accent dark:bg-accent-dark/20 dark:text-[#60A5FA]'
                          : 'text-[#606A78] hover:bg-black/5 hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:bg-white/5 dark:hover:text-white'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer row: destination folder + primary Download CTA */}
      <div className="mt-4 flex items-center justify-between border-t border-[#EDF0F4] pt-3 dark:border-[#242B37]">
        <button
          type="button"
          onClick={onChangeFolder}
          title={downloadDir}
          className="inline-flex max-w-[60%] items-center gap-1.5 rounded-md px-2 py-1 text-xs text-[#606A78] transition-colors hover:bg-black/5 hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:bg-white/5 dark:hover:text-white"
        >
          <FolderOpen className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {t.saveTo}: <strong className="font-medium text-[#334155] dark:text-[#CBD5E1]">{shortenPath(downloadDir)}</strong>
          </span>
          <span className="ml-1 shrink-0 text-accent dark:text-[#60A5FA]">{t.changeFolder}</span>
        </button>

        <button
          type="button"
          onClick={onDownload}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover dark:bg-accent-dark dark:hover:bg-accent-darkHover"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t.download}</span>
        </button>
      </div>
    </section>
  );
}
