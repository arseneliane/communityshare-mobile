/**
 * Design tokens. The app uses a red + blue palette in light and dark mode.
 * Components read colours through `useAppTheme()` so the whole UI
 * re-renders when the user flips the theme switch in Profile.
 */
export const palette = {
  red: '#D7263D',
  redSoft: '#FDE8EB',
  blue: '#1B4F9C',
  blueSoft: '#E6EEFA',
  green: '#1E8E5A',
  amber: '#C77700',
  whatsapp: '#25D366',
};

export const lightColors = {
  background: '#F6F7FB',
  card: '#FFFFFF',
  text: '#14171F',
  textMuted: '#5D6472',
  border: '#E2E5EC',
  primary: palette.blue,
  primarySoft: palette.blueSoft,
  accent: palette.red,
  accentSoft: palette.redSoft,
  success: palette.green,
  warning: palette.amber,
  inputBg: '#FFFFFF',
};

export const darkColors: typeof lightColors = {
  background: '#0E1117',
  card: '#181C25',
  text: '#F1F3F8',
  textMuted: '#9AA3B2',
  border: '#2A303C',
  primary: '#5B8FE0',
  primarySoft: '#1C2A44',
  accent: '#FF5468',
  accentSoft: '#3A1C22',
  success: '#3CC48A',
  warning: '#F0A43A',
  inputBg: '#11151D',
};

export type AppColors = typeof lightColors;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };
