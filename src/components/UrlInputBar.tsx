import { ArrowRight, ClipboardPaste, Link2, Loader2, X } from 'lucide-react';
import type { FormEvent } from 'react';
import type { Translations } from '../i18n/translations';

interface UrlInputBarProps {
  url: string;
  isInspecting: boolean;
  disabled: boolean;
  error: string | null;
  t: Translations;
  onChange: (value: string) => void;
  onPasteClick: () => void;
  onSubmit: () => void;
  onClear: () => void;
}

export function UrlInputBar({
  url,
  isInspecting,
  disabled,
  error,
  t,
  onChange,
  onPasteClick,
  onSubmit,
  onClear,
}: UrlInputBarProps) {
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!disabled && !isInspecting && url.trim()) {
      onSubmit();
    }
  };

  return (
    <section>
      <form
        onSubmit={handleFormSubmit}
        className="flex items-center gap-2 rounded-xl border border-[#DCE1E8] bg-surface-light p-1.5 shadow-sm transition-colors focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15 dark:border-[#28303D] dark:bg-surface-dark dark:focus-within:border-[#3B82F6] dark:focus-within:ring-[#3B82F6]/20"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-2.5">
          <Link2 className="h-4 w-4 shrink-0 text-[#8E99A8]" />
          <input
            type="text"
            value={url}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t.urlPlaceholder}
            disabled={disabled}
            spellCheck={false}
            autoComplete="off"
            className="w-full bg-transparent py-2 text-sm text-[#14181F] placeholder:text-[#8E99A8] focus:outline-none disabled:opacity-50 dark:text-[#F1F5F9] dark:placeholder:text-[#6B7687]"
          />
          {url.length > 0 && !isInspecting && (
            <button
              type="button"
              onClick={onClear}
              aria-label={t.clear}
              className="rounded-md p-1 text-[#8E99A8] transition-colors hover:bg-black/5 hover:text-[#14181F] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onPasteClick}
          disabled={disabled || isInspecting}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-canvas-light px-3 text-xs font-medium text-[#334155] transition-colors hover:bg-[#EDF0F5] disabled:opacity-50 dark:border-[#2B3442] dark:bg-canvas-dark dark:text-[#CBD5E1] dark:hover:bg-[#232A36]"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          <span>{t.paste}</span>
        </button>

        <button
          type="submit"
          disabled={disabled || isInspecting || !url.trim()}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45 dark:bg-accent-dark dark:hover:bg-accent-darkHover"
        >
          {isInspecting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{t.inspecting}</span>
            </>
          ) : (
            <>
              <span>{t.inspect}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </form>

      {error && (
        <p className="mt-2 px-1 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
