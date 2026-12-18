import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const isPlaceholderUrl =
  !supabaseUrl ||
  supabaseUrl.includes('your-project-id') ||
  !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl);

const isPlaceholderKey =
  !supabaseAnonKey || supabaseAnonKey.includes('your-supabase-anon');

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && !isPlaceholderUrl && !isPlaceholderKey
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const PORTFOLIO_MEDIA_BUCKET = 'portfolio-media';
