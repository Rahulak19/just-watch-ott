'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { loginHref } from '@/lib/utils';

/**
 * The single entry point for "play this movie".
 *  - Signed in  → goes straight to /watch/[id]
 *  - Guest      → goes to /login?redirect=/watch/[id]; after signing in the
 *                 visitor lands back on the player and playback starts.
 */
export function useAuthGate() {
  const { status } = useAuth();
  const router = useRouter();

  const requestPlay = useCallback(
    (movieId: number) => {
      const target = `/watch/${movieId}`;
      if (status === 'authenticated') {
        router.push(target);
      } else {
        router.push(loginHref(target));
      }
    },
    [router, status],
  );

  const openDetails = useCallback(
    (movieId: number) => {
      router.push(`/movie/${movieId}`);
    },
    [router],
  );

  return { requestPlay, openDetails, isAuthenticated: status === 'authenticated' };
}
