# BONA CLOUD AI

Mobile-first liquid-glass AI workspace for Android and desktop.

## Current release
- Black / white appearance options and accent color.
- Chat interface with local browser chat history.
- Anthropic Claude and OpenAI-compatible FreeLLM server proxy.
- Owner-managed access-password screen.
- Signed, HTTP-only, SameSite session cookie.
- Provider API keys stay on the Node.js server, never in frontend code.
- No app-imposed daily or monthly message quota. AI providers may still enforce their own usage limits and billing.

## Run
Requires Node.js 20+.

```bash
npm install
npm run build
npm start
```

Set private environment variables on your Node host. See [DEPLOYMENT.md](DEPLOYMENT.md) and [.env.example](.env.example). Never commit actual API keys, access passwords, or session secrets.

## Important
This is currently a protected web-app foundation. It is not yet a native Android APK. Cloud file storage and resumable uploads, file/media analysis, voice, Android screen sharing, floating overlay, and touch automation are not implemented. The upload endpoint explicitly reports that storage is not configured.

Deploy as a Node.js service; GitHub Pages cannot run the Express API.
