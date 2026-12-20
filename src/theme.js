// theme.js
// One place for the app's colors, spacing and type sizes (same palette as Meal Finder).
// Every screen imports from here, so changing a value here restyles the whole app.

export const colors = {
  // Brand colors, inspired by tomato sauce + fresh basil + saffron.
  tomato: '#C9431F', // primary: buttons, accents (dark enough for white text on top)
  tomatoSoft: '#FCE8E1', // light tint of tomato for backgrounds
  basil: '#2E6B4F', // secondary: category tags
  basilSoft: '#E2EFE7', // light tint of basil for tag backgrounds
  saffron: '#F2A93B', // small highlights (step numbers, note box)
  saffronSoft: '#FDF1DC', // light tint of saffron (the user's own note)

  // Neutrals
  ink: '#231F1C', // main text (very dark warm grey, softer than pure black)
  muted: '#6B625D', // secondary text
  background: '#F7F4F2', // screen background
  surface: '#FFFFFF', // cards
  border: '#ECE5E1', // hairlines and input borders
  white: '#FFFFFF',
  danger: '#B3261E', // delete actions
};

// A simple 4-point spacing scale so gaps feel consistent.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

// Corner radius values.
export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

// Font sizes used across the app.
export const fontSize = {
  caption: 13,
  body: 16,
  title: 18,
  heading: 22,
  display: 30,
};

// Soft card shadow (iOS) + elevation (Android), shared by list cards.
export const cardShadow = {
  shadowColor: colors.ink,
  shadowOpacity: 0.05,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
};
