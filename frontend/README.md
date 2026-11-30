# ApplyArc frontend

React, TypeScript, Vite, and Tailwind CSS frontend for the Job Tracker API.

## Local development

1. Start the FastAPI server from the repository root with `uvicorn app.main:app --reload`.
2. In `frontend/`, install dependencies with `pnpm install`.
3. Copy `.env.example` to `.env.local` if you need to change the API URL or proxy target.
4. Run `pnpm dev` and open the URL printed by Vite.

The browser calls the API under `/api`; Vite proxies those requests to `http://127.0.0.1:8000` by default. Set `VITE_API_PROXY_TARGET` to use another local FastAPI address. For a deployed frontend, set `VITE_API_BASE_URL` to the public API origin or route the API through the same origin.

## Scripts

- `pnpm dev` — start Vite
- `pnpm build` — type-check and build the production bundle
- `pnpm preview` — preview the production bundle
- `pnpm lint` — run Oxlint
