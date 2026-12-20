import type { ReactNode } from 'react';

/** Re-mounts on navigation and plays a subtle fade (disabled for prefers-reduced-motion). */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="pageTransition">{children}</div>;
}
