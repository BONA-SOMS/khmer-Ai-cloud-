# Deployment preparation

## Important: protect the API before public deployment

The current chat API does not yet have user authentication or rate limiting. Do not deploy it as a public service with real provider keys until access control is implemented and tested. Keeping provider keys on the server is necessary, but not sufficient by itself.

## Build verification

GitHub Actions runs the production frontend build for pushes and pull requests to main. Open the Actions tab to see the result.

## Hosting target

The app is structured as one Node.js web service:
- Build command: npm install && npm run build
- Start command: npm start
- Health endpoint: /api/health
- Node.js: 20 or newer

A hosting provider must support Node.js server processes and private environment variables. Static-only GitHub Pages hosting cannot run the Express API.

## Required private environment variables

- ANTHROPIC_API_KEY
- ANTHROPIC_MODEL (optional)
- FREELLM_BASE_URL
- FREELLM_API_KEY
- FREELLM_MODEL (optional)
- PORT (provided by many hosts)

Never commit real API keys, passwords, or session secrets to GitHub.
