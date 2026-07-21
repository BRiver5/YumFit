# YumFit: Healthy Meal Planner

Two parts in this repo:

- `app/` — Expo (SDK 54.0.8) React Native app, TypeScript. **Offline-first**: a local SQLite database (`app/src/db`, via `expo-sqlite`) is the real source of truth for everything — foods, logs, presets, daily metrics, settings. No login, no account, no network dependency to function.
- `backend/` — FastAPI + SQLAlchemy/SQLite service. Entirely **optional**. It's a best-effort sync mirror (`app/src/db/optionalSync.ts`) the app pings after each local write if `expo.extra.apiBaseUrl` is configured in `app.json` — failures there are swallowed and never affect the UI. Ships with `apiBaseUrl: ""`, i.e. fully offline by default.

## Running the app

```
cd app
npm install
npx expo start
```

That's it — the app works with zero backend running, on airplane mode, anywhere. Foods seed themselves into the local SQLite db on first launch.

## Running the optional backend (for sync, or future multi-device support)

```
cd backend
python -m venv venv
venv/Scripts/pip install -r requirements.txt   # (Scripts/ on Windows, bin/ on macOS/Linux)
venv/Scripts/uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Tests: `venv/Scripts/pytest tests/ -v`

To point the app at it, set `expo.extra.apiBaseUrl` in `app/app.json` to a reachable URL (must be HTTPS for a production build — Android blocks plaintext HTTP by default). The app will keep working exactly the same if that URL is wrong, unset, or unreachable.

## Before a Google Play submission

1. Replace the placeholder Expo logo assets in `app/assets/` with real YumFit-branded icons — or point `app.json`'s `icon`/`adaptiveIcon.foregroundImage`/splash `image` at `release/creo/icon.png` (already done in this project).
2. Swap `com.yumfit.app` in `app/app.json` for your own reverse-domain package name if you don't control that domain — it's permanent once published.
3. Build the signed AAB locally: `cd app && npx expo prebuild --platform android && cd android && ./gradlew.bat bundleRelease` (needs a release keystore wired into `android/keystore.properties` — see `E:\Programering\APPs\.android-signing\README.txt`), or via `eas build -p android --profile production` with your own Expo account.
