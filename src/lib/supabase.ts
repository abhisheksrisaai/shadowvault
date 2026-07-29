import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

const hasConfig = !!supabaseUrl && !!supabaseAnonKey;

const supabase = hasConfig
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

if (!hasConfig) {
  console.warn("[supabase] Not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env");
}

export { supabase, hasConfig };
