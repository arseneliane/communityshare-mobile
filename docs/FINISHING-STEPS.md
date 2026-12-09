# Finishing steps (Firebase, APK, video, release)

Everything in the code is done and tested. These steps need a person with a Google account and an Android phone. They take about 30 minutes.

## 1. Get the code

```bash
git clone https://github.com/arseneliane/communityshare-mobile.git
cd communityshare-mobile
npm install
```

## 2. Create the Firebase project (free Spark plan, ~5 min)

1. Go to <https://console.firebase.google.com> → **Create a project** → name it `communityshare` → you can turn off Google Analytics → **Create**.
2. Left menu **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save**.
3. Left menu **Build → Firestore Database → Create database** → choose a location near you (e.g. `europe-west`) → **Start in production mode** → **Create**.
4. **Project settings** (gear icon) → **Your apps** → click the **Web** icon `</>` → nickname `communityshare-app` → **Register app**.
5. Copy the values from the `firebaseConfig` it shows into `src/config/firebase-config.ts` (replace every `REPLACE_ME`).

## 3. Deploy the security rules and indexes

```bash
npx firebase login
npx firebase use --add        # pick the project you just created, alias: default
npm run deploy:firestore      # uploads firestore.rules and firestore.indexes.json
```

Indexes take 1–3 minutes to build. Before that, a filtered list may show an error banner.

## 4. Load the demo data (optional, recommended for the video)

```bash
npm run seed
```

This creates three demo members (password `demo1234`) with 17 listings, a completed exchange with a review, and a pending request.

## 5. Try it on a phone

```bash
npx expo start
```

Scan the QR code with **Expo Go** (Android) and sign in as `maya@demo.communityshare.app` / `demo1234`.

## 6. Build the APK with Gradle (local)

Requirements: **JDK 17** and the **Android SDK** (installed with Android Studio). `ANDROID_HOME` must point to the SDK.

```bash
npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease        # Windows: gradlew.bat assembleRelease
```

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`. It is signed with the debug key, which is fine for installing on a phone. Rename it `CommunityShare.apk`.

**Alternative (cloud build, no Android SDK needed):** `npx eas-cli login` and then `npm run build:apk`.

Do **not** commit the `android/` folder or the APK. They are in `.gitignore`.

## 7. Record the demo video

Follow [demo-video-script.md](demo-video-script.md). Save it as `docs/demo.mp4`, keeping it under 100 MB (GitHub's limit), and commit it. If it's bigger, upload it to YouTube or Google Drive and put the link in the README's *Demo video* section.

## 8. Publish the release

On GitHub, go to **Releases → Draft a new release** → tag `v1.0.0` → title `CommunityShare 1.0.0` → attach `CommunityShare.apk` → **Publish**. The README's *Download the APK* link points there automatically.

## 9. Final commit

```bash
git add src/config/firebase-config.ts docs/demo.mp4
git commit -m "Add Firebase config and demo video"
git push
```

The Firebase web config is safe to commit. It identifies the project, and the security rules protect the data.
