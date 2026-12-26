import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import styles from './StatusScreen.module.css';

interface StatusScreenProps {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Use a shorter layout for states rendered under the site navbar. */
  compact?: boolean;
  role?: 'status' | 'alert';
}

/** Centered full-page state used for 404s, errors, redirects and the player's loading screen. */
export function StatusScreen({
  icon,
  title,
  description,
  children,
  className,
  compact = false,
  role,
}: StatusScreenProps) {
  return (
    <main id="main" role={role} aria-live={role === 'status' ? 'polite' : undefined} className={cn(styles.screen, compact && styles.compact, className)}>
      {icon ? <div className={styles.icon}>{icon}</div> : null}
      <h1 className={styles.title}>{title}</h1>
      {description ? <p className={styles.description}>{description}</p> : null}
      {children ? <div className={styles.actions}>{children}</div> : null}
    </main>
  );
}

export { styles as statusScreenStyles };
