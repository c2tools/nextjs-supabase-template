# Next.js + Turso Notes App

A simple notes app powered by Next.js and Turso SQLite database. This template demonstrates CRUD operations using Turso's HTTP API.

## Features

- **Next.js 15** with App Router and Turbopack
- **Turso SQLite** database via HTTP API (no npm packages needed)
- **CRUD operations** - Create, Read, Delete notes
- **Tailwind CSS** styling with dark mode support
- **shadcn/ui** components

## Getting Started

### 1. Set up environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Update with your Turso credentials:

```env
TURSO_URL=https://your-database.turso.io
TURSO_TOKEN=your-auth-token
```

> **Note:** Convert the `libsql://` URL to `https://` format.

### 2. Install dependencies

```bash
pnpm install
```

### 3. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## How It Works

### Database Helper (`lib/turso.ts`)

Uses Turso's HTTP API v2/pipeline endpoint with pure `fetch`:

```typescript
const response = await fetch(`${TURSO_URL}/v2/pipeline`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${TURSO_TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    requests: [
      { type: 'execute', stmt: { sql, args } },
      { type: 'close' }
    ]
  })
});
```

### API Routes (`app/api/notes/route.ts`)

- `GET /api/notes` - List all notes
- `POST /api/notes` - Create a new note
- `DELETE /api/notes?id=X` - Delete a note

## Deploying to Netlify

1. Push to GitHub
2. Connect to Netlify
3. Add environment variables in Netlify dashboard:
   - `TURSO_URL`
   - `TURSO_TOKEN`
4. Deploy

## Tech Stack

- [Next.js](https://nextjs.org) - React framework
- [Turso](https://turso.tech) - SQLite database
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [shadcn/ui](https://ui.shadcn.com) - UI components
