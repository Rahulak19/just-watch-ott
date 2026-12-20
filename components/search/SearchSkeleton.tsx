import { cn } from '@/lib/utils';
import styles from './SearchSkeleton.module.css';

/** Route-level loading placeholder for /search. */
export function SearchSkeleton() {
  return (
    <div className={styles.page} role="status" aria-busy="true" aria-label="Loading search">
      <span className={cn('skeleton', styles.eyebrow)} />
      <span className={cn('skeleton', styles.title)} />
      <span className={cn('skeleton', styles.lede)} />
      <span className={cn('skeleton', styles.field)} />
      <div className={styles.chips} aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} className={cn('skeleton', styles.chip)} />
        ))}
      </div>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index} className={styles.cell}>
            <span className={cn('skeleton', styles.art)} />
            <span className={cn('skeleton', styles.line)} />
            <span className={cn('skeleton', styles.lineShort)} />
          </div>
        ))}
      </div>
      <span className="srOnly">Loading search…</span>
    </div>
  );
}
