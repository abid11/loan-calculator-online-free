# Loan Calculator — Monthly Payment, Interest & Amortisation Online Free

A fast, privacy-first, client-side loan calculator built with React, Vite, TypeScript, and Tailwind CSS. No backend server, no API keys, and zero external data collection.

## Important Installation Note

Always install dependencies with `--legacy-peer-deps`:

```bash
npm install --legacy-peer-deps
```

## Available Scripts

- `npm run dev` — Start the local Vite development server
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Type-check with TypeScript (`tsc --noEmit`)

## Key Features

- Loan amount, annual interest rate (%), loan term (years + months), and start date inputs with synced sliders and inline validation
- Extra monthly/periodic payments and one-off extra payments with automatic interest and time-saved calculation
- Payment frequencies: Monthly (12/yr), Biweekly (26/yr), and Weekly (52/yr)
- Multi-currency formatting: `$`, `£`, `€`, `₹`, and `Rs`
- Interactive Principal vs Interest breakdown chart and Balance-over-Time chart
- Full amortisation schedule with yearly grouping toggle, CSV export, printable stylesheet, copy summary, and shareable URL query parameters
- Loan presets (Mortgage, Car, Personal, Student) and side-by-side comparison of up to 3 scenarios
- Clean History API routing with 10 comprehensive in-depth borrowing guides under `/blog`, plus `/about`, `/privacy`, and `/contact`
- Local-only light/dark theme persistence and cookie consent banner

## Deployment on Vercel

The repository includes `vercel.json` configured with:

- `installCommand`: `npm install --legacy-peer-deps`
- Clean SPA rewrites that serve `robots.txt`, `sitemap.xml`, and `googlee5165fe8e7df0405.html` directly while routing all application paths to `index.html`.
