import googleG from '../assets/images/google-g.png';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * "Sign in with Google", drawn by Google's branding guidelines
 * (https://developers.google.com/identity/branding-guidelines): the coloured G stays as Google
 * publishes it, on Google's own white or dark button, never on the site's blue.
 */
export function GoogleButton({ onClick, busy }: { onClick: () => void; busy: boolean }) {
  const { t } = useLanguage();
  return (
    <button type="button" onClick={onClick} disabled={busy} className="btn btn-sm btn-google">
      <img src={googleG} alt="" width={18} height={18} />
      {busy ? (
        t.welcome.signingIn
      ) : (
        <>
          <span className="max-[400px]:sr-only">{t.welcome.signInGoogle}</span>
          {/* The header of a small phone has no room for the whole text. */}
          <span className="min-[401px]:hidden" aria-hidden="true">
            {t.welcome.signInShort}
          </span>
        </>
      )}
    </button>
  );
}
