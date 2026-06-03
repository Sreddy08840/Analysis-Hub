# 🧠 Analysis Hub

<div align="center">

![Analysis Hub Banner](https://img.shields.io/badge/Analysis%20Hub-Full%20Stack%20Analytics%20Platform-6366f1?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyQzYuNDggMiAyIDYuNDggMiAxMnM0LjQ4IDEwIDEwIDEwIDEwLTQuNDggMTAtMTBTMTcuNTIgMiAxMiAyem0tMSAxNEg5VjhIMTF2OHptNCAwaC0yVjhIMTZ2OHoiLz48L3N2Zz4=)

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-64%25-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**A modern, full-stack analytics platform with AI-powered analysis, JWT authentication, dark/light theming, and a scalable microservice-ready architecture.**

[🚀 Live Demo](#) · [🐛 Report Bug](https://github.com/Sreddy08840/Analysis-Hub/issues) · [✨ Request Feature](https://github.com/Sreddy08840/Analysis-Hub/issues)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Local Development Setup](#local-development-setup)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Deployment](#-deployment)
  - [Backend — Render](#backend--render)
  - [Frontend — Vercel](#frontend--vercel)
  - [Database — MongoDB Atlas](#database--mongodb-atlas)
- [Security](#-security)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Contributors](#-contributors)
- [License](#-license)

---

## 🔭 Overview

**Analysis Hub** is a production-ready, full-stack web application scaffold designed for building powerful data analytics dashboards. It comes pre-wired with authentication, AI integration via Groq LLM, a dark/light theme engine, and a clean separation between frontend (React + Vite) and backend (Node.js + Express + MongoDB).

This platform is ideal for teams that want to rapidly bootstrap an analytics product without starting from scratch — all the boring-but-critical plumbing (auth, security, CORS, rate limiting, logging, deployment configs) is already done.

> ⚠️ **Note:** Analysis modules are **scaffolded only** (API routes + navigation entries) and currently return `501 Not Implemented`. They are ready for your custom analysis logic.

---

## ✨ Features

| Feature | Status |
|---|---|
| 🔐 JWT Authentication (register, login, logout, profile) | ✅ Complete |
| 🌓 Dark / Light mode via Tailwind `class` strategy | ✅ Complete |
| 🛡️ Helmet, CORS, Rate Limiting, Compression | ✅ Complete |
| 🤖 Groq LLM API Integration (configurable model) | ✅ Wired |
| 🗄️ MongoDB Atlas with Mongoose ODM | ✅ Complete |
| 📦 Monorepo structure (client + server) | ✅ Complete |
| 🚢 One-click deploy configs (Render + Vercel) | ✅ Complete |
| 📊 Analysis Module Scaffolding | 🚧 In Progress |
| 📈 Dashboard Shell with Protected Routes | ✅ Complete |
| 👤 User Profile Management | ✅ Complete |

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 18** | UI library |
| **Vite** | Lightning-fast build tool & dev server |
| **TypeScript** | Type-safe development (64.4% of codebase) |
| **Tailwind CSS** | Utility-first styling with dark mode support |
| **React Router** | Client-side SPA routing |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express** | REST API server |
| **JavaScript** | Server-side scripting (35.4% of codebase) |
| **MongoDB + Mongoose** | NoSQL database & ODM |
| **JWT (jsonwebtoken)** | Stateless authentication |
| **Groq SDK** | AI/LLM inference (e.g. `llama-3.3-70b-versatile`) |
| **Helmet** | HTTP security headers |
| **express-rate-limit** | API abuse prevention |
| **compression** | Response payload optimization |
| **Morgan** | HTTP request logging |

### Infrastructure
| Service | Role |
|---|---|
| **MongoDB Atlas** | Cloud-hosted database |
| **Render** | Backend hosting (`render.yaml` included) |
| **Vercel** | Frontend hosting (`vercel.json` with SPA rewrites) |

---

## 📁 Project Structure

```
Analysis-Hub/
├── client/                     # Frontend (React + Vite + TypeScript)
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Route-level page components
│   │   │   ├── Login.tsx
│   │   │   ├── Signup.tsx
│   │   │   ├── Dashboard.tsx   # Protected dashboard shell
│   │   │   └── Profile.tsx
│   │   ├── routes/             # Auth guards (RequireAuth, GuestRoute)
│   │   └── main.tsx
│   ├── .env.example
│   └── vercel.json             # SPA rewrites for React Router
│
├── server/                     # Backend (Node.js + Express)
│   ├── routes/
│   │   ├── auth.js             # /api/auth/* endpoints
│   │   └── api.js              # /api/* analysis module stubs
│   ├── models/
│   │   └── User.js             # Mongoose User schema
│   ├── middleware/
│   │   └── auth.js             # JWT verification middleware
│   └── index.js                # Express app entry point
│
├── package.json                # Root workspace scripts
├── render.yaml                 # Render deployment config
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x
- A **MongoDB Atlas** account (free tier works great)
- A **Groq API Key** (free at [console.groq.com](https://console.groq.com))

### Local Development Setup

**1. Clone the repository**

```bash
git clone https://github.com/Sreddy08840/Analysis-Hub.git
cd Analysis-Hub
```

**2. Set up environment variables**

```bash
# Copy example env files
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Then fill in the required values (see [Environment Variables](#-environment-variables) below).

**3. Install all dependencies**

```bash
npm install
```

**4. Start the development servers**

```bash
npm run dev
```

This starts both the **Vite dev server** (frontend) and the **Express server** (backend) concurrently.

| Service | Default URL |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:3001` |
| Health Check | `http://localhost:3001/api/health` |

---

## 🔑 Environment Variables

### Server (`server/.env`)

```env
# Database
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/analysis_hub?retryWrites=true&w=majority

# Auth
JWT_SECRET=your-super-secret-long-random-string

# CORS
CLIENT_ORIGIN=http://localhost:5173

# AI / LLM
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
GROQ_MODEL=llama-3.3-70b-versatile

# Server
NODE_ENV=development
PORT=3001
LOG_FORMAT=dev

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:3001
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | ❌ | Register a new user. Returns `{ token, user }` |
| `POST` | `/api/auth/login` | ❌ | Login. Returns `{ token, user }` |
| `POST` | `/api/auth/logout` | ✅ JWT | Logout the current user |
| `GET` | `/api/auth/me` | ✅ JWT | Get the currently authenticated user |
| `PATCH` | `/api/auth/profile` | ✅ JWT | Update display name |

### Health

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server health check (used by Render) |

### Analysis Modules *(Scaffolded — returns `501`)*

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/analysis/*` | Placeholder for analysis features |

---

## 🚢 Deployment

### Backend — Render

The repo includes a `render.yaml` with service configuration (`rootDir: server/`).

1. Create a new **Web Service** on [render.com](https://render.com) from this repo.
2. Add the following environment variables in the Render dashboard:

```
MONGO_URI        → your Atlas SRV string (include /analysis_hub)
JWT_SECRET       → long random secret (use openssl rand -hex 32)
CLIENT_ORIGIN    → https://your-app.vercel.app
GROQ_API_KEY     → your Groq key
GROQ_MODEL       → llama-3.3-70b-versatile
NODE_ENV         → production
LOG_FORMAT       → combined
RATE_LIMIT_WINDOW_MS → 900000
RATE_LIMIT_MAX   → 300
```

3. Health check path: `GET /api/health`

### Frontend — Vercel

1. Import the repository on [vercel.com](https://vercel.com).
2. Set **Root Directory** to `client/`.
3. Add environment variable:

```
VITE_API_URL → https://your-render-service.onrender.com
```

4. `client/vercel.json` already includes SPA rewrites for React Router — no extra config needed.

### Database — MongoDB Atlas

1. Create a free **M0 Cluster** at [cloud.mongodb.com](https://cloud.mongodb.com).
2. Create a **database user** with read/write access.
3. Under **Network Access**, add your Render IP (or `0.0.0.0/0` for quick testing — not recommended for production).
4. Use the **SRV connection string** as your `MONGO_URI`, appending the DB name:
   ```
   mongodb+srv://user:pass@cluster.mongodb.net/analysis_hub?retryWrites=true&w=majority
   ```

---

## 🔒 Security

The backend has multiple production-grade security layers:

- **[Helmet](https://helmetjs.github.io/)** — Sets secure HTTP headers (XSS, CSP, HSTS, etc.)
- **[express-rate-limit](https://github.com/express-rate-limit/express-rate-limit)** — Throttles requests per IP (configurable via `RATE_LIMIT_MAX`)
- **[compression](https://github.com/expressjs/compression)** — Reduces response size to mitigate traffic abuse
- **CORS** — Restricted to `CLIENT_ORIGIN` only (supports comma-separated origins)
- **JWT** — Stateless, expiring tokens for all protected routes
- **trust proxy** — Enabled for correct IP detection behind Render's load balancer

> 💡 **Never commit `.env` files.** Always set secrets in your hosting provider's dashboard.

---

## 🗺 Roadmap

- [ ] Implement core analysis modules (data upload, visualization, reports)
- [ ] Add AI-powered chart/insight generation via Groq
- [ ] Role-based access control (RBAC)
- [ ] WebSocket support for real-time analytics
- [ ] CSV / Excel file upload + parsing
- [ ] Export reports as PDF
- [ ] Admin dashboard
- [ ] Unit & integration tests (Vitest + Supertest)
- [ ] Docker + Docker Compose for local dev

---

## 🤝 Contributing

Contributions make this project better! Here's how to get involved:

1. **Fork** the repository
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit your changes** with a descriptive message
   ```bash
   git commit -m "feat: add CSV upload support to analysis module"
   ```
4. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Open a Pull Request** against the `main` branch

### Contribution Guidelines

- Follow the existing code style (TypeScript on the frontend, ESModules on the backend)
- Keep PRs focused — one feature or fix per PR
- Add/update documentation for any new API endpoints or env variables
- Test your changes locally before submitting
- Reference related issues in your PR description (e.g. `Closes #12`)

### Good First Issues

Look for issues tagged `good first issue` or `help wanted` to get started.

---

## 👥 Contributors

Thanks to everyone who has contributed to this project!

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Sreddy08840">
        <img src="https://github.com/Sreddy08840.png" width="100px;" alt="Sreddy08840"/><br />
        <sub><b>Sreddy08840</b></sub>
      </a><br />
      <sub>🏗️ Architect · 💻 Core Dev · 🚀 Deployer</sub>
    </td>
    <!-- Add new contributors below this line -->
  </tr>
</table>

> Want your name here? [Contribute to the project!](#-contributing)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with ❤️ by [Sreddy08840](https://github.com/Sreddy08840) and [contributors](https://github.com/Sreddy08840/Analysis-Hub/graphs/contributors)

⭐ **Star this repo if you found it useful!** ⭐

</div>