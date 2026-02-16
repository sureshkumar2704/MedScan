# Build an installable APK (Android)

This project uses Expo SDK 54.

## 1) Decide where your backend lives

If you want the APK to work **anywhere** (no “same Wi‑Fi”, no keeping your laptop on), you must deploy the backend to the internet.

Important: the app will still need **some internet** (mobile data works). If you truly mean “works with zero internet”, that requires a major rewrite to move auth/groups/OCR fully on-device.

The app reads endpoints from `app.json`:

- `expo.extra.apiUrl` (example: `https://api.yourdomain.com/api`)
- `expo.extra.mlUrl` (example: `https://ml.yourdomain.com`)

For release builds, prefer setting them via EAS environment variables so you don’t have to edit `app.json`:

- `EXPO_PUBLIC_API_URL` (example: `https://api.yourdomain.com/api`)
- `EXPO_PUBLIC_ML_URL` (example: `https://ml.yourdomain.com`)

These are read by `mobile-app/app.config.js` at build time.

Local dev: you can still set `expo.extra.apiUrl/mlUrl` in `app.json`, or leave them empty to use the local fallback in `src/api/client.js`.

### Deploy backend (quick path)

The backend is Docker-ready at [backend/Dockerfile](../backend/Dockerfile). You can deploy it to services like Render/Railway/Fly.io.

You must also provide MongoDB and set env vars on the host:

- `MONGODB_URI`
- `JWT_SECRET`
- `PORT` (most platforms set this automatically)

## 2) Install build tooling

From `mobile-app/`:

```bash
npm install
npm i -g eas-cli
```

Login to EAS:

```bash
eas login
```

## 3) Generate the APK

```bash
npm run build:apk
```

Before running the build, ensure your EAS project has the correct environment variables set.
In the Expo/EAS dashboard, set `EXPO_PUBLIC_API_URL` (and optionally `EXPO_PUBLIC_ML_URL`) for the build profile you’re using.

EAS will:
- create/managed signing credentials
- build a **release-signed APK** in the cloud

When it finishes, it prints a download URL for the `.apk`.

## 4) Install on a phone

- Download the APK on the phone and open it, or
- `adb install path/to/app.apk`

## Troubleshooting

- **Network errors after installing APK**: your `apiUrl/mlUrl` point to a private IP not reachable from the phone.
- **HTTP blocked**: prefer HTTPS; otherwise keep `android.usesCleartextTraffic=true` (already enabled).
