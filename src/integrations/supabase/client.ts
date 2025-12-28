
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Hardcoding credentials to ensure they are used correctly
const SUPABASE_URL = "https://lrsvusiqpuqcmwxqojew.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_aqdFW099lFQe6MACLH8Tmg_gJrCVbBm";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
});