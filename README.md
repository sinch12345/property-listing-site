# Nestora: Property Listing Website

A full-stack property listing website built from scratch. The frontend uses plain HTML, CSS and JavaScript. The backend is a Node.js and Express API with a PostgreSQL database. No frameworks, themes or templates on the frontend.

## Live links

| | |
|---|---|
| **Website** | https://sinch12345.github.io/property-listing-site/ |
| **API health check** | https://property-listing-site-gx02.onrender.com/api/health |
| **Code** | https://github.com/sinch12345/property-listing-site |

The API runs on a free plan that sleeps when idle. The first visit can take up to a minute while it wakes up.

## Documentation

- [API reference](docs/api.md)
- [Setup and deployment guide](docs/setup.md)
- [Architecture note](docs/architecture.md)
- [Data needs](docs/data-needs.md)
- [Task 2: AI-generated build vs hand-coded build](task-2/README.md)

## Design concept: "Arch & Paper"
An editorial, boutique-hotel look. Doorway-shaped arches frame every image, on a warm paper-cream palette with forest green, terracotta and gold. Fonts: Fraunces (headings) and DM Sans (body).

## Frontend features
- Arch curtain page transitions and scroll animations
- Vibe-first search: neighborhood, type, price slider, bedrooms, bathrooms, vibe and keyword search
- Vibe quiz, compare up to 3 homes, favorites, recently viewed
- Interactive Leaflet map with price pins
- Property pages with a day/night gallery and a monthly payment calculator
- List a property form with photo upload and live preview
- Evening mode, Settings page, contact page with FAQ

## Backend features
- PostgreSQL schema with constraints, foreign keys and versioned migrations
- REST API: homes, listing submission, photo upload, enquiries, contact messages
- Server-side validation (Zod) and consistent error responses
- Admin login (bcrypt passwords, signed tokens) with moderation of pending listings
- Rate limits, security headers, narrow CORS, no secrets in code
- User accounts: email and password or Google sign-in; browsing stays open, while saving homes, listing and enquiring need a login
- Per-user favorites, "My account" page (own listings and enquiries), delete own pending listings

## Structure
```
├── index.html, listings.html, ...   frontend pages
├── css/style.css                    all styles
├── js/                              frontend scripts (api.js talks to the server)
├── server/                          Express API
│   ├── src/                         routes, middleware, config
│   └── migrations/                  numbered SQL files
└── docs/                            documentation
```

## Run locally

Requirements: Node.js 20+, PostgreSQL 16+, VS Code with Live Server.

1. Create a database and user (as the PostgreSQL admin):
   ```sql
   CREATE ROLE nestora_app LOGIN PASSWORD 'choose-a-password';
   CREATE DATABASE nestora OWNER nestora_app;
   ```
2. Configure and install:
   ```bash
   cd server
   npm install
   cp .env.example .env     # PowerShell: Copy-Item .env.example .env
   ```
   Fill in `.env` (see the variable table in [docs/setup.md](docs/setup.md)). `JWT_SECRET` can be generated with
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. Create the tables, sample homes and an admin:
   ```bash
   npm run migrate
   npm run seed
   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=a-long-password npm run create-admin
   ```
   (PowerShell: set `$env:ADMIN_EMAIL` and `$env:ADMIN_PASSWORD` first.)
4. Start the API: `npm run dev`, then check http://localhost:3000/api/health.
5. Open the project root with Live Server at `http://127.0.0.1:5500`. The site calls the API automatically on localhost.

## Environment variables

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default 3000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `DATABASE_SSL` | `true` for hosted databases that require SSL |
| `CORS_ORIGIN` | Exact frontend address allowed to call the API |
| `JWT_SECRET` | Signs login tokens (32+ characters) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID for Google sign-in |

No real secrets are committed. `server/.env` is git-ignored and `server/.env.example` holds placeholders.

## Quick API tour

```bash
curl https://property-listing-site-gx02.onrender.com/api/health
curl https://property-listing-site-gx02.onrender.com/api/properties
```

Full endpoint list: [docs/api.md](docs/api.md).

## Notes
Sample homes are demo content. Favorites, compare list and settings are stored in the browser. Photos are stored on the server disk, so on the free host they are lost when the service redeploys.