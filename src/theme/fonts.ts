import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_400Regular_Italic } from '@expo-google-fonts/montserrat/400Regular_Italic';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';

export const fontAssets = {
  Montserrat_400Regular,
  Montserrat_400Regular_Italic,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} as const;

export const fonts = {
  display: 'Montserrat_700Bold',
  title: 'Montserrat_700Bold',
  heading: 'Montserrat_600SemiBold',
  label: 'Montserrat_600SemiBold',
  body: 'Montserrat_400Regular',
  bodyStrong: 'Montserrat_500Medium',
  bodyItalic: 'Montserrat_400Regular_Italic',
  caption: 'Montserrat_400Regular',
} as const;
