# Noor · Ramadan Companion

Expo (SDK 58) + expo-router app, built from the Noor Stitch designs in
`stitch_ramadan_spiritual_community_suite/` and reusing patterns from the Tariq
app (`../tariq/tariq-app`): floating tab bar, glass cards, Hijri calendar,
bundled Quran text, khatam maths and the notification routing.

```bash
npm install
npx expo start          # press i / a / w
npx tsc --noEmit        # typecheck
```

Outside Ramadan the home shows a countdown. To see the Ramadan screens now:
Settings → Preview Ramadan → pick a day (21 and 27 show the odd-night UI).

## Tabs

| Tab | What it does |
|---|---|
| **Today** (`/`) | Moon of the day, Day N of 30 and its phase (Rahmah / Maghfirah / Najat), the fasting arc with a live iftar or suhoor countdown, rotating Sunnah of fasting, today's prayers (tap to log), the **Tonight** card in the last ten (glows on odd nights, with the Qadr dua), today's deeds, quick actions, your khatam ring, your circles with a live activity strip, and the day's ayah, deed, history and dua. |
| **Quran** (`/quran`) | Personal Ramadan khatam: 1×, 2× or 3×, adaptive daily pages, +pages buttons, a 30-juz map, surah/juz index. Reader at `/quran/[surah]` with "Read to here". |
| **Together** (`/circles`) | Group khatam circles (each member takes a juz, marks it done; at 30/30 the khatam is counted and a new round starts), dhikr circles with a shared goal, invite codes, open circles to join, and gatherings (community iftar, Taraweeh, odd-night qiyam, iftar packs). |
| **Dhikr** (`/dhikr`) | Tasbih counter with presets (the Qadr dua is first in the last ten), daily and all-time totals, and the duas library (`/duas`). |
| **30 Days** (`/journey`) | The month in its three tens, each day's moon and how full it is with deeds; odd nights and historic days marked. Day detail at `/day/[n]` with theme, ayah, history, prayers, deeds and a private reflection. |

Other screens: `/qadr` (last ten nights plan, signs, Qadr dua counter), `/prayer`
(today, the week's suhoor/iftar, last third, qibla), `/settings` (name, city or
GPS, method, Asr madhab, moon-sighting ±days, reminders, preview), `/circle/new`.

## Data and where it comes from

- **Prayer times**: calculated on the device by [`adhan`](https://github.com/batoulapps/adhan-js) (`src/lib/prayerTimes.ts`). Presets in `src/lib/cities.ts`.
- **Hijri date / Ramadan day**: tabular Hijri from Tariq (`src/lib/hijri.ts`), ±1 day of moon sighting; the user can shift it in Settings. Ramadan 1448 is expected around 8 February 2027.
- **Ramadan content**: `src/data/ramadan.ts` (phases, 30 daily themes, Badr 17th, Conquest of Makkah 20th, i'tikaf, odd nights, Zakat al-Fitr…), `src/data/duas.ts`, `src/data/dhikr.ts`, each with hadith/ayah references. Please review with a scholar before release. The "three tens" wording is shown as a reflection, since its hadith is weak.
- **Quran text**: `src/data/quran-text.json`, copied from Tariq (Tanzil Uthmani + Pickthall).
- **Reminders**: `src/store/reminders.ts` schedules one-off notifications for the next 7 days (suhoor, iftar, Taraweeh, Quran, evening dhikr, last-third qiyam and the odd-night alert) and re-plans when settings change.
- **Circles and gatherings are sample data on the device** (`src/store/circles.ts`). To make them real, replace the store's actions with calls to a backend (Supabase/Firebase or `../tariq/tariq-backend`); the screens only use the store.

All state is saved with zustand + AsyncStorage (`src/store/*`).
