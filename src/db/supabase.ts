
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Persist session in localStorage so users stay logged in across tabs/refreshes
    persistSession: true,
    autoRefreshToken: true,
    // Detect session from URL hash on OAuth/magic-link redirects
    detectSessionInUrl: true,
  },
  realtime: {
    // Reduce realtime reconnect chatter — back off up to 10 s
    params: { eventsPerSecond: 10 },
  },
  global: {
    // Add a 15-second timeout on every fetch — prevents silent hangs on slow connections
    fetch: (url, options) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15_000);
      return fetch(url, { ...options, signal: ctrl.signal }).finally(() =>
        clearTimeout(timer)
      );
    },
  },
});
            