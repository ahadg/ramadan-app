// Noor design tokens, from the Stitch "Noor — Ramadan Companion" design system
// (../stitch_ramadan_spiritual_community_suite/noor_ramadan_companion_design_system.md).
// Deep twilight indigo surfaces, glowing gold for sacred milestones, luminous
// emerald for live streaks and community, moonlight periwinkle for calm emphasis.
// Key names match the Tariq app so shared components work in both.

export const colors = {
  void: '#080D21',
  background: '#0D1227',
  surface: '#151A2F',
  surfaceHigh: '#24293F',
  glass1: 'rgba(30, 32, 70, 0.62)',
  glass2: 'rgba(40, 42, 86, 0.78)',
  glassStroke: 'rgba(221, 225, 254, 0.08)',
  glassStrokeStrong: 'rgba(221, 225, 254, 0.14)',
  recessed: 'rgba(8, 13, 33, 0.6)',

  gold: '#EEC14A',
  goldBright: '#FFD56B',
  goldDim: '#B38B12',
  goldSoft: 'rgba(238, 193, 74, 0.14)',
  goldStroke: 'rgba(238, 193, 74, 0.35)',
  onGold: '#291D00',

  emerald: '#06B77F',
  emeraldBright: '#4EDEA3',
  emeraldSoft: 'rgba(78, 222, 163, 0.14)',
  emeraldStroke: 'rgba(78, 222, 163, 0.38)',

  moon: '#B8C4FF',
  moonSoft: 'rgba(184, 196, 255, 0.14)',
  moonStroke: 'rgba(184, 196, 255, 0.35)',

  rose: '#F9A8D4',
  ember: '#FF8A7A',
  emberSoft: 'rgba(147, 0, 10, 0.35)',
  emberStroke: 'rgba(255, 180, 171, 0.3)',

  text: '#DDE1FE',
  textMuted: 'rgba(221, 225, 254, 0.66)',
  textFaint: 'rgba(221, 225, 254, 0.4)',
  sand: '#D3CBE0',
};

/** Ramadan's three tens, each with its own accent. */
export const phaseColors = {
  rahmah: { main: '#B8C4FF', soft: 'rgba(184,196,255,0.14)', grad: ['#2B3670', '#151A2F'] as [string, string] },
  maghfirah: { main: '#4EDEA3', soft: 'rgba(78,222,163,0.14)', grad: ['#0E4A39', '#151A2F'] as [string, string] },
  najat: { main: '#EEC14A', soft: 'rgba(238,193,74,0.14)', grad: ['#5A4210', '#151A2F'] as [string, string] },
};

export const radius = { sm: 6, md: 12, lg: 16, xl: 24, full: 999 };

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, margin: 16 };

export const fonts = {
  regular: 'Lato_400Regular',
  italic: 'Lato_400Regular_Italic',
  medium: 'Lato_400Regular',
  semibold: 'Lato_700Bold',
  bold: 'Lato_700Bold',
  black: 'Lato_900Black',
  serif: 'Gelasio_600SemiBold',
  serifBold: 'Gelasio_700Bold',
  serifItalic: 'Gelasio_400Regular_Italic',
  mono: 'RedHatMono_600SemiBold',
  monoRegular: 'RedHatMono_500Medium',
  /** Supports the Uthmani script's small high marks used in the Quran text. */
  quran: 'AmiriQuran_400Regular',
};

export const type = {
  displayHero: { fontFamily: fonts.serifBold, fontSize: 34, lineHeight: 40, letterSpacing: -0.5 },
  headlineLg: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 32, letterSpacing: -0.2 },
  headlineMd: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 26 },
  headlineSm: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  bodyLg: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodyMd: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  bodySm: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18 },
  labelMd: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, letterSpacing: 0.1 },
  labelXs: { fontFamily: fonts.bold, fontSize: 10.5, lineHeight: 14, letterSpacing: 0.8, textTransform: 'uppercase' as const },
  monoLg: { fontFamily: fonts.mono, fontSize: 28, lineHeight: 32, letterSpacing: -0.5 },
  monoSm: { fontFamily: fonts.monoRegular, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  arabic: { fontFamily: fonts.quran, fontSize: 24, lineHeight: 44 },
  quran: { fontFamily: fonts.quran, fontSize: 28, lineHeight: 56 },
  quote: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22 },
};
