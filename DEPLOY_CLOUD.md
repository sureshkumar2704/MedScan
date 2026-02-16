# Deploy MedScan so the APK works anywhere

Your mobile APK is a client. For login/groups/history/scan to work everywhere (not tied to your laptop Wi‑Fi), you must host:

- Spring Boot backend (required)
- MongoDB (required)
- ML service (optional; current backend `/api/prescriptions/scan` is a stub that returns verified medicines from MongoDB)

## Backend (Spring Boot) deployment

A Dockerfile is provided: [backend/Dockerfile](backend/Dockerfile)

### Environment variables (required)

Set these on your cloud host:

- `MONGODB_URI` (example: `mongodb+srv://USER:PASSWORD@cluster/medscan`)
- `JWT_SECRET` (random long string)
- `PORT` (usually provided by the platform)

### Health check

Backend should respond:

- `GET /health` -> 200

## Mobile app: point to your hosted backend

Preferred (recommended): set EAS environment variables used by [mobile-app/app.config.js](mobile-app/app.config.js):

- `EXPO_PUBLIC_API_URL`: `https://YOUR_BACKEND_DOMAIN/api`
- `EXPO_PUBLIC_ML_URL`: optional

Then build the APK using EAS.

Fallback: you can still set `expo.extra.apiUrl/mlUrl` in [mobile-app/app.json](mobile-app/app.json).

## About “no internet at all”

A fully offline APK is not realistically compatible with your current architecture (server auth, group features, OCR pipeline). The offline version would require:

- local database (SQLite)
- offline auth (no server accounts)
- removing group sync or implementing peer-to-peer
- replacing Tesseract/pyzbar server OCR with on-device OCR (Android ML Kit / on-device model)
