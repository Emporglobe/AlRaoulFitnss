# Alex x PhD Coach – SaaS Platform

This repository contains a starting point for merging the “Alex Fitness” and “PhD Coach” applications into a unified multi‑tenant SaaS.  
It uses [Next.js 14](https://nextjs.org/docs) (App Router) for the frontend, [Supabase](https://supabase.com/) for the database and authentication, [Prisma](https://www.prisma.io/) for data modelling, and [Stripe](https://stripe.com/) for billing.  
A Strava integration is scaffolded so clients can connect their accounts and sync activities.

## Repository structure

- `apps/web` – Next.js application (monorepo friendly).  
- `packages/prisma` – Prisma schema for database models.  
- `.env.example` – Environment variables template.  
- `turbo.json` – Example Turborepo config (optional).

Within `apps/web/app` you’ll find the major pages:

- `(dashboard)/dashboard` – user dashboard with KPIs.  
- `(dashboard)/workout` – workout builder page.  
- `(dashboard)/adjust` – recovery check page.  
- `(dashboard)/diet` – diet analysis page.  
- `(dashboard)/progress` – progress charts.  
- `(dashboard)/settings` – client settings.  
- `(integrations)/strava` – Strava connect page.  
- `api/tools/*` – deterministic functions (generatePlan, adjustPlan, dietScan, calc1rm).  
- `api/strava/oauth/*` – OAuth endpoints for Strava.

The actual implementation of logic (S3N/NSN algorithms, RAG functions, etc.) is kept minimal in this scaffold; you should add your own code in the corresponding files inside `apps/web/lib`.

## Getting started

1. Copy `.env.example` to `.env` and fill in the required keys (Supabase URL/keys, Stripe keys, Clerk/Auth.js, OpenAI, Strava).
2. Install dependencies and run the database migrations:
   ```bash
   cd apps/web
   pnpm install  # or npm install
   pnpm dlx prisma migrate dev --schema ../../packages/prisma/schema.prisma
   ```
3. Start the local development server:
   ```bash
   pnpm dev
   ```
   The app will be available at `http://localhost:3000`.

For production you can deploy `apps/web` to [Vercel](https://vercel.com/) and provision a Supabase project.  
Prisma migrations can be run at build time (`prisma migrate deploy`) and the environment variables can be configured in the Vercel dashboard.

## What’s missing?

This scaffold is intentionally light; it does **not** include a complete UI or AI integration.  
You should:

- Implement the workout builder, diet analysis and adjustment algorithms in `apps/web/lib/*.ts`.  
- Build the chat/AI layer using OpenAI function calling and your knowledge base (RAG).  
- Fill in the Strava OAuth logic by passing tokens to and from Supabase via Prisma.  
- Add authentication using Clerk or Auth.js and hook up Stripe for billing.  
- Apply your own styling (tailwind/shadcn/ui) and brand assets.

See the top‑level response in your conversation for a detailed architecture plan and the information your team should provide next.