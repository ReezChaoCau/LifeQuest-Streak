import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';

export const fontAssets = {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} as const;

export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  title: 'SpaceGrotesk_700Bold',
  heading: 'SpaceGrotesk_600SemiBold',
  label: 'SpaceGrotesk_600SemiBold',
  body: 'SpaceGrotesk_400Regular',
  bodyStrong: 'SpaceGrotesk_500Medium',
  bodyItalic: 'SpaceGrotesk_400Regular',
  caption: 'SpaceGrotesk_400Regular',
} as const;
