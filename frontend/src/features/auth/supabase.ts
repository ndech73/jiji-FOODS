import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Stays null until you add your keys, so the app does not crash
export const supabase = url && key ? createClient(url, key) : null;