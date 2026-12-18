import { createClient } from '@supabase/supabase-js';

// ==========================================
// SUPABASE PUBLIC CONFIGURATION
// ==========================================

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL;

const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// ==========================================
// VALIDATE ENVIRONMENT VARIABLES
// ==========================================

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Thiếu cấu hình Supabase.'
  );
}

// ==========================================
// CREATE SUPABASE CLIENT
// ==========================================

export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);