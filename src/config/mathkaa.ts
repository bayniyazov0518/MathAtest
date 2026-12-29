import type { AppLanguage } from '../i18n/types';

/**
 * MathKAA Ecosystem Integration & Module Configuration
 *
 * KAAAtest currently operates in `standalone` mode and exposes a clean
 * integration contract (`KAAAtestModuleProps`) so it can be mounted directly
 * inside the main MathKAA platform as a sub-module (`/atestaciya`) later.
 */

export type KAAAtestMountMode = 'standalone' | 'embedded';

export interface MathKAAModuleManifest {
  id: 'kaaatest';
  name: 'KAAAtest';
  fullTitle: string;
  parentPlatform: 'MathKAA';
  mountPath: '/atestaciya';
  defaultMode: KAAAtestMountMode;
  unlimitedParticipants: true;
  languages: AppLanguage[];
  themeVars: {
    primary: string;
    primaryHover: string;
    accentGold: string;
    canvas: string;
    surface: string;
    border: string;
  };
}

export const MATHKAA_MODULE_MANIFEST: MathKAAModuleManifest = {
  id: 'kaaatest',
  name: 'KAAAtest',
  fullTitle: 'KAAAtest — MathKAA Atestaciya Platforması',
  parentPlatform: 'MathKAA',
  mountPath: '/atestaciya',
  defaultMode: 'standalone',
  unlimitedParticipants: true,
  languages: ['kaa', 'uz', 'ru'],
  themeVars: {
    primary: '#2563EB',
    primaryHover: '#1D4ED8',
    accentGold: '#F59E0B',
    canvas: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#E2E8F0',
  },
};

export interface KAAAtestModuleProps {
  /** 'standalone' renders full KAAAtest shell & auth; 'embedded' integrates inside MathKAA host layout */
  mode?: KAAAtestMountMode;
  /** Optional externally controlled language from parent MathKAA platform */
  language?: AppLanguage;
  /** Optional callback when user switches language inside KAAAtest */
  onLanguageChange?: (lang: AppLanguage) => void;
  /** Optional callback when user wants to return to parent MathKAA shell in embedded mode */
  onReturnToParent?: () => void;
  /** Optional override URL for parent MathKAA portal */
  parentPortalUrl?: string;
}
