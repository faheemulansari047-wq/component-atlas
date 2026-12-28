# Component Atlas

A responsive manufacturer intelligence directory for the electronic components ecosystem.

## Current capabilities

- Manufacturer directory with search across company names, countries, commodity groups and technology tags
- Commodity, geographic region and product-family filters
- Grid and list layouts, alphabetical sorting and CSV export
- Manufacturer profiles with official website and product portfolio references
- Searchable component-family taxonomy covering semiconductors, passives, connectors, electromechanical, sensors, optoelectronics, protection and RF / wireless
- Family-level descriptions, common technology examples, key selection parameters and engineering validation notes
- Product-family / technology tags surfaced in profiles and searchable as filters
- Browser-local favourites and personal 1–5 ratings
- Add, edit, delete, import and back up custom manufacturer records in the current browser
- Responsive desktop, tablet and mobile layout

## Technology

- React 18 + TypeScript
- Vite
- Lucide React icons
- CSS; no paid UI framework or backend required for this frontend milestone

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

## Component-family taxonomy

The component-family explorer is a structured engineering discovery aid. It describes common family types and selection parameters at a general level. It is not a parametric part database, approved-vendor list or substitute for manufacturer datasheets, application notes, safety standards or qualification. Validate the exact MPN, ratings, package, pinout, lifecycle, compliance and operating conditions before design or procurement decisions.

## Data quality and source policy

- The included manufacturer list is an editorial discovery index, not an exhaustive or independently audited manufacturer database.
- Product-family and technology tags are discovery labels. They do not prove that every tagged family is currently offered in every region or remains active.
- Manufacturer website and portfolio URLs are provided as research references. Verify exact product scope, datasheets, lifecycle, compliance and availability on the official source before making engineering or procurement decisions.
- Do not interpret the presence of an official URL as verification of every descriptive field.
- Manufacturer additions made through the browser admin are user-maintained records and are not independently verified by this application.

## Local storage and ratings

Custom manufacturers, favourites and personal ratings are stored in the current browser only. They do not synchronize between users or devices. Personal ratings are not community ratings. JSON backup/export is available for custom directory records.

Shared accounts, moderation, audit history, source verification workflows and community ratings require a backend and authentication; these are not implemented in this frontend-only version.

## Deployment

This is a Vite static site. Build with `npm run build`, then publish the generated `dist/` directory to your static web host. If deployed under a subdirectory, adjust Vite's `base` setting in `vite.config.ts`.

See [LICENSE](./LICENSE).
