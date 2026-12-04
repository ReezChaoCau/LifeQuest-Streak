import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { findPlayer } from '@/data/repositories/playerRepository';
import { setSetting } from '@/data/repositories/settingsRepository';
import type { AppLanguage } from '@/i18n/languages';
import { isAppLanguage } from '@/i18n/languages';
import { en } from '@/locales/en';
import { vi } from '@/locales/vi';
import { useSettingsStore } from '@/stores/settingsStore';

// Keep the first paint deterministic. The saved per-account setting is applied
// after authentication in bootstrapGame, so a Vietnamese browser locale cannot
// briefly render the sign-in screen in the wrong language.
const initialLanguage: AppLanguage = 'en';

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    vi: { translation: vi },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export async function applySavedLanguage(language: AppLanguage): Promise<void> {
  await i18n.changeLanguage(language);
  useSettingsStore.getState().setLanguage(language);
}

export async function setAppLanguage(language: AppLanguage): Promise<void> {
  await applySavedLanguage(language);
  const player = await findPlayer().catch(() => null);
  if (!player) {
    return;
  }
  await setSetting('language', language);
}

export { i18n, isAppLanguage };
