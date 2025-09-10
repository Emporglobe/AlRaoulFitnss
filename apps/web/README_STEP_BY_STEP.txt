
FITNESS PRO — FIX PACK v2 (NO DECORATORS ERROR)

1) Copy the folder:
   fitness-fix-pack-v2\apps\web
   into your project:
   C:\Users\Adrian\alex-phd-saas\apps\web
   (overwrite files when Windows asks)

2) Create file (if not exists):
   C:\Users\Adrian\alex-phd-saas\apps\web\.env.local
   Paste your real keys. Minimum example:

   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   OPENAI_API_KEY=sk-...yourKey...
   OPENAI_MODEL=gpt-4o-mini
   NEXT_PUBLIC_SUPABASE_URL=https://nmbbvnertzhuyrlvvujw.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...yourAnon...
   STRIPE_SECRET_KEY=sk_test_...orLive...
   # optional now:
   NEXT_PUBLIC_STRIPE_PRICE_FREE=price_...
   NEXT_PUBLIC_STRIPE_PRICE_PRO=price_...
   NEXT_PUBLIC_STRIPE_PRICE_BUSINESS=price_...
   STRAVA_CLIENT_ID=165265
   STRAVA_CLIENT_SECRET=yourSecret

3) Install and test:
   Open CMD (not PowerShell) and run:
     cd C:\Users\Adrian\alex-phd-saas\apps\web
     npm install
     npm run health

   You should see:
   - OpenAI: OK
   - Supabase: OK
   - Stripe: OK

4) Create database tables in Supabase:
   In Supabase -> SQL Editor -> paste the file:
     supabase/schema.sql
   Run it. You will see the tables and one demo client.

5) Run the app:
     npm run dev
   Open http://localhost:3000

6) Deploy to Vercel later:
   - Root Directory: apps/web
   - Set all environment variables in Vercel
   - Update NEXT_PUBLIC_SITE_URL to your https://...vercel.app URL
