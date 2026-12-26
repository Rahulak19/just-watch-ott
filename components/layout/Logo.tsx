import Link from 'next/link';
import { cn } from '@/lib/utils';
import styles from './Logo.module.css';

export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={styles.mark}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path
        d="M12.8 10.1v11.8a1 1 0 0 0 1.53.85l9.1-5.9a1 1 0 0 0 0-1.7l-9.1-5.9a1 1 0 0 0-1.53.85Z"
        fill="#1c0a04"
      />
    </svg>
  );
}

interface LogoProps {
  /** Pass null to render a non-link mark (e.g. inside another link). */
  href?: string | null;
  className?: string;
  markSize?: number;
}

export function Logo({ href = '/', className, markSize = 30 }: LogoProps) {
  const content = (
    <>
      <LogoMark size={markSize} />
      <span className={styles.word}>
        Just<span className={styles.accent}>Watch</span>
      </span>
    </>
  );

  if (!href) {
    return <span className={cn(styles.logo, className)}>{content}</span>;
  }

  return (
    <Link href={href} className={cn(styles.logo, className)} aria-label="Just Watch — home">
      {content}
    </Link>
  );
}
