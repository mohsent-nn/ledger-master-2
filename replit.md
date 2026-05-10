# Ledger — Bilingual Accounting App

A professional full-featured bilingual (English/Persian RTL) accounting web app. All data stored in localStorage with a cloud-ready hook abstraction.

## Run & Operate

- `pnpm --filter @workspace/accounting-app run dev` — run the app (port assigned via $PORT)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- React 19 + Vite 7
- Tailwind CSS v4 + shadcn/ui components
- recharts (dashboard charts)
- date-fns (date filtering)
- xlsx + jspdf + jspdf-autotable (export)
- lucide-react (icons)
- Vazirmatn font (Persian RTL via Google Fonts)

## Where things live

- `artifacts/accounting-app/src/`
  - `lib/types.ts` — Transaction, Folder, LedgerFile types (with category, currency, receipt, dueDate, isPaid)
  - `lib/i18n.tsx` — LanguageProvider + useLang hook + 60+ translation keys (EN + FA)
  - `lib/theme.tsx` — ThemeProvider + useTheme hook (dark/light)
  - `lib/pin.tsx` — PinProvider + usePin hook (4-digit hash PIN lock)
  - `lib/export.ts` — exportToExcel / exportToPDF helpers
  - `hooks/use-accounting.ts` — all CRUD for folders, files, transactions + allTransactions derived value
  - `pages/home.tsx` — root layout with sidebar + dashboard/ledger tab switching + mobile responsive
  - `pages/dashboard.tsx` — full-featured dashboard with recharts charts
  - `components/layout/sidebar.tsx` — file tree, dark mode toggle, lang toggle, settings, PIN
  - `components/layout/main-panel.tsx` — full-featured ledger with search, filters, categories, export
  - `components/layout/pin-lock.tsx` — PinLock overlay + PinSettings component

## Features

- **Dashboard**: summary cards (income/expense/profit/count), monthly area chart, profit trend line chart, category pie chart, reminders/due-dates panel, recent activity
- **Ledger**: search bar, date filters (All/Today/Week/Month/Custom), category filter, export (Excel/PDF), transaction form with category/currency/due-date/receipt upload/paid status, totals footer, mobile card view
- **Exchange Ledger**: dedicated buy/sell currency tracking with date, customer, type (Buy/Sell), currency (USD/EUR/AED/GBP/CAD/TRY), amount, rate, auto-calculated Total IRR, payment status; search by customer, filter by type and currency, summary cards (Total Buy/Sell/Profit), totals footer
- **Sidebar**: folder/file tree, drag-free inline rename, dark mode toggle, language toggle (EN/FA), settings collapsible with PIN management
- **PIN Lock**: 4-digit PIN overlay with numpad, shake animation on wrong PIN, PIN settings in sidebar
- **Dark Mode**: CSS variable-based dark theme, persisted in localStorage
- **Bilingual**: all strings in English + Persian, RTL layout for Persian, Vazirmatn font

## Data Storage

- All data in localStorage:
  - `accounting-data-v2` — folders/files/transactions
  - `exchange-data` — exchange ledger transactions
  - `accounting-theme` — light/dark
  - `accounting-lang` — en/fa
  - `accounting-pin-hash` — hashed 4-digit PIN

## Architecture decisions

- `useAccounting` hook is the single source of truth — swap localStorage → API without touching UI components
- Dashboard lazy-loaded via dynamic import (code splitting)
- All transaction fields optional for backwards compatibility with pre-upgrade data
- Category/currency are typed string unions (extensible)
- PIN stored as simple hash (not bcrypt) — client-only app, no server-side verification needed

## User preferences

- Bilingual EN/FA is first-class, not an afterthought
- All localStorage keys prefixed with `accounting-`
- Mobile-first responsive design
- No external API calls — fully offline capable

## Gotchas

- Clearing localStorage resets to seed data (useful for dev/demo)
- When switching from old localStorage data format, new fields (category, currency) default to "other"/"CAD"
- Dashboard and home both call `useAccounting()` — two separate React state instances that independently read from localStorage

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
