# Chatbot backend

Express API for the React frontend. The server uses the OpenAI API through the AI SDK and keeps the API key on the server.

## Run locally

1. Run `npm install` in this folder.
2. Copy `env.example` to `.env` and set `OPENAI_API_KEY`.
3. Run `npm run dev` to start the API on port 3001.

For Vercel, the repository-root `vercel.json` routes `/api/*` to this service.
Vercel loads the exported Express app from `app.js`; `server.js` is only for local development.
