---
name: "Noor — Ramadan Companion"
description: "A serene yet vibrant deep-twilight mobile design system with glowing gold and emerald accents for Ramadan spiritual tracking, prayer times, Quran Khatam, and community."
---

## Overview

Noor is a Ramadan companion mobile app suite designed to feel like a quiet twilight sanctuary alive with shared spiritual momentum. The interface pairs deep twilight indigo surfaces with luminous gold and vibrant emerald accents, balancing contemplative calm with real-time community warmth.

Designed for practicing Muslims observing Ramadan across daily prayer schedules, Quran Khatam goals, Zikr streaks, and communal reflection. The style blends **tonal nocturnal layering** with **subtle luminous accents**—never harsh neon, never pure black, and never cluttered.

## Colors

The palette is anchored in a deep twilight indigo (`#0D1227`) surface hierarchy, illuminated by **Glowing Gold** (`#EEC14A`, `secondary` in dark mode) for sacred milestones, countdowns, and Phase rings, and **Luminous Emerald** (`#4EDEA3`, `tertiary` in dark mode) for active Zikr streaks, completed deeds, and live community presence.

- **Primary (`primary`):** Soft moonlight periwinkle (`#B8C4FF` in dark mode) for calm interactive emphasis and subtle active states.
- **Secondary (`secondary` — Glowing Gold):** Represents Ramadan phases, Iftar/Suhoor highlights, and spiritual milestones.
- **Tertiary (`tertiary` — Luminous Emerald):** Represents live Zikr streaks, completed prayers, and group Khatam momentum.
- **Surfaces:** Deep twilight indigo steps (`#0D1227` → `#151A2F` → `#191E34` → `#24293F`) create depth without pure `#000000` halation.

The application renders in **dark mode** by default (`<html class="dark">`). Always pair surface tokens with their matching `on-*` foreground tokens.

```yaml
colors:
  light:
    primary: "#0C1C55"
    on-primary: "#FFFFFF"
    primary-container: "#25336B"
    on-primary-container: "#909DDC"
    secondary: "#775A00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FECE56"
    on-secondary-container: "#735700"
    tertiary: "#002819"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#00402A"
    on-tertiary-container: "#06B77F"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF8FF"
    on-background: "#151A2F"
    surface: "#FBF8FF"
    surface-dim: "#D4D8F5"
    surface-bright: "#FBF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FF"
    surface-container: "#ECEDFF"
    surface-container-high: "#E4E7FF"
    surface-container-highest: "#DDE1FE"
    on-surface: "#151A2F"
    surface-variant: "#E2E1ED"
    on-surface-variant: "#454650"
    outline: "#767681"
    outline-variant: "#C6C5D1"
    inverse-surface: "#2A2F45"
    inverse-on-surface: "#EFEFFF"
    inverse-primary: "#B8C4FF"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#B8C4FF"
    on-primary: "#1E2C64"
    primary-container: "#25336B"
    on-primary-container: "#909DDC"
    secondary: "#EEC14A"
    on-secondary: "#3E2E00"
    secondary-container: "#B38B12"
    on-secondary-container: "#291D00"
    tertiary: "#4EDEA3"
    on-tertiary: "#003824"
    tertiary-container: "#00402A"
    on-tertiary-container: "#06B77F"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0D1227"
    on-background: "#DDE1FE"
    surface: "#0D1227"
    surface-dim: "#0D1227"
    surface-bright: "#33384F"
    surface-container-lowest: "#080D21"
    surface-container-low: "#151A2F"
    surface-container: "#191E34"
    surface-container-high: "#24293F"
    surface-container-highest: "#2F344A"
    on-surface: "#DDE1FE"
    surface-variant: "#454650"
    on-surface-variant: "#C6C5D1"
    outline: "#90909B"
    outline-variant: "#454650"
    inverse-surface: "#DDE1FE"
    inverse-on-surface: "#2A2F45"
    inverse-primary: "#4D5B95"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

Noor pairs **Gelasio** for serene, editorial headings and spiritual quotes, **Lato** for warm, legible mobile UI copy, and **Red Hat Mono** for tabular prayer countdowns, deed counters, and Juz progress figures.

```yaml
typography:
  display-lg:
    fontFamily: "Gelasio"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Gelasio"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Gelasio"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-lg-mobile:
    fontFamily: "Gelasio"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.15px
  headline-md:
    fontFamily: "Gelasio"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Lato"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.5px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Mobile-first single-column fluid grid (`390px` viewport) with a fixed bottom navigation bar (`z-40`) and `pb-24` clearance on main scroll content. A strict `4px` / `8px` spacing rhythm keeps cards breathable and aligned.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 24px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy is established through **tonal surface layering** (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) paired with delicate `1px` `outline-variant` borders at low opacity and soft gold/emerald ambient glows exclusively on active spiritual rings, live streak avatars, and primary milestones.

## Shapes

Generous, welcoming curves mirror crescent and arch motifs without feeling cartoonish. Cards use `lg` (`16px`) or `xl` (`24px`), interactive chips and buttons use `full` (`9999px`) or `md` (`12px`), and nested inner elements step down by `4px`.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is serene, fluid, and purposeful. Progress rings and Zikr counters respond immediately (`120ms`), while phase transitions and reflection drawers settle gently (`280ms`). Honor `prefers-reduced-motion` and animate only `transform`, `opacity`, and `stroke-dashoffset`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  ring-progress:
    duration: 500ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, serene, encouraging, and grounded in authentic Ramadan terminology (e.g., *Suhoor*, *Iftar*, *Rahmah*, *Maghfirah*, *Itq min an-Nar*, *Khatam*, *Juz*, *Zikr*).
- **Capitalisation:** Sentence case for prompts and reflections; Title Case for prayer names, Ramadan phases, and navigation tabs.
- **Labels:** Action-oriented verbs (*Log Juz*, *Send Salam*, *Set Adhan Alert*, *Save Reflection*).
- **Numbers:** Always use `tabular-nums` (`font-mono` or `tabular-nums`) for countdowns, streak days, Juz counts, and deed totals.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
