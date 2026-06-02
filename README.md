# Analysis Hub

Modern full-stack web application scaffold.

## Stack
- React + Vite
- Tailwind CSS (dark/light mode via `class`)
- Node.js + Express
- MongoDB (Mongoose)
- JWT Authentication

## Project structure
- `client/`: Frontend app (dashboard shell + auth pages)
- `server/`: Backend API (Mongo connection + auth + API route structure)

## Local setup
1. Create env files:
   - Copy `client/.env.example` → `client/.env`
   - Copy `server/.env.example` → `server/.env`
   - For **MongoDB Atlas**, set `MONGO_URI` to your Atlas connection string (include database name, e.g. `/analysis_hub`)
   - In Atlas: **Network Access** → allow your IP (or `0.0.0.0/0` for dev only)
2. Install and run:
   - `npm install`
   - `npm run dev`

## Production deployment

### Environment variables

Backend (Render) env vars (set in Render dashboard, do not commit secrets):
- `MONGO_URI`: MongoDB Atlas connection string with DB name (e.g. `/analysis_hub`)
- `JWT_SECRET`: long random secret
- `CLIENT_ORIGIN`: your Vercel URL (e.g. `https://analysis-hub.vercel.app`)
- `GROQ_API_KEY`: Groq API key
- `GROQ_MODEL`: e.g. `llama-3.3-70b-versatile`
- `NODE_ENV=production`
- `LOG_FORMAT=combined`
- `RATE_LIMIT_WINDOW_MS=900000`
- `RATE_LIMIT_MAX=300`

Frontend (Vercel) env vars:
- `VITE_API_URL`: Render backend URL (e.g. `https://analysis-hub-api.onrender.com`)

### MongoDB Atlas
- Create a cluster and database user
- **Network Access**: allow your Render/Vercel access. For quick start you can allow `0.0.0.0/0` (not recommended long-term)
- Use the SRV string in `MONGO_URI` with a DB name: `...mongodb.net/analysis_hub?...`

### Deploy backend to Render
- Repo includes `render.yaml` (service rootDir is `server/`)
- In Render: create a new **Web Service** from your repo
- Set the env vars listed above (especially `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`)
- Health check: `GET /api/health`

### Deploy frontend to Vercel
- Deploy the `client/` directory
- Set `VITE_API_URL` to your Render backend URL
- `client/vercel.json` includes SPA rewrites for React Router.

### Security best practices (backend)
- Helmet enabled (`helmet`)
- Rate limiting enabled (`express-rate-limit`) when `RATE_LIMIT_MAX > 0`
- Compression enabled (`compression`)
- CORS restricted via `CLIENT_ORIGIN` (comma-separated list supported)
- `trust proxy` enabled for Render-compatible IP/rate-limit behavior

## Authentication

### API endpoints
- `POST /api/auth/register` — register (returns `{ token, user }`)
- `POST /api/auth/login` — login (returns `{ token, user }`)
- `POST /api/auth/logout` — logout (requires JWT)
- `GET /api/auth/me` — current user (requires JWT)
- `PATCH /api/auth/profile` — update display name (requires JWT)

### Frontend
- Login & signup pages with client-side validation and loading states
- Protected dashboard routes (`RequireAuth`)
- Guest-only auth routes (`GuestRoute`)
- Profile page at `/profile`

## Notes
- Analysis modules are **scaffolded only** (API + navigation entries) and return `501` until implemented.

