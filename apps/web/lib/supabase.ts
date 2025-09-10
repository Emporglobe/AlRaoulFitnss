import { createClient } from '@supabase/supabase-js';

// Create a Supabase client using the public URL and anon key from environment variables.
// These are safe to expose in the browser because row level security policies protect your data.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
