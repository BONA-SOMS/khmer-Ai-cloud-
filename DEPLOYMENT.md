# BONA CLOUD AI — deployment

## What this version includes
- Mobile-first black / white liquid-glass web interface.
- Private password gate with an HTTP-only, signed session cookie.
- Anthropic and OpenAI-compatible FreeLLM requests are proxied by the Node server.
- Provider API keys are read only from private server environment variables; the browser never receives them.
- No app-imposed daily or monthly message quota. Providers can still enforce their own quotas, rate limits, and billing.
- Login attempts are throttled to slow password guessing.

## Deploy as one Node.js web service
- Node.js: 20+
- Build: `npm install && npm run build`
- Start: `npm start`
- Health check: `/api/health`

Static-only GitHub Pages cannot run the Express API. Use a Node.js host such as Render.

## Required private environment variables
Set these in the hosting dashboard, not in GitHub:
- `APP_ACCESS_PASSWORD`: a long private access password you share only with people you approve.
- `SESSION_SECRET`: a random secret with at least 32 characters.
- `ANTHROPIC_API_KEY`: optional, if using Claude.
- `ANTHROPIC_MODEL`: optional.
- `FREELLM_BASE_URL`: optional, the provider's OpenAI-compatible API base URL.
- `FREELLM_API_KEY`: optional.
- `FREELLM_MODEL`: optional.
- `PORT`: usually supplied automatically by the host.

Never paste secrets into chat, the frontend, or a committed file. If a key was ever committed publicly, revoke and rotate it.

## Current limitations
This is a protected web-app foundation, not yet a native Android app. Cloud file persistence, resumable large uploads, image/video/document analysis, voice, Android screen sharing, floating overlay, and touch automation are not implemented yet. The upload endpoint intentionally reports that storage is not configured instead of pretending files were saved.

## Access model
This initial release uses one owner-managed access password for invited users. Anyone who receives that password can use the shared provider accounts, so only share it with trusted people and rotate it if it leaks. Add per-user accounts and usage monitoring before a large public launch.
