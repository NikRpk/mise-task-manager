// Handles the redirect back from Supabase after a Google OAuth sign-in.
// Exchanges the `code` query param for a session and stores it in cookies,
// which the browser Supabase client (also cookie-based) then picks up.
import { type NextRequest } from 'next/server';
import { handleBolmsoAuthCallback } from '@bolmso/auth/server';

export async function GET(request: NextRequest) {
  return handleBolmsoAuthCallback(request, { defaultNext: '/' });
}
