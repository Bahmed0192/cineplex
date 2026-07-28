# Cineplex — Cinematic Movie & Series Discovery Platform

![Cineplex Platform](https://raw.githubusercontent.com/themoviedb/assets/master/logos/v2/blue_short.svg)

**Cineplex** is a full-stack, dark-mode web platform for discovering movies, TV series, and anime. Built with React 18, TypeScript, Tailwind CSS, Express, MongoDB Atlas, and TMDB API, Cineplex delivers a high-performance streaming-style experience with dark/light theme switching, server-side request proxying, role-based access control, community reviews, and an editorial hub.

---

## 📸 Overview & Features

### 🎬 Movie & TV Discovery
* **Curated Carousels & Grids**: Dense responsive layouts showcasing Trending, Popular, Top Rated, Now Playing, and Upcoming releases.
* **Aspect Ratios**: Consistent `2:3` posters with isolated GPU-accelerated hover transformations and bookmark toggles.
* **Spotlight & Hero Banners**: Cinematic full-bleed backdrop showcases featuring ratings, genres, runtimes, and video trailer modal integration.

### 🍱 Anime Dashboard & Hub
* **Automated Content Separation**: Filters Japanese animation (Genre 16 + JP origin) from standard Western series.
* **Weekly Airing Calendar**: Real-time weekly schedule dashboard displaying ongoing anime series grouped by air days.

### 👤 Profile & Appearance Settings
* **Theme Switching**: Seamlessly toggle between **🌙 Dark Mode**, **☀️ Light Mode**, and **💻 System Default** (OS preference listener). Zero-flash initial rendering.
* **User Accounts**: Profile image uploads via Cloudinary, bio customization, and password updates.
* **Personal Watchlist**: Quick-add items with synchronized server storage across devices.

### ✍️ Community Reviews & Editorial Hub
* **User Reviews & Critiques**: Submit star ratings (1-10) and full written critiques.
* **Editorial Articles**: Read and publish long-form blog articles with category filters and read-time estimates.

### 🛡️ Admin & Moderation Panel
* **Editorial Control**: Pin featured homepage hero titles, curate custom genre feeds, moderate user reviews, and manage user roles (`user`, `editor`, `admin`).

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Query (@tanstack/react-query), React Router v6 |
| **Backend** | Node.js, Express, Mongoose, Node-Cache, Helmet, Express Rate Limit, Cookie Parser, Multer, Cloudinary |
| **Database** | MongoDB Atlas (Cloud NoSQL Database) |
| **Authentication** | JWT (JSON Web Tokens) stored in HttpOnly cookies with bcryptjs password hashing |
| **External APIs** | The Movie Database (TMDB API v3) via backend secure proxy |

---

## 🏗️ System Architecture

```
cineplex/
├── src/                      # Frontend Application (React + Vite + TS)
│   ├── api/                  # Axios HTTP client & TMDB endpoint wrappers
│   ├── components/           # UI primitives, cards, sections, modals & profile tabs
│   ├── hooks/                # Custom React Query hooks (useTMDB, useAnime)
│   ├── layouts/              # MainLayout, AuthLayout, AdminLayout, ErrorLayout
│   ├── pages/                # Route pages (Home, Movies, Series, Anime, Profile, etc.)
│   ├── store/                # Zustand state stores (authStore, themeStore, uiStore, watchlistStore)
│   └── types/                # TypeScript interface definitions
├── server/                   # Backend Application (Express + Node + MongoDB)
│   ├── config/               # Database connection & Node-Cache instance
│   ├── controllers/          # Request handlers (auth, tmdb, reviews, blogs, curation)
│   ├── middleware/           # Auth guard, rate limiters, error boundaries, Zod validators
│   ├── models/               # Mongoose data models (User, Review, Blog, Watchlist, Curation)
│   └── routes/               # API Express route definitions
├── .env.example              # Frontend environment variables template
└── server/.env.example       # Backend environment variables template
```

### 🔒 TMDB Proxy Architecture
To protect sensitive credentials, the frontend **never** exposes the TMDB API key. All frontend requests hit `/api/tmdb/*`, which proxies outbound requests to TMDB on the server while leveraging `node-cache` for in-memory response caching (1-hour listings TTL, 24-hour details TTL).

---

## ⚡ Getting Started

### 1. Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher
- **MongoDB**: Atlas Connection URI
- **TMDB API**: Read Access Token (v4 auth)

### 2. Environment Setup

#### Frontend Setup (`.env` in root)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

#### Backend Setup (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```bash
cp server/.env.example server/.env
```
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key_min_32_characters
FRONTEND_URL=http://localhost:5173
TMDB_READ_ACCESS_TOKEN=your_tmdb_read_access_token
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
ADMIN_EMAIL=admin@cineplex.local
ADMIN_PASSWORD=your_secure_admin_password
```

### 3. Installation & Local Execution

Start the backend Express server:
```bash
cd server
npm install
npm run dev
```

In a new terminal window, start the frontend Vite client:
```bash
# In the repository root directory
npm install
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

To seed an initial admin account:
```bash
cd server
npm run seed:admin
```

---

## 🚀 Deployment Guide

### Deploying Frontend to Vercel
1. Connect your GitHub repository to **Vercel**.
2. Set Build Command: `npm run build`
3. Set Output Directory: `dist`
4. Configure Environment Variable:
   - `VITE_API_BASE_URL`: `https://your-backend-domain.onrender.com/api`

### Deploying Backend to Render / Railway
1. Create a Web Service pointing to the `/server` directory.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Add all variables from `server/.env.example` under Environment Variables.
5. Update `FRONTEND_URL` to your Vercel deployment URL (e.g. `https://cineplex.vercel.app`).

---

## 📽️ TMDB Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

![TMDB Logo](https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg)

Movie and TV data provided courtesy of [The Movie Database (TMDB)](https://www.themoviedb.org/).

---

## 📄 License

This project is open-source and available under the **MIT License**.
