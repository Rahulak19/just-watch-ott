import Link from 'next/link';
import { Compass, Home, Search } from 'lucide-react';
import { StatusScreen } from '@/components/ui/StatusScreen';
import styles from '@/components/ui/StatusScreen.module.css';

export default function NotFound() {
  return (
    <StatusScreen
      icon={<Compass size={32} />}
      title="This scene isn’t in the script"
      description="The page you were looking for doesn’t exist, or the title may have been removed from the catalogue. Let’s get you back to something good."
    >
      <Link href="/" className={styles.actionPrimary}>
        <Home size={17} aria-hidden="true" />
        Back to dashboard
      </Link>
      <Link href="/search" className={styles.actionGhost}>
        <Search size={17} aria-hidden="true" />
        Search movies
      </Link>
    </StatusScreen>
  );
}
