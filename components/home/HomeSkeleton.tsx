import { cn } from '@/lib/utils';
import { RowSkeleton } from '@/components/content/RowSkeleton';
import styles from './HomeSkeleton.module.css';

/** Full dashboard placeholder used for route-level loading states. */
export function HomeSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading the dashboard">
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={cn('skeleton', styles.eyebrow)} />
          <span className={cn('skeleton', styles.title)} />
          <span className={cn('skeleton', styles.titleShort)} />
          <span className={cn('skeleton', styles.line)} />
          <span className={cn('skeleton', styles.lineShort)} />
          <div className={styles.buttons}>
            <span className={cn('skeleton', styles.button)} />
            <span className={cn('skeleton', styles.button)} />
          </div>
        </div>
      </div>
      <RowSkeleton variant="backdrop" count={4} />
      <RowSkeleton count={7} />
      <span className="srOnly">Loading the dashboard…</span>
    </div>
  );
}
