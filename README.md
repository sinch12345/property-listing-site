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
Full steps are in [docs/setup.md](docs/setup.md). In short:

```bash
cd server
npm install
cp .env.example .env        # then fill in the values
npm run migrate
npm run seed
npm run dev
```

Then open the site root with VS Code Live Server at `http://127.0.0.1:5500`.

## Notes
Sample homes are demo content. Favorites, compare list and settings are stored in the browser. Photos are stored on the server disk, so on the free host they are lost when the service redeploys.