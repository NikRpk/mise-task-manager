import { type NextRequest } from 'next/server';
import { updateBolmsoSession } from '@bolmso/auth/next';

export async function proxy(request: NextRequest) {
  const { response } = await updateBolmsoSession(request, {
    blockBots: true,
    securityHeaders: true,
  });
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
