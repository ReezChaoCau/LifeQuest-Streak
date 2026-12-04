import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { VT323_400Regular } from '@expo-google-fonts/vt323/400Regular';
import { BeVietnamPro_400Regular } from '@expo-google-fonts/be-vietnam-pro/400Regular';
import { BeVietnamPro_400Regular_Italic } from '@expo-google-fonts/be-vietnam-pro/400Regular_Italic';
import { BeVietnamPro_500Medium } from '@expo-google-fonts/be-vietnam-pro/500Medium';
import { BeVietnamPro_600SemiBold } from '@expo-google-fonts/be-vietnam-pro/600SemiBold';
import { BeVietnamPro_700Bold } from '@expo-google-fonts/be-vietnam-pro/700Bold';

export const fontAssets = {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  VT323_400Regular,
  BeVietnamPro_400Regular,
  BeVietnamPro_400Regular_Italic,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
} as const;

const geometric = {
  display: 'SpaceGrotesk_700Bold',
  title: 'SpaceGrotesk_700Bold',
  heading: 'SpaceGrotesk_600SemiBold',
  label: 'SpaceGrotesk_600SemiBold',
  body: 'SpaceGrotesk_400Regular',
  bodyStrong: 'SpaceGrotesk_500Medium',
  bodyItalic: 'SpaceGrotesk_400Regular',
  caption: 'SpaceGrotesk_400Regular',
} as const;

export const fontsByTheme = {
  classic: {
    display: 'BeVietnamPro_700Bold',
    title: 'BeVietnamPro_700Bold',
    heading: 'BeVietnamPro_600SemiBold',
    label: 'BeVietnamPro_600SemiBold',
    body: 'BeVietnamPro_400Regular',
    bodyStrong: 'BeVietnamPro_500Medium',
    bodyItalic: 'BeVietnamPro_400Regular_Italic',
    caption: 'BeVietnamPro_400Regular',
  },
  light: geometric,
  arcade: { ...geometric, display: 'VT323_400Regular', title: 'VT323_400Regular' },
} as const;
