# Deriv Trading Dashboard

A full-stack Deriv trading platform built with Next.js, TypeScript, Prisma, and the Deriv WebSocket API.

## ⚠️ Safety Warning

**Always use a Deriv DEMO account token for testing. Never use a live account token until you have thoroughly tested the application. Real money is at risk on live accounts.**

## Features

- 🔐 Secure authentication (JWT-based)
- 📡 Live market prices via server-side Deriv WebSocket
- 📋 Trade ticket for placing Rise/Fall and Multiplier contracts
- 📊 Open positions and trade history
- 💰 P&L summary and account balance
- 🛡️ Deriv tokens are sent only to server routes for the active session and are not reused from client API calls
- 📱 Responsive design (mobile + desktop)

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: Next.js API Routes with a server-side Deriv WebSocket client
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: JWT + bcrypt password hashing
- **Deriv API**: WebSocket v3

## Setup

### 1. Prerequisites

- Node.js 18+
- PostgreSQL database (or use Supabase, Neon, Railway, etc.)
- A Deriv account with a DEMO API token

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values.

### 4. Set up the database

```bash
npx prisma generate
npx prisma db push
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Getting a Deriv API Token

1. Log into [app.deriv.com](https://app.deriv.com)
2. Go to **Account Settings → API Token**
3. Create a token with **Read** and **Trade** permissions
4. Use a **Demo account** token first

## Architecture

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/         # Register & login endpoints
│   │   └── deriv/        # Deriv API proxy routes
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── context/
└── lib/
    ├── auth.ts
    ├── deriv-session.ts
    ├── deriv-ws.ts
    ├── prisma.ts
    ├── server-auth.ts
    └── validate.ts
prisma/
└── schema.prisma
```

## Security Notes

- Deriv API tokens are handled on the server after the initial connect request
- Tokens are not persisted in the database in this MVP
- Passwords are hashed with bcrypt (cost factor 12)
- JWT tokens expire after 7 days

## Deployment to Vercel

1. Push to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Add environment variables in the Vercel dashboard
4. Deploy

## Roadmap

- [ ] Real-time WebSocket price streaming via SSE or WebSockets
- [ ] Encrypted Deriv token persistence per user
- [ ] Multiple account support
- [ ] Chart integration
- [ ] Strategy signals and alerts
