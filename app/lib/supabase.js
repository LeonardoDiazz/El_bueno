// Supabase Client Configuration for DIGITAL CORE
import { createClient } from '@supabase/supabase-js';
// Environment variables - these should be set in your environment
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
// Check if Supabase is configured
export const isSupabaseConfigured = () => {
    return Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl !== '' && supabaseAnonKey !== '');
};
// Create a single supabase client for interacting with your database
// Only create client if credentials are provided
let supabaseInstance = null;
if (isSupabaseConfigured()) {
    try {
        supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
            },
            realtime: {
                params: {
                    eventsPerSecond: 10
                }
            }
        });
    }
    catch (error) {
        console.warn('Failed to initialize Supabase client:', error);
        supabaseInstance = null;
    }
}
export const supabase = supabaseInstance;
// Database table names
export const TABLES = {
    RESOURCES: 'resources',
    REQUESTS: 'requests',
    USERS: 'users',
    AUDIT_LOG: 'audit_log'
};
