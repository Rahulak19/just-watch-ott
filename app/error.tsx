'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { RotateCcw, TriangleAlert } from 'lucide-react';
import { StatusScreen } from '@/components/ui/StatusScreen';
import styles from '@/components/ui/StatusScreen.module.css';

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the error in the console for local debugging / monitoring hooks.
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      role="alert"
      icon={<TriangleAlert size={30} />}
      title="Something cut the scene short"
      description="An unexpected error interrupted this page. You can try again, or head back to the dashboard."
    >
      <button type="button" className={styles.actionPrimary} onClick={reset}>
        <RotateCcw size={17} aria-hidden="true" />
        Try again
      </button>
      <Link href="/" className={styles.actionGhost}>
        Back to home
      </Link>
    </StatusScreen>
  );
}
