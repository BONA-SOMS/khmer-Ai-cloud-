# BONA CLOUD AI — Mobile app

Expo / React Native mobile client for Android and iOS. The app connects to the private BONA Node server; provider API keys remain server-side.

## Build outputs
- Android APK: EAS profile `preview` (internal distribution, APK).
- iOS: EAS profile `preview` (signed iOS build; Apple Developer credentials are required for device installation).
- Production Android store bundle: EAS profile `production`.

## Configure
1. Deploy the Node server from the repository root using `npm install && npm run build && npm start`.
2. Set private host environment variables: `APP_ACCESS_PASSWORD`, `SESSION_SECRET` (32+ random characters), and provider key/config values.
3. The mobile app asks for the HTTPS server URL at sign-in and stores it in SecureStore.
4. Build with Expo Application Services (EAS). A compatible Expo account and build credentials are required.

## Mobile app source
Run from this folder with Node.js and Expo CLI:
```bash
npm install
npx expo start
```

## Current native scope
This first native build includes the liquid-black chat UI, provider selector, sign-in, secure local session-token storage, and text chat. Image/video uploads and analysis, voice, native screen sharing, floating overlay, and touch automation are not included yet. No usage quota is added by the mobile UI, but provider quotas, billing, and rate limits still apply.
