import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const publicKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY)?.trim();

// Supabase publishable/anon keys are intended for browsers. Database access is
// restricted by the authenticated user's JWT and the row policies in migrations.
// Never put a service-role key in a VITE_ environment variable.
export const supabase = url && publicKey
  ? createClient(url, publicKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
    })
  : null;
