const read = (name: string, value: string | undefined) => {
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

export const env = {
  apiUrl: read('VITE_API_URL', import.meta.env.VITE_API_URL),
  supabaseUrl: read('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL),
  supabaseKey: read('VITE_SUPABASE_PUBLISHABLE_KEY', import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY),
};
