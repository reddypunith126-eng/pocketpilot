# PocketPilot — Expense Tracker

A responsive React expense tracker built for the AI-Assisted Software Development Lab Program 04.

## Features
- Add, edit and delete expenses with validation (amount must be greater than zero; category and date required; note up to 120 characters).
- Default categories plus add/delete category management. A category in use cannot be deleted.
- Expenses and categories persist in browser `localStorage` and remain after reload on the same browser/device.
- Monthly summary, transaction count and average transaction value.
- Category breakdown pie chart and six-month spending trend chart.
- Search/filter expenses and export all records as CSV.
- Responsive desktop and mobile layout.

## Run locally
1. Install Node.js (LTS).
2. Open this folder in a terminal.
3. Run `npm install`
4. Run `npm run dev`
5. Open the local URL printed by Vite (usually http://localhost:5173).

## Build for deployment
Run `npm run build`. Vite creates the production site in `dist/`.

## Deploy on Vercel
1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: **Vite**; Build command: `npm run build`; Output directory: `dist`.
4. Click **Deploy**. Vercel will provide your public URL.

## Data note
This version is client-side only. It stores data in localStorage, so records are local to the current browser/device and are not synced between users or devices. Do not use it as a multi-user financial records system without adding authentication and a secure backend/database.
