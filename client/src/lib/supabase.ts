import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase credentials in environment variables");
}

export const supabase = createClient(
  supabaseUrl || 'http://localhost:54321', // Fallback for local dev if missing
  supabaseAnonKey || 'public-anon-key'
);
