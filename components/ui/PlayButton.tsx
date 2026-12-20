'use client';

import { Play } from 'lucide-react';
import { useAuthGate } from '@/hooks/useAuthGate';
import { cn } from '@/lib/utils';
import styles from './PlayButton.module.css';

interface PlayButtonProps {
  movieId: number;
  movieTitle: string;
  size?: 'md' | 'lg';
  variant?: 'primary' | 'glass';
  className?: string;
  label?: string;
}

/**
 * The gated "Play" action. Guests are sent to /login with a redirect back to
 * /watch/[id]; signed-in visitors go straight to the player.
 */
export function PlayButton({
  movieId,
  movieTitle,
  size = 'md',
  variant = 'primary',
  className,
  label = 'Play',
}: PlayButtonProps) {
  const { requestPlay } = useAuthGate();

  return (
    <button
      type="button"
      className={cn(styles.button, styles[variant], styles[size], className)}
      onClick={() => requestPlay(movieId)}
      aria-label={`Play ${movieTitle}`}
    >
      <Play size={size === 'lg' ? 20 : 17} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
