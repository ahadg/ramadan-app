# Noor · Ramadan Companion

Expo (SDK 58) + expo-router app: the Tariq app's features, shaped around Ramadan.
It uses the same backend and accounts as Tariq (`../tariq-backend`), and works
without an account for everything that is not about other people.

```bash
npm install
npx expo run:ios        # or run:android. Widgets and alarms need a build, not Expo Go
npx tsc --noEmit        # typecheck
```

In development the app talks to the backend on the Mac that runs Metro, port 3000.
Set `EXPO_PUBLIC_API_URL` for another server.

Outside Ramadan the home shows a countdown. To see the Ramadan screens now:
Settings → Preview Ramadan → pick a day (21 and 27 show the odd-night UI). A
preview keeps its own record, apart from the real one.

## Screens

| Tab | What it does |
|---|---|
| **Today** (`/`) | Day of Ramadan, the live iftar or suhoor countdown, today's prayers, fast and deeds, the Tonight card in the last ten. |
| **Quran** (`/quran`) | Khatam plan to finish by the night you choose, the reader with recitation, word by word and tafsir tools from Tariq. |
| **Together** (`/ummah`) | Feed, finding members, salam, messages and buddy streaks (account), and the family khatam (on the phone). |
| **Dhikr** (`/dhikr`) | Tasbih, azkar and the duas library. |
| **30 Days** (`/journey`) | The month at a glance; each day opens at `/day/[n]`. |

Also: `/fasting` (fasts and fasts to make up), `/taraweeh`, `/qadr` (last ten
nights), `/giving` (zakat al-fitr and sadaqah log), `/family`, `/tahajjud` (alarms
with a task to wake you), `/prayer`, `/qada`, `/qibla`, `/calendar`, `/sakinah`, `/live`.

## Home-screen widgets

Four of them: iftar and suhoor, next prayer, my Ramadan, my khatam.
`src/widgets/plan.ts` works out what they show for the next 8 days, and
`WidgetUpdater` hands it over when something changes or the app opens.

- **iPhone**: `expo-widgets` (WidgetKit), drawn in `src/widgets/native.ios.tsx`, set up in `app.json`.
- **Android**: `modules/home-widgets`. After changing `widgets.json` run `python3 modules/home-widgets/generate.py`.

## Good to know

- **Prayer times** come from `src/data/prayerSettings.ts` only, so the countdown, Adhan, reminders and widgets agree.
- **Adhan sounds** for notifications go through `plugins/with-adhan-sounds.js`: `.m4a` on Android, `.caf` on iPhone. Both in `res/raw` would stop the Android build.
- **Backup** (`src/server/sync.ts`) merges, never overwrites. Saving needs Tariq+.
- **Icons**: `/usr/bin/python3 scripts/make-icons.py` makes them all from `assets/brand/logo-source.png`.
- **Ramadan content** (`src/data/ramadan.ts`, `duas.ts`, `dhikr.ts`) carries its references. Please have a scholar review it before release. The "three tens" wording is shown as a reflection, since its hadith is weak.
- **Hijri dates** can differ by a day with the moon; Settings → Moon sighting shifts them.
