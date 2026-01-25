# Next.js + Turso Notes App

A simple notes app powered by Next.js and Turso SQLite database. This template demonstrates CRUD operations using Turso's HTTP API and is configured for AWS Lambda deployment.

## Features

- **Next.js 15** with App Router and Turbopack
- **Turso SQLite** database via HTTP API (no npm packages needed)
- **CRUD operations** - Create, Read, Delete notes
- **Tailwind CSS** styling with dark mode support
- **shadcn/ui** components
- **AWS Lambda ready** via OpenNext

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

## API Routes

- `GET /api/notes` - List all notes
- `POST /api/notes` - Create a new note (`{ content: string }`)
- `DELETE /api/notes?id=X` - Delete a note

## Deployment

### Deploy to AWS Lambda (via Rebyte)

This template is pre-configured for Lambda deployment:

```bash
# Build for Lambda
pnpm build:lambda

# Deploy
rebyte deploy
```

Required environment variables in production:
- `TURSO_URL` - Your Turso database URL (https:// format)
- `TURSO_TOKEN` - Your Turso auth token

### Configuration Files

- `next.config.ts` - Uses `output: 'standalone'` for Lambda
- `open-next.config.ts` - OpenNext configuration for AWS Lambda streaming

## Tech Stack

- [Next.js](https://nextjs.org) - React framework
- [Turso](https://turso.tech) - SQLite database
- [OpenNext](https://opennext.js.org) - Lambda deployment
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [shadcn/ui](https://ui.shadcn.com) - UI components
