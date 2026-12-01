// Server-side Supabase client that reads/writes the auth session via cookies.
// Used only in the OAuth callback route to complete the PKCE code exchange.
import { createBolmsoServerClient } from '@bolmso/auth/server';

export async function createClient() {
  return createBolmsoServerClient();
}
