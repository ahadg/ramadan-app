// Noor design tokens, from the Stitch "Noor — Ramadan Companion" design system
// (../stitch_ramadan_spiritual_community_suite/noor_ramadan_companion_design_system.md).
// "Lantern night" (2026-12-23): plum and aubergine dusk surfaces, warm amber
// lantern gold for sacred milestones, emerald for live streaks and community,
// soft lavender moonlight for calm emphasis, and warm cream text.
// Key names match the Tariq app so shared components work in both.

export const colors = {
  void: '#120A1F',
  background: '#1A0F2E',
  surface: '#24163C',
  surfaceHigh: '#33204F',
  glass1: 'rgba(48, 28, 78, 0.6)',
  glass2: 'rgba(62, 36, 96, 0.78)',
  glassStroke: 'rgba(255, 226, 184, 0.09)',
  glassStrokeStrong: 'rgba(255, 226, 184, 0.16)',
  recessed: 'rgba(14, 7, 26, 0.6)',

  gold: '#F6B94A',
  goldBright: '#FFD480',
  goldDim: '#C07F1C',
  goldSoft: 'rgba(246, 185, 74, 0.15)',
  goldStroke: 'rgba(246, 185, 74, 0.38)',
  onGold: '#2B1500',

  emerald: '#10B981',
  emeraldBright: '#5BE3AE',
  emeraldSoft: 'rgba(91, 227, 174, 0.14)',
  emeraldStroke: 'rgba(91, 227, 174, 0.38)',

  moon: '#CDB8FF',
  moonSoft: 'rgba(205, 184, 255, 0.15)',
  moonStroke: 'rgba(205, 184, 255, 0.36)',

  rose: '#F7A1C4',
  ember: '#FF8A7A',
  emberSoft: 'rgba(147, 0, 10, 0.35)',
  emberStroke: 'rgba(255, 180, 171, 0.3)',

  text: '#F8EFE2',
  textMuted: 'rgba(248, 239, 226, 0.68)',
  textFaint: 'rgba(248, 239, 226, 0.42)',
  sand: '#E6D5C2',
};

/** Ramadan's three tens, each with its own accent. */
export const phaseColors = {
  rahmah: { main: '#CDB8FF', soft: 'rgba(205,184,255,0.15)', grad: ['#3E2670', '#24163C'] as [string, string] },
  maghfirah: { main: '#5BE3AE', soft: 'rgba(91,227,174,0.14)', grad: ['#0F4A3C', '#24163C'] as [string, string] },
  najat: { main: '#F6B94A', soft: 'rgba(246,185,74,0.15)', grad: ['#5E3A10', '#24163C'] as [string, string] },
};

/** Big gradient panels (home hero, profile, khatam): plum dusk lit by a lantern. */
export const gradients = {
  hero: ['#6B2F8A', '#40205F', '#1F1238'] as [string, string, string],
  profile: ['#7A3384', '#40205F', '#163A4A'] as [string, string, string],
  together: ['#0E7A64', '#124A47', '#2A1846'] as [string, string, string],
  khatam: ['#8A5418', '#4E2860', '#1F1238'] as [string, string, string],
};

export const radius = { sm: 6, md: 12, lg: 18, xl: 26, full: 999 };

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
