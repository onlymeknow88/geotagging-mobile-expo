# GeoTagging Mobile

An offline-first React Native (Expo, TypeScript) field data collection app for
tree planting and land rehabilitation monitoring. Field operators record
planted trees per block and plot, take geo-tagged photos with a live GPS +
compass watermark burned into the image, scan QR/barcode plant labels, and
work entirely offline against a local SQLite database — then sync or export
to CSV when connectivity is available.

> **Demo data notice:** all seed data in this repository (blocks, plots,
> locations, vendors, coordinates, users) is fictional demo data created for
> illustration. It does not refer to any real site, organization, or person.

## Features

- **Real compass** — `Location.watchHeadingAsync` (true + magnetic heading,
  computed by the OS from magnetometer + accelerometer, so it stays correct
  while holding the phone upright like a camera), with a raw magnetometer
  fallback (`expo-sensors`) when location permission is denied. Rotating
  compass dial, circular smoothing, cardinal labels, calibration indicator.
- **Real GPS coordinates** — high-accuracy `watchPositionAsync`: latitude,
  longitude, accuracy in meters, altitude, decimal + DMS formats, and six
  selectable watermark coordinate formats (`basic`, `basic1`, `dd1`, `dd`,
  `dms1`, `dms`).
- **Geo-tagged photos** — native camera (`expo-camera`) with a live compass +
  coordinate overlay; after capture the metadata is frozen and the watermark
  is **burned permanently into the photo file** (photo + overlay composited
  with `react-native-view-shot`) and saved to the app document folder.
- **QR/barcode scanning** of plant labels — an existing barcode automatically
  opens the form as a monitoring record (`parent_id`).
- **Offline-first SQLite** (`expo-sqlite`, `geotag.db`) — 11 tables, fictional
  seed data, offline login, draft records (`isSync = 0`), sync queue with
  history/backup/restore, and CSV export (`;` separator) via the share sheet.
- **14 screens** — splash, sign-in, master-data sync loading, home (block
  list + live coordinates/compass), plot map/list, tree list with condition
  filters, tree form (5-segment barcode generation, row/sequence counters,
  QR scan), geo-tag camera, barcode camera, tree detail with monitoring
  history, search, profile, sync data, and CSV export.

## Tech stack

- React Native 0.88 + React 19, Expo SDK 58, TypeScript (strict)
- `expo-camera`, `expo-location`, `expo-sensors`, `expo-sqlite`,
  `expo-file-system`, `expo-sharing`, `expo-dev-client`
- `react-native-svg` (compass dial, plot polygon map),
  `react-native-view-shot` (watermark compositing),
  `react-native-safe-area-context`
- EAS Build profiles for development / preview / production

## Screenshots

_Screenshots coming soon._

## Getting started

> **Not Expo Go:** this project uses native modules
> (`react-native-view-shot`, camera, sensors), so it does **not** run in
> Expo Go. Use a development build:

```bash
npm install
npx expo run:android     # build + install on a device/emulator (first time)
npm start                # later sessions: Metro for the dev client
```

Prerequisites: Node 20+, JDK 17, and Android Studio (SDK + platform tools)
for a local `run:android`. Alternative without Android Studio: EAS build
(`eas build --profile preview --platform android` produces an APK).

Local release build without EAS (after `npx expo prebuild`):

```bash
cd android && ./gradlew assembleRelease
```

### Demo account

The sign-in form is prefilled with the fictional demo account so reviewers
can try the app immediately:

- Email: `demo@example.com`
- Password: `demo1234`

The **Online/Offline** chip on the sign-in and home screens can be tapped to
try offline mode (login and data keep working from SQLite).

## Project structure

```
geotagging-mobile/
├── App.tsx                     # stack navigator + bottom tabs (Home/Profile)
├── app.json                    # Expo config, camera & location permissions, plugins
├── eas.json                    # development/preview/production build profiles
├── assets/                     # icon + adaptive icon
├── tests/
│   └── compass-coordinate.test.ts
└── src/
    ├── hooks/                  # reusable sensor & stateful logic
    │   ├── useCompass.ts       #   true/magnetic heading + magnetometer fallback
    │   ├── useCoordinates.ts   #   GPS watch + manual refresh
    │   └── useNow.ts           #   watermark clock
    ├── lib/                    # infrastructure & data
    │   ├── database.ts         #   SQLite geotag.db: schema, seed, CRUD, offline login
    │   ├── seed.ts             #   fictional demo seed data
    │   ├── store.tsx           #   global context: data, form draft, sync actions
    │   ├── api.ts              #   API client (EXPO_PUBLIC_API_BASE_URL)
    │   ├── photo.ts            #   save photos & CSV files to app documents
    │   ├── theme.ts            #   forest/teal color palette
    │   └── types.ts            #   domain types (Block, Petak, Tanaman, ...)
    ├── helper/                 # pure functions (unit-tested)
    │   ├── compass.ts          #   normalization, direction labels, smoothing
    │   ├── coordinate.ts       #   DMS, 6 coordinate formats, haversine, bearing
    │   ├── barcode.ts          #   5-segment barcode generation
    │   ├── csv.ts              #   ';'-separated CSV builder
    │   └── format.ts           #   date/time + file timestamps
    ├── component/              # reusable UI
    │   ├── CompassDial.tsx     #   rotating SVG compass dial
    │   ├── CoordinateCard.tsx  #   live GPS coordinate card
    │   ├── WatermarkOverlay.tsx#   photo overlay (preview = burned result)
    │   ├── PetakMap.tsx        #   plot polygon map & tree markers (SVG)
    │   ├── cards.tsx           #   BlockCard, TanamanCard
    │   └── ui.tsx              #   header, buttons, badges, thumbnails, tabs
    ├── navigation/
    │   └── types.ts            # route definitions (14 screens)
    └── screens/                # one file per screen
        ├── SplashScreen.tsx        ├── ListDataScreen.tsx
        ├── SignInScreen.tsx        ├── TanamanFormScreen.tsx
        ├── SyncLoadingScreen.tsx   ├── CameraPictureScreen.tsx
        ├── HomeScreen.tsx          ├── CameraBarcodeScreen.tsx
        ├── SearchScreen.tsx        ├── DetailTanamanScreen.tsx
        ├── PetakScreen.tsx         ├── ProfileScreen.tsx
        ├── SyncDataScreen.tsx      └── ExportTanamanScreen.tsx
```

## Main flow

Splash (checks the SQLite tables) → SignIn (works offline) → SyncLoading
(master data) → Home (block list + live coordinates/compass) → Petak (plot
polygon map / list) → ListData (marker map + list, condition filter) → **+** →
TanamanForm (5-segment barcode, row setup, QR scan) → CameraPicture (live
compass + coordinates, watermark burned in) → Save (`isSync = 0`) → Profile →
SyncData (upload + history + restore) / ExportTanaman (CSV).

## Optional API server

While `EXPO_PUBLIC_API_BASE_URL` is empty (see `.env.example`), the app runs
in **local demo mode**: sync only marks records `isSync = 1` in SQLite and
records a history entry, without uploading anywhere. Set the base URL to
enable:

- `POST {base}/tanaman` — batch upload of drafts, response
  `{ accepted_ids: [...] }`
- `GET {base}/master-data` — pull master data on the SyncLoading screen

The payload contract lives in `src/lib/api.ts`; adapt it to your own API.

## Verification

```bash
npm run typecheck        # TypeScript strict
npm test                 # unit tests for compass/coordinate/barcode/CSV helpers
npm run export:android   # Metro Android bundle
```

## Notes & limitations

- Sync is demo-local until an API base URL is configured (see above).
- The plot map is a local SVG polygon map (not online map tiles), so it keeps
  working offline. Polygon points live in the `petaks.svg_points` column —
  replace them with real GeoJSON when available.
- The demo password is stored as-is in the local `users` table for the demo
  login. For production, replace it with server-issued tokens/hashes.
- Seed records have no photos (placeholder); real photos appear after taking
  a geo-tagged picture. Photos are stored in the app's `geotagging/`
  document folder.
- Android package: `com.a2n.geotaggingmobile` (change it in `app.json` if
  needed).
- The app UI is currently in Bahasa Indonesia.

## License

[MIT](LICENSE) © Fadjri Wivindi
