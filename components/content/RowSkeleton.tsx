import { cn } from '@/lib/utils';
import styles from './RowSkeleton.module.css';

interface RowSkeletonProps {
  title?: string;
  variant?: 'poster' | 'backdrop';
  count?: number;
}

/** Placeholder shown while a row (or the whole dashboard) is loading. */
export function RowSkeleton({ title, variant = 'poster', count = 7 }: RowSkeletonProps) {
  return (
    <section
      className={cn(styles.row, variant === 'backdrop' && styles.backdrop)}
      aria-hidden="true"
      data-skeleton="row"
    >
      <div className={styles.head}>
        {title ? (
          <h2 className={styles.title}>{title}</h2>
        ) : (
          <span className={cn('skeleton', styles.titleBar)} />
        )}
      </div>
      <div className={styles.scroller}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={styles.card}>
            <div className={cn('skeleton', styles.art)} />
            <div className={cn('skeleton', styles.line)} />
            <div className={cn('skeleton', styles.lineShort)} />
          </div>
        ))}
      </div>
    </section>
  );
}
