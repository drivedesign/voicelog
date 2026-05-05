export const Colors = {
  bg: '#191919',
  bgSecondary: '#2F3437',
  bgHover: '#37393d',
  surface: '#202020',
  text: 'rgba(255,255,255,0.9)',
  textMid: 'rgba(255,255,255,0.55)',
  textDim: 'rgba(255,255,255,0.28)',
  blue: '#529CCA',
  blueBg: '#364954',
  green: '#4DAB9A',
  greenBg: '#354C4B',
  red: '#FF7369',
  redBg: '#594141',
  yellow: '#FFDC49',
  yellowBg: '#59563B',
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 30,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radius = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 9999,
} as const;
