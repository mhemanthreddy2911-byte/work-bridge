# WorkBridge — Skill-First Work & Hiring Platform

A full-stack, mobile-responsive platform connecting daily wage workers, skilled tradespeople, and job seekers with hirers. Features visual skill portfolios, Profile ID–based private calling/chat, escrow-protected digital wallets, and dual-mode hiring (Get Work / Give Work).

## Tech Stack

- **Framework:** Next.js 16 (App Router), TypeScript, React 19
- **Styling:** Tailwind CSS, Lucide Icons, Framer Motion
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** Custom Email OTP + JWT, auto-generated Profile ID (`WB-XXXXXX`)
- **Real-Time:** Socket.io (chat & WebRTC calling signaling)
- **Payments:** Digital wallet, escrow lock/release, bank linking (demo)

## Project Structure

```
workbridge/
├── prisma/
│   ├── schema.prisma      # Complete database schema
│   └── seed.ts            # Seed script (8 workers, 10 jobs, transactions, reviews)
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Landing (redirects to login)
│   │   ├── login/page.tsx             # OTP login
│   │   ├── register/page.tsx          # Resume-free registration
│   │   ├── home/page.tsx              # Dual-mode dashboard (Get Work / Give Work)
│   │   ├── get-work/page.tsx          # Worker job feed & booking
│   │   ├── give-work/page.tsx         # Hirer job posting & worker discovery
│   │   ├── wallet/page.tsx            # Wallet, escrow, passbook, bank link
│   │   ├── chat/page.tsx              # Real-time chat + translation
│   │   ├── calling/page.tsx           # Profile ID voice dialer
│   │   ├── profile/page.tsx           # Worker profile & portfolio
│   │   ├── video-upload/page.tsx      # Skill media upload
│   │   └── api/                       # REST API routes
│   │       ├── auth/ (register, verify-otp, login, me)
│   │       ├── jobs, bookings, wallet, transactions
│   │       ├── messages, calls, reviews, portfolio, users
│   ├── components/layout/nav.tsx      # Top header + bottom 5-item dock
│   ├── lib/ (prisma.ts, auth.ts, utils.ts)
│   └── server/socket.ts               # Socket.io server (chat & calling signaling)
├── .env.example                       # Environment variables template
├── .env                               # Created from .env.example
├── tailwind.config.ts
├── postcss.config.js
└── package.json
```

## Navigation (on every authenticated page)

**Top Header:** App logo + Profile ID badge + Back button (top-right) + Logout.

**Bottom Dock (5 buttons):** Chat, Calling, Video/Media, Wallet, Back.

## Setup & Run

### Prerequisites
- Node.js 18+ installed
- PostgreSQL running (local or hosted)
- A database named `workbridge` created

### 1. Install dependencies
```bash
cd C:\Users\mhema\Downloads\workers
npm install
```

### 2. Configure environment
Edit `.env` and set:
- `DATABASE_URL` — your PostgreSQL connection string
- `JWT_SECRET` — any random string
- `NEXTAUTH_SECRET` — any random string

### 3. Generate Prisma client & push schema
```bash
npm run prisma:generate
npm run prisma:push
```

### 4. Seed the database
```bash
npm run prisma:seed
```

Seeds 8 sample workers, 4 hirers, 10 job posts, bookings, wallet transactions, chat messages, and reviews.

### 5. Start the Next.js app
```bash
npm run dev
```
Open `http://localhost:3000`.

### 6. (Optional) Start Socket.io server for real-time chat & calling
```bash
npx tsx src/server/socket.ts
```
Runs on port 3001 (configurable via `SOCKET_PORT`).

## Demo Accounts (seeded)

All users use OTP auth. In development, the OTP is logged to the server console and returned in the API response.

**Workers:**
- Ramesh Kumar (Electrician) — ramesh@workbridge.local — WB-104921
- Sunita Devi (Tailoring) — sunita@workbridge.local — WB-104922
- Arjun Patel (Plumber) — arjun@workbridge.local — WB-104923
- Kavitha R (Catering) — kavitha@workbridge.local — WB-104924
- Mohammed Ali (Driving) — mohammed@workbridge.local — WB-104925
- Lakshmi M (Cleaning) — lakshmi@workbridge.local — WB-104926
- Rajesh Singh (Mason) — rajesh@workbridge.local — WB-104927
- Priya Nair (AC Technician) — priya@workbridge.local — WB-104928

**Hirers:**
- Sharma Enterprises — hirer1@workbridge.local — WB-204920
- Green Homes Contractors — hirer2@workbridge.local — WB-204921

## Key Flows

1. **Register** → OTP sent (logged in dev) → verify → get Profile ID → wallet created
2. **Home** → choose Get Work (worker) or Give Work (hirer)
3. **Get Work** → browse jobs → book online → escrow locks amount
4. **Give Work** → post job → browse workers → hire/book → chat or call via Profile ID
5. **Complete job** → escrow releases to worker → both sides review & rate
6. **Wallet** → view balance/escrow → link bank → download Work Passbook

## AI Agent (Intelligent Assistant)

WorkBridge includes an AI agent that users can interact with to control the application via natural language.

- **Access:** A floating AI assistant button appears in the bottom-right of every page, plus a dedicated page at `/ai-agent`.
- **Capabilities:** The AI can interpret intents and execute actions:
  - Find jobs — *"Find electrician jobs in Mumbai"*
  - Find workers — *"Find plumber workers in Delhi"*
  - Post a job — *"Post a job for carpentry"*
  - Book a worker — *"Book worker WB-104921"*
  - Check wallet — *"What's my wallet balance?"*
  - My profile — *"Show my profile"*
  - Send message — *"Message WB-104922"*
  - My bookings — *"Show my bookings"*
- **Backend:** `POST /api/ai-agent` parses the user message into an intent and executes it against the existing REST APIs, optionally auto-navigating the user to the relevant page.
- **Implementation:** `src/lib/ai-agent.ts` contains the intent parser + action executor (rule-based, works offline; ready for LLM plug-in). `src/components/ai/AIFloatingWidget.tsx` is the chat UI widget. `src/app/ai-agent/page.tsx` is the full-page assistant.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:push` | Push schema to DB |
| `npm run prisma:seed` | Seed sample data |
| `npm run prisma:studio` | Open Prisma Studio |
