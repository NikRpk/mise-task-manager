// Browser-side Supabase client (uses the public anon key; respects RLS)
import { createBolmsoBrowserClient } from '@bolmso/auth/client';

export * from '@bolmso/auth';

let browserClient: ReturnType<typeof createBolmsoBrowserClient> | null = null;

export function createClient() {
  if (browserClient) return browserClient;
  browserClient = createBolmsoBrowserClient();
  return browserClient;
}
