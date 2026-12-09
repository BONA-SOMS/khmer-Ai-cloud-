# BONA CLOUD AI

Mobile-first black-and-white liquid-glass AI workspace.

## Included in this first build
- Responsive chat interface and browser-local chat history.
- Anthropic Claude and configurable OpenAI-compatible FreeLLM server proxy.
- Provider model selector and black/white appearance settings.
- Local file picker UI and PWA manifest.

## Not connected yet
- File selection is local only. Cloud storage, resumable large uploads, and image/video/document analysis are not implemented.
- The upload endpoint is a stub and does not save files.
- Android screen sharing, floating overlay, voice, and touch automation are not implemented; these need a native Android companion and explicit OS permissions.
- Production hosting needs HTTPS, authentication, rate limiting, and persistent storage.

## Run
1. Install Node.js 18+.
2. Run npm install.
3. Copy .env.example to .env and add provider keys privately.
4. Run npm run build.
5. Run npm start.

For development, run npm run dev and run the API server separately. Never put real API keys in frontend files or GitHub commits.

## Environment
- ANTHROPIC_API_KEY and optional ANTHROPIC_MODEL.
- FREELLM_BASE_URL, FREELLM_API_KEY, and optional FREELLM_MODEL. FreeLLM endpoint must support OpenAI-compatible chat completions.
