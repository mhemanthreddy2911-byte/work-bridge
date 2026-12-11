# WorkBridge — Skill-First Work & Hiring Platform

A full-stack, mobile-responsive platform connecting daily wage workers, skilled tradespeople, and job seekers with hirers. Features visual skill portfolios, Profile ID–based private calling/chat, escrow-protected digital wallets, and dual-mode hiring (Get Work / Give Work).

## Tech Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL with Prisma, email + password sign-in with an httpOnly JWT cookie.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill it in
3. `npx prisma db push` then `npm run prisma:seed` (the seed **deletes all existing data** first)
4. `npm run dev`

## Deploy (Vercel)

Set `DATABASE_URL`, `DIRECT_URL` and `JWT_SECRET`. `vercel.json` creates or updates the tables during the build.

## Demo accounts

Password `Demo@1234`: `ramesh@workbridge.local` (worker), `hirer1@workbridge.local` (hirer).

## How a booking works

A worker applies (pending). The hirer accepts, which locks the wage in escrow, then marks the work done, which pays the worker. A hirer can also hire a worker directly. Both can then rate each other.

## Not built

Live voice calls, real payments and bank linking, email verification, password reset, file storage for videos, and sign-in rate limiting. Wallet money is play money.
