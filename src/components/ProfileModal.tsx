import { useState } from 'react';
import { X } from 'lucide-react';
import type { TeacherProfile } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { TelegramReminders } from './TelegramReminders';

interface ProfileModalProps {
  profile: TeacherProfile;
  onClose: () => void;
  onSave: (displayName: string, school: string) => Promise<void>;
}

export function ProfileModal({ profile, onClose, onSave }: ProfileModalProps) {
  const { t } = useLanguage();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [school, setSchool] = useState(profile.school);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (displayName.trim().length < 2) {
      setError(t.profileModal.nameError);
      return;
    }
    setSaving(true);
    try {
      await onSave(displayName.trim(), school.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.profileModal.saveError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-surface border border-line rounded-xl shadow-sm max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-heading">{t.profileModal.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.profileModal.closeAria}
            className="p-1.5 text-muted hover:text-secondary rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-secondary mb-5">{t.profileModal.desc}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-secondary mb-1.5">
              {t.profileModal.nameLabel}
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t.profileModal.namePlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-line-strong rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary mb-1.5">
              {t.profileModal.schoolLabel}
            </label>
            <input
              type="text"
              maxLength={120}
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder={t.profileModal.schoolPlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-line-strong rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-soft focus:border-accent"
            />
          </div>

          {error && (
            <p className="text-xs text-bad bg-bad-soft border border-bad-line rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-secondary hover:bg-subtle rounded-lg transition-colors whitespace-nowrap"
            >
              {t.profileModal.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-accent hover:bg-accent-hover disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {saving ? t.profileModal.savingBtn : t.profileModal.saveBtn}
            </button>
          </div>
        </form>
        <TelegramReminders />
      </div>
    </div>
  );
}
