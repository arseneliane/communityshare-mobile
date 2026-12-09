<p align="center">
  <img src="assets/images/icon.png" width="96" alt="CommunityShare icon" />
</p>

<h1 align="center">CommunityShare</h1>

<p align="center">
  A React Native (Expo) mobile app for borrowing, lending, renting and offering items and services in your neighbourhood.<br/>
  <b>GIN528 Mobile Device Programming</b>, course project by <b>Arsen Eliane</b> and <b>Joseph Naous</b>
</p>

<p align="center">
  <a href="https://github.com/arseneliane/communityshare-mobile/actions/workflows/ci.yml"><img src="https://github.com/arseneliane/communityshare-mobile/actions/workflows/ci.yml/badge.svg" alt="CI"/></a>
</p>

<p align="center">
  <a href="#download-the-apk">APK</a> ·
  <a href="#demo-video">Demo video</a> ·
  <a href="#how-the-app-maps-to-the-course">Course topics</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#run-it-yourself">Run it</a>
</p>

---

## The problem

Most households own things they use a few times a year: a drill, a tent, a projector. Neighbours buy the same items again, and people who could teach or repair things have no simple place to offer it. CommunityShare puts those items and services in one list, shows how far away each one is, and handles the whole exchange: **request → accept → complete → review**. People contact each other directly on WhatsApp.

## Features

| | |
|---|---|
| 🔐 **Accounts** | Email/password sign-up and sign-in with Firebase Auth. Validation on every field, readable error messages, password reset, and account deletion that asks for your password again. |
| 🔎 **Browse** | A live feed with a server-side category filter, instant text search, **Near me** sorting by GPS distance, pull-to-refresh and an offline banner. |
| 📸 **Post** | Take a photo with the **camera** or pick one from the **gallery** (up to 3, compressed on the phone). Tag the location with **GPS** and choose lend, rent, give away or service. |
| 📄 **Listing detail** | Photo carousel, a map link, the owner's profile and reviews, a **Contact via WhatsApp** button (prepared message, never sent automatically), native share sheet, and a bookmark that saves offline. |
| 🔁 **Exchanges** | Requests update in **real time** for both people. The owner accepts, which reserves the item, then marks it completed. A "Syncing…" badge shows writes the server has not confirmed yet. |
| ⭐ **Reviews** | After an exchange is completed, each participant can leave one 1–5 star review. The security rules enforce this. |
| 🔖 **Saved (offline)** | Bookmarked listings are stored in an on-device **SQLite** database and open with no network. |
| 🌗 **Appearance** | System, light or dark theme, saved with **AsyncStorage** and restored when the app restarts. |

## Screenshots

| Sign in (error) | Sign up (validation) | Browse | Near me + filter |
|---|---|---|---|
| <img src="docs/screenshots/01-sign-in-error.jpg" width="200"/> | <img src="docs/screenshots/02-sign-up-validation.jpg" width="200"/> | <img src="docs/screenshots/03-browse.jpg" width="200"/> | <img src="docs/screenshots/04-near-me-tools.jpg" width="200"/> |
| **Listing detail** | **Reserved item** | **My listing** | **Post form** |
| <img src="docs/screenshots/05-listing-detail.jpg" width="200"/> | <img src="docs/screenshots/06-reserved.jpg" width="200"/> | <img src="docs/screenshots/07-my-listing.jpg" width="200"/> | <img src="docs/screenshots/08-post-form.jpg" width="200"/> |
| **Saved offline (SQLite)** | **Activity (real time)** | **Profile** | **Dark mode** |
| <img src="docs/screenshots/09-saved-offline.jpg" width="200"/> | <img src="docs/screenshots/10-activity.jpg" width="200"/> | <img src="docs/screenshots/11-profile.jpg" width="200"/> | <img src="docs/screenshots/12-dark-mode.jpg" width="200"/> |

## Download the APK

The Android APK is attached to the [latest GitHub release](https://github.com/arseneliane/communityshare-mobile/releases/latest). On your phone, open it and allow "Install unknown apps" when Android asks.

Demo accounts (fictional people), password `demo1234`:
`maya@demo.communityshare.app` · `karim@demo.communityshare.app` · `rita@demo.communityshare.app`

## Demo video

📹 [`docs/demo.mp4`](docs/demo.mp4): a screen recording of the app running on an Android phone. The shot list is in [docs/demo-video-script.md](docs/demo-video-script.md).

---

## How the app maps to the course

| Course topic | Where it is in the code |
|---|---|
| **React Native + Expo** (Lecture 8) | Expo SDK 58, React Native 0.88 (New Architecture, Hermes), TypeScript. Builds with EAS. |
| **Components, props, Flexbox** | `src/components/ui.tsx` (Button, Field, Chip, Card, Badge, Stars…) uses style objects and Flexbox, and the colours come from a theme context. |
| **State & effects: `useState` / `useEffect`** | Every screen. Firestore subscriptions are started in `useEffect` and cleaned up when the screen unmounts (e.g. `src/app/(tabs)/index.tsx`). |
| **Context / shared state** | `src/context/auth.tsx`, `settings.tsx`, `saved.tsx` (the React equivalent of Provider). |
| **Lists: `FlatList`, not `ScrollView`** | Browse, Saved and the photo carousel use virtualised `FlatList`. Activity uses `SectionList`. Rows use `memo()`. |
| **Navigation with Expo Router** | Files are routes: `(tabs)` bottom tabs, a stack for `listing/[id]`, `listing/edit/[id]`, `user/[id]`, and a **modal** `review/[requestId]`. |
| **Auth gate** | `Stack.Protected` in `src/app/_layout.tsx` shows `(auth)` or the app depending on `onAuthStateChanged`. There is no manual navigation after sign-in or sign-out. |
| **Forms & validation** | Sign-up (name, email, international phone, password confirmation) and the listing form (title, description, price, category). |
| **Key–value storage: AsyncStorage** (Lecture 7 §2) | `src/data/settings-store.ts`: theme and last category. It holds no secrets, and a corrupt value falls back to defaults. |
| **SQLite + migrations** (Lecture 7 §2) | `src/data/local-db.ts`: `expo-sqlite` with `PRAGMA user_version` migrations (v1 → v2 adds columns without losing data). All values are bound with `?` placeholders. |
| **Firebase Authentication** (Lecture 7 §3) | `src/context/auth.tsx` keeps the session in AsyncStorage, translates error codes (`src/data/errors.ts`), asks for the password again before deleting an account, and handles password reset. |
| **Cloud Firestore** (Lecture 7 §4) | `src/data/firestore-repositories.ts` uses `onSnapshot` real-time listeners, `serverTimestamp()`, atomic **batched writes** (accepting a request also reserves the listing), `arrayUnion`, and server-side `where` + `orderBy` + `limit`. |
| **Thinking in documents (denormalisation)** | The owner's name and phone are copied into each listing to save reads. Changing your phone number updates every copy in one batch (`userRepository.updatePhone`). |
| **Offline & latency compensation** | Browse shows an offline banner when `metadata.fromCache` is true. Activity shows "Syncing…" while `hasPendingWrites` is true. |
| **Composite indexes** | `firestore.indexes.json` (category + createdAt, participants + updatedAt, …). |
| **Security rules** (Lecture 7 §5) | `firestore.rules`: owner-only edits, no transfer of ownership, field validation, request state machine (pending → accepted → completed), and one review per participant only after completion. |
| **Rules tests** | `tests/firestore-rules.test.mjs`: **16 tests** run against the Firestore emulator (`npm run test:rules`). |
| **Repository architecture** (Lecture 7 §5) | `src/data/repositories.ts` defines interfaces. Screens never import Firebase directly, so the backend could be swapped for REST or a fake. |
| **Device features** | Camera and gallery (`expo-image-picker`), image compression (`expo-image-manipulator`), GPS + reverse geocoding (`expo-location`), deep links to WhatsApp and Maps (`expo-linking`), and the native share sheet. All are wrapped in permission checks: `src/lib/device.ts`. |
| **Prototyping & user testing** (Lecture 11) | See [User testing](#user-testing). |

## Architecture

```mermaid
flowchart TB
  subgraph UI["Screens (src/app) – Expo Router"]
    A["(auth) sign-in / sign-up"]
    T["(tabs) Browse · Saved · Post · Activity · Profile"]
    D["listing/[id] · user/[id] · review/[requestId]"]
  end
  subgraph State["Context providers (src/context)"]
    AU[AuthProvider]
    SE[SettingsProvider]
    SA[SavedProvider]
  end
  subgraph Data["Data layer (src/data)"]
    R["Repository interfaces"]
    FR["Firestore repositories"]
    L["SQLite (saved listings)"]
    S["AsyncStorage (settings)"]
  end
  subgraph Device["Device (src/lib/device.ts)"]
    CAM[Camera / Gallery]
    GPS[Location]
    WA[WhatsApp / Maps links]
  end
  UI --> State --> Data
  UI --> R --> FR --> FB[(Firebase Auth + Cloud Firestore)]
  SA --> L
  SE --> S
  UI --> Device
```

### Firestore data model

| Collection | Document | Key fields |
|---|---|---|
| `users` | `{uid}` | `name`, `phone`, `city` |
| `listings` | auto-id | `ownerId`, `ownerName`*, `ownerPhone`*, `title`, `category`, `mode`, `price`, `photos[]`, `location{lat,lng,label}`, `status`, `createdAt` |
| `requests` | auto-id | `listingId`, `ownerId`, `requesterId`, `participants[]`, `status`, `reviewedBy[]`, `updatedAt` |
| `reviews` | `{requestId}_{fromUid}` | `fromId`, `toId`, `rating`, `comment` |

\* denormalised copies. Photos are resized to 800 px and stored as compressed JPEG data inside the listing (≈60 KB each, max 3, under the 1 MiB document limit), so the project works on the free Spark plan without Cloud Storage.

### Project structure

```text
src/
  app/                 screens (Expo Router: every file is a route)
    (auth)/            sign-in, sign-up
    (tabs)/            browse, saved, post, activity, profile
    listing/           [id] detail, edit/[id]
    user/[id].tsx      public member profile
    review/[requestId].tsx   modal
  components/          reusable UI (ui.tsx, listing-card, listing-form…)
  context/             auth, settings, saved providers
  data/                models, repositories, Firebase, SQLite, AsyncStorage
  lib/device.ts        camera, gallery, GPS, WhatsApp, maps
  constants/           theme tokens, categories
firestore.rules        security rules
firestore.indexes.json composite indexes
tests/                 security-rules tests (Firestore emulator)
scripts/seed.mjs       demo data (fictional people)
```

---

## Run it yourself

Requirements: Node.js 20+, and the Expo Go app or an Android emulator.

> **Step-by-step checklist (Firebase, APK, video, release):** [docs/FINISHING-STEPS.md](docs/FINISHING-STEPS.md)

```bash
npm install
```

### 1. Connect Firebase (free Spark plan)

1. Create a project at <https://console.firebase.google.com>.
2. **Authentication → Sign-in method →** enable *Email/Password*.
3. **Firestore Database →** create a database (production mode).
4. **Project settings → Your apps →** add a *Web app* and paste its config into `src/config/firebase-config.ts`.
5. Deploy the rules and indexes:
   ```bash
   npx firebase login
   npx firebase use --add          # pick your project
   npm run deploy:firestore
   ```
6. Optional demo data: `npm run seed`

### 2. Start the app

```bash
npx expo start           # scan the QR code with Expo Go, or press "a" for Android
```

### Without a Firebase project (local emulators)

```bash
npm run emulators                    # terminal 1: Auth + Firestore emulators
EMULATOR=1 npm run seed              # terminal 2: demo data
npm run start:emulator               # terminal 3: app connected to the emulators
```

### Quality checks

```bash
npm run typecheck        # TypeScript (strict)
npm run lint             # ESLint (eslint-config-expo)
npm run test:rules       # 16 Firestore security-rules tests on the emulator (needs Java)
```

### Build the APK

Locally with Gradle (JDK 17 + Android SDK):

```bash
npx expo prebuild --platform android --clean
cd android && ./gradlew assembleRelease      # → android/app/build/outputs/apk/release/app-release.apk
```

Or in the cloud with EAS: `npx eas-cli login && npm run build:apk`.

---

## User testing

*(Lecture 11: prototype → evaluate → iterate)*

**Prototype stages**

| Stage | Fidelity | Purpose |
|---|---|---|
| Inspire | Low: paper sketches of the five tabs and the request flow | Agree on the navigation (tabs vs. drawer) and on what a listing card must show |
| Evolve | Medium: clickable flow in the Expo web preview with demo data | Check the request → accept → complete → review sequence end to end |
| Validate | High: this app on Android phones with real Firebase data | Task-based testing with classmates |

**Task-based test protocol for classmates** (think-aloud, one participant at a time, ~10 minutes)

| # | Task | Success criterion |
|---|---|---|
| 1 | Create an account | Reaches Browse without help |
| 2 | Find a free tool less than 5 km away | Uses *Near me* + *Tools*, opens a listing |
| 3 | Post an item with a photo taken with the camera | Listing appears with photo and location |
| 4 | Ask to borrow an item and follow the request | Finds the request in *Activity* |
| 5 | (Owner) accept, complete and review | Review appears on the other member's profile |
| 6 | Turn on airplane mode and open a saved listing | Opens from *Saved* without network |

We record task success, time on task and errors, and end with two questions: *What was confusing?* and *What would you add?*

**Problems addressed during design reviews and our own walkthroughs**

| Problem | Change |
|---|---|
| (Found in the automated walkthrough) Listing cards lost their row layout when wrapped in a navigation link | Cards now navigate with `router.push`, so the layout is stable on every platform |
| Sign-up accepted local phone numbers, which break WhatsApp links | Phone must be in international format (`+961…`), validated on the client and length-checked in the rules |
| Users could not tell a reserved item from an available one | Added a *Reserved* badge, and the request button is disabled while reserved |
| A finished exchange could be forgotten before it was reviewed | Completed exchanges stay in *To do* until you leave your review |
| Offline mode looked like an empty feed | Added an offline banner (Firestore `fromCache`) and the SQLite *Saved* tab |

## Team

| Member | GitHub |
|---|---|
| Arsen Eliane | [@arseneliane](https://github.com/arseneliane) |
| Joseph Naous | [@JosephN-Big-O-Of](https://github.com/JosephN-Big-O-Of) |

## License

MIT, see [LICENSE](LICENSE).
