import { useState } from 'react';
import { X } from 'lucide-react';
import type { TeacherProfile } from '../types';

interface ProfileModalProps {
  profile: TeacherProfile;
  onClose: () => void;
  onSave: (displayName: string, school: string) => Promise<void>;
}

export function ProfileModal({ profile, onClose, onSave }: ProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [school, setSchool] = useState(profile.school);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (displayName.trim().length < 2) {
      setError('Atı-familiya keminde 2 háripli bolıwı kerek.');
      return;
    }
    setSaving(true);
    try {
      await onSave(displayName.trim(), school.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saqlawda qátelik júz berdi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Profil maǵlıwmatları</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Jabıw"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-5">
          Reyting hám pikir almasıw bóliminde kórinip turıwı ushın tolıq atı-familiyańız hám mektebińizdi kórsetiń.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Atı-familiya
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Mısalı: Baxıtjan Tólebaev"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Mektep yamasa rayon atı
            </label>
            <input
              type="text"
              maxLength={120}
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="Mısalı: Nókis qalası 12-mektep"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81]"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Biykar etiw
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F4C81] hover:bg-[#0B3B66] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              {saving ? 'Saqlanbaqta...' : 'Saqlaw'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
