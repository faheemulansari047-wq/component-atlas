# Component Atlas

A responsive manufacturer intelligence directory for the electronic components ecosystem.

## Phase 1 features

- Manufacturer directory with search across company names, countries, categories and technology tags
- Commodity and geographic region filters
- Grid and list layouts, alphabetical sorting and CSV export
- Manufacturer profiles with official website and portfolio links
- Browser-local favourites and personal 1–5 ratings
- Responsive desktop, tablet and mobile layout

## Technology

- React 18 + TypeScript
- Vite
- Lucide React icons
- CSS; no paid UI framework or backend required for this first milestone

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`. For static hosting, upload the **contents** of `dist/` to the web root (for example, `public_html` on Hostinger).

## Data quality and ratings

The included manufacturer list is an initial editorial index, not an exhaustive verified manufacturer database. Category labels and descriptions are high-level discovery aids. Follow each official manufacturer portfolio link to verify exact product families, lifecycle and current availability.

Favourites and ratings are stored in the current browser only. They are not community ratings and are not synchronized between users. Shared accounts, moderation, verified company records and community ratings require a backend and authentication; those are not represented as implemented in this frontend-only milestone.

## Deployment

This is a Vite static site. Build with `npm run build`, then publish the generated `dist/` directory to your static web host. If deployed under a subdirectory, adjust Vite's `base` setting in `vite.config.ts`.

See [LICENSE](./LICENSE).
