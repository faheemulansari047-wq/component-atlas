# Component Atlas

A responsive manufacturer intelligence directory for the electronic components ecosystem.

## Current capabilities

- Manufacturer directory with search across company names, countries, commodity groups and technology tags
- Commodity, geographic region and product-family filters
- Grid and list layouts, alphabetical sorting and CSV export
- Manufacturer profiles with official website and product portfolio references
- Manufacturer-to-component-family discovery mappings across the indexed manufacturer set
- Profile completeness indicator and portfolio-level evidence panel linking to each manufacturer's official catalogue
- Explicit evidence-level notes distinguishing portfolio discovery references from part-number-level verification
- Manufacturer profile source-verification workspace with Pending / Partial / Verified status, evidence URL and type, review date and reviewer notes
- Browser-local verification records with validation that reviewed statuses include a review date and valid HTTP(S) source URL
- Full-workspace JSON backup and restore for favourites, ratings, custom manufacturers and source-verification records
- Backup format/version validation, per-record checks and confirmation before replacing existing browser data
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

## Workspace backup and restore

Use **Manage manufacturers → Backup all workspace data** to export all Component Atlas browser-local data into one versioned JSON backup. This includes custom manufacturer records, favourites, personal ratings and every saved source-verification record. **Restore workspace** validates the backup format and record structure before asking for confirmation; it then replaces the existing `atlas-*` local-storage data and reloads the application. Keep backup files in a safe location and export a fresh backup before restoring an older one. The backup is a local file and is not uploaded to a server. The separate directory import/export actions remain available for custom manufacturer records only.

## Source verification workspace

The profile verification workspace lets a user record a review status, primary-source URL, source type, review date and notes. Records are stored in the current browser's local storage and do not synchronize to other users or devices. Statuses are user-entered workflow labels, not independent certification by Component Atlas. Use **Verified** only after checking an official primary source and documenting the scope. A manufacturer-level record does not verify every component family, MPN, lifecycle state, compliance claim or regional availability. Shared review, reviewer identity, audit trail and centralized approval require a backend and authentication; these are not part of this frontend-only release.

## Manufacturer intelligence and evidence levels

Manufacturer-to-family relationships are curated discovery mappings based on the manufacturer's broad published portfolio areas. Each mapping links to the manufacturer's official portfolio landing page and is labelled as a portfolio-level reference. This does **not** establish that every mapped family is currently sold in every region, that a specific MPN belongs to the family, or that a part is qualified, active or available. Confirm the exact product family and part number in the current official datasheet/catalogue before engineering approval or procurement. The profile completeness percentage measures the presence of selected directory fields only; it is not a quality, reliability or supplier-risk score.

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
