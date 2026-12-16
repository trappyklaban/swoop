import {
  CheckCircle2,
  ClipboardPaste,
  ExternalLink,
  Film,
  FolderOpen,
  Music,
  RotateCcw,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { DownloadItem } from '../types/swoop';
import { formatFileSize } from '../utils/format';

interface DownloadListProps {
  items: DownloadItem[];
  t: Translations;
  onCancel: (id: string) => void;
  onRetry: (item: DownloadItem) => void;
  onRemove: (id: string) => void;
  onClearCompleted: () => void;
  onOpenFile: (filePath: string) => void;
  onShowInFolder: (filePath: string) => void;
  onPasteEmpty: () => void;
}

export function DownloadList({
  items,
  t,
  onCancel,
  onRetry,
  onRemove,
  onClearCompleted,
  onOpenFile,
  onShowInFolder,
  onPasteEmpty,
}: DownloadListProps) {
  const hasClearable = items.some(
    (item) => item.status === 'completed' || item.status === 'cancelled' || item.status === 'error'
  );

  if (items.length === 0) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE1E8] bg-surface-light/60 px-6 py-12 text-center dark:border-[#28303D] dark:bg-surface-dark/40">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent dark:bg-accent-dark/15 dark:text-[#60A5FA]">
          <img src="./icon.svg" alt="" className="h-7 w-7 rounded-md" draggable={false} />
        </div>
        <h3 className="text-sm font-semibold text-[#14181F] dark:text-[#F1F5F9]">
          {t.emptyTitle}
        </h3>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-[#606A78] dark:text-[#8E99A8]">
          {t.emptySubtitle}
        </p>
        <button
          type="button"
          onClick={onPasteEmpty}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1E8] bg-surface-light px-3.5 py-2 text-xs font-medium text-[#334155] transition-colors hover:border-[#CBD5E1] hover:bg-canvas-light dark:border-[#2B3442] dark:bg-surface-dark dark:text-[#CBD5E1] dark:hover:bg-[#232A36]"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          <span>{t.emptyPasteAction}</span>
        </button>
      </section>
    );
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2.5 flex items-center justify-between px-0.5">
        <h3 className="text-xs font-semibold text-[#606A78] dark:text-[#8E99A8]">
          {t.downloadsHeading} ({items.length})
        </h3>
        {hasClearable && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="text-xs font-medium text-[#606A78] transition-colors hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:text-white"
          >
            {t.clearCompleted}
          </button>
        )}
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {items.map((item) => {
          const isActive =
            item.status === 'queued' || item.status === 'downloading' || item.status === 'processing';
          const sizeStr = formatFileSize(item.fileSize);

          return (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-xl border border-[#E4E7EC] bg-surface-light p-3 dark:border-[#28303D] dark:bg-surface-dark"
            >
              {/* Mini thumbnail */}
              <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md bg-[#E9EDF2] dark:bg-[#232A36]">
                {item.thumbnail ? (
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#8E99A8]">
                    {item.kind === 'audio' ? (
                      <Music className="h-4 w-4" />
                    ) : (
                      <Film className="h-4 w-4" />
                    )}
                  </div>
                )}
              </div>

              {/* Title + progress/status */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-xs font-semibold text-[#14181F] dark:text-[#F1F5F9]">
                    {item.title}
                  </p>
                  <span className="shrink-0 rounded bg-canvas-light px-1.5 py-0.5 text-[10px] font-semibold text-[#475569] dark:bg-canvas-dark dark:text-[#94A3B8]">
                    {item.formatLabel}
                  </span>
                </div>

                {isActive && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9EDF2] dark:bg-[#232A36]">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-200 dark:bg-accent-dark"
                        style={{ width: `${Math.max(4, item.progress)}%` }}
                      />
                    </div>
                    <div className="tabular-nums mt-1 flex items-center justify-between text-[11px] text-[#606A78] dark:text-[#8E99A8]">
                      <span>
                        {item.status === 'processing'
                          ? t.statusProcessing
                          : `${item.progress}%${item.speed ? `  ${item.speed}` : ''}`}
                      </span>
                      {item.eta && <span>ETA {item.eta}</span>}
                    </div>
                  </div>
                )}

                {item.status === 'completed' && (
                  <div className="tabular-nums mt-1 flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.statusCompleted}</span>
                    {sizeStr && (
                      <span className="text-[#606A78] dark:text-[#8E99A8]">({sizeStr})</span>
                    )}
                  </div>
                )}

                {item.status === 'cancelled' && (
                  <p className="mt-1 text-[11px] text-[#606A78] dark:text-[#8E99A8]">
                    {t.statusCancelled}
                  </p>
                )}

                {item.status === 'error' && (
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.error || t.statusError}</span>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex shrink-0 items-center gap-1">
                {isActive && (
                  <button
                    type="button"
                    onClick={() => onCancel(item.id)}
                    title={t.cancel}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#606A78] transition-colors hover:bg-red-500/10 hover:text-red-600 dark:text-[#8E99A8] dark:hover:text-red-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}

                {item.status === 'completed' && item.filePath && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenFile(item.filePath!)}
                      title={t.openFile}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#606A78] transition-colors hover:bg-black/5 hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onShowInFolder(item.filePath!)}
                      title={t.showInFolder}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#606A78] transition-colors hover:bg-black/5 hover:text-[#14181F] dark:text-[#8E99A8] dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                {(item.status === 'error' || item.status === 'cancelled') && (
                  <button
                    type="button"
                    onClick={() => onRetry(item)}
                    title={t.retry}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#606A78] transition-colors hover:bg-accent/10 hover:text-accent dark:text-[#8E99A8] dark:hover:text-[#60A5FA]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}

                {!isActive && (
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    title={t.removeItem}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8E99A8] transition-colors hover:bg-black/5 hover:text-[#14181F] dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
