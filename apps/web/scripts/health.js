// scripts/health.js
// Node 18+. Loads .env.local, then calls Supabase REST to confirm keys work.
require('dotenv').config({ path: process.env.DOTENV_CONFIG_PATH || '.env.local' });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

(async () => {
  console.log('--- HEALTH CHECK ---');

  if (!url || !anon) {
    console.error('FAIL: Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
    process.exit(1);
  } else {
    console.log('ENV: Supabase URL and Anon Key are present');
  }

  try {
    const r = await fetch(`${url}/rest/v1/clients?select=id&limit=1`, {
      headers: { apikey: anon, Authorization: `Bearer ${anon}` }
    });
    if (!r.ok) {
      console.error(`FAIL: Supabase REST responded ${r.status} ${r.statusText}`);
      process.exit(1);
    }
    console.log('Supabase REST: OK');
  } catch (e) {
    console.error('FAIL: Could not reach Supabase REST:', e.message || e);
    process.exit(1);
  }

  console.log('HEALTH: PASS');
})();
