import { useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/** Files in public/: one copy serves every address of the site. */
const file = (name: string) => `${import.meta.env.BASE_URL}${name}`;

/**
 * iPhones play a video only from a server that sends it in parts (HTTP 206). GitHub Pages does,
 * Cloudflare Pages does not (checked 2027-01-02), so the copy on GitHub comes first and the
 * site's own copy is the spare one.
 */
const VIDEO_SOURCES = ['https://bayniyazov0518.github.io/MathAtest/treyler.mp4', file('treyler.mp4')];

/** Opens the one-minute video about the platform. The video is loaded only after the click. */
export function TrailerButton() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-outline">
        <Play className="w-4 h-4" aria-hidden="true" />
        {t.trailer.openBtn}
      </button>
      {open && <TrailerDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function TrailerDialog({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // A native modal dialog keeps the focus inside, closes on Esc and gives the focus back.
    const shown = dialog.current;
    shown?.showModal();
    return () => shown?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={t.trailer.title}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
      className="m-auto w-[min(94vw,60rem,calc((100dvh-7rem)*16/9))] max-w-none p-0 overflow-hidden rounded-xl bg-surface border border-line backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between gap-3 pl-4 pr-2 py-1.5">
        <h2 className="text-sm font-extrabold text-heading">{t.trailer.title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.trailer.closeAria}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-muted hover:text-secondary"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      <video
        poster={file('treyler.jpg')}
        controls
        autoPlay
        playsInline
        className="block w-full aspect-video bg-black"
      >
        {VIDEO_SOURCES.map((src, i) => (
          <source
            key={src}
            src={src}
            type="video/mp4"
            onError={i === VIDEO_SOURCES.length - 1 ? () => setFailed(true) : undefined}
          />
        ))}
      </video>
      {failed && (
        <p role="alert" className="px-4 py-3 text-sm text-bad">
          {t.trailer.loadError}
        </p>
      )}
    </dialog>
  );
}
