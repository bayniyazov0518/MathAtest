import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { isTelegramBrowser } from '../utils/inAppBrowser';

/** Inside Telegram's own browser Google may refuse to sign in: says how to open the site outside. */
export function InAppBrowserNotice() {
  const { t } = useLanguage();
  const [inApp, setInApp] = useState(isTelegramBrowser);
  const [copied, setCopied] = useState(false);
  const address = window.location.origin + window.location.pathname;

  // Telegram may add its objects a moment after the page has loaded.
  useEffect(() => {
    const timer = setTimeout(() => setInApp(isTelegramBrowser()), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!inApp) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      // The address is written next to the button and can be copied by hand.
    }
  };

  return (
    <div
      role="note"
      className="mb-4 px-4 py-3 flex items-start gap-3 rounded-xl border border-accent bg-accent-soft"
    >
      <ExternalLink className="w-4 h-4 mt-1 shrink-0 text-accent-ink" aria-hidden="true" />
      <div className="min-w-0 text-sm text-heading leading-relaxed">
        <p>
          <span className="font-semibold">{t.inApp.title}</span> {t.inApp.detail}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
          <button type="button" onClick={copy} className="btn btn-sm btn-outline">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? t.inApp.copied : t.inApp.copyBtn}
          </button>
          <span className="select-all break-all text-secondary">{address}</span>
        </div>
      </div>
    </div>
  );
}
