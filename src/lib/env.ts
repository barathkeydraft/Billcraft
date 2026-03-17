const placeholderUrl = 'https://placeholder.supabase.co';
const placeholderKey = 'placeholder-anon-key';

export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || placeholderUrl,
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || placeholderKey,
};

export function isSupabaseConfigured() {
  return (
    env.supabaseUrl !== placeholderUrl &&
    env.supabaseAnonKey !== placeholderKey
  );
}
