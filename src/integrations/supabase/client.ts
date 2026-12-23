import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Without these the food log still works; sign-in, photo scanning and chat do not. */
export const isConfigured = Boolean(url && key);

export const supabase = createClient<Database>(url || 'http://localhost:54321', key || 'not-configured');
