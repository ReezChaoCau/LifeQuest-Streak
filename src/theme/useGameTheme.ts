import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useAuthStore } from '@/stores/authStore';
import { fontsByTheme } from '@/theme/fonts';
import { palettes, radii, rarityColorsByTheme, streakTone, type ThemeId } from '@/theme/tokens';
import { createTextVariants } from '@/theme/typography';

const DEFAULT_THEME: ThemeId = 'classic';

function makeTheme(id: ThemeId) {
  return {
    id,
    colors: palettes[id],
    radius: radii[id],
    rarityColors: rarityColorsByTheme[id],
    streakTone: streakTone(id),
    fonts: fontsByTheme[id],
    textVariants: createTextVariants(id),
  };
}

export const gameThemes = {
  classic: makeTheme('classic'),
  light: makeTheme('light'),
  arcade: makeTheme('arcade'),
};

interface ThemePreference {
  themeId: ThemeId;
  setTheme: (themeId: ThemeId) => void;
}

export const useThemePreference = create<ThemePreference>()(
  persist(
    (set) => ({
      themeId: DEFAULT_THEME,
      setTheme: (themeId) => set({ themeId }),
    }),
    {
      name: 'lifequest-theme',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ themeId: state.themeId }),
      merge: (saved, current) => {
        const themeId = (saved as Partial<ThemePreference> | undefined)?.themeId;
        return themeId === 'classic' || themeId === 'light' || themeId === 'arcade'
          ? { ...current, themeId }
          : current;
      },
    },
  ),
);

export function useGameTheme() {
  const signedIn = useAuthStore((state) => Boolean(state.session));
  const preferredTheme = useThemePreference((state) => state.themeId);
  return gameThemes[signedIn ? preferredTheme : DEFAULT_THEME];
}

export function createThemedStyles<T>(factory: (theme: ReturnType<typeof makeTheme>) => T): Record<ThemeId, T> {
  return {
    classic: factory(gameThemes.classic),
    light: factory(gameThemes.light),
    arcade: factory(gameThemes.arcade),
  };
}
