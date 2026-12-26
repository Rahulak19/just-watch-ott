import Link from 'next/link';
import { Logo } from './Logo';
import styles from './Footer.module.css';

const EXPLORE_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/search', label: 'Discover' },
  { href: '/search?genre=28', label: 'Action' },
  { href: '/search?genre=35', label: 'Comedy' },
  { href: '/search?genre=878', label: 'Sci-Fi' },
];

const GENRE_LINKS = [
  { href: '/search?genre=27', label: 'Horror' },
  { href: '/search?genre=10749', label: 'Romance' },
  { href: '/search?genre=16', label: 'Animation' },
  { href: '/search?genre=53', label: 'Thriller' },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandCol}>
          <Logo />
          <p className={styles.tagline}>
            A cinematic streaming demo. Browse the dashboard, sign in and press Play — every title
            opens an official Hollywood trailer.
          </p>
        </div>

        <nav className={styles.col} aria-labelledby="footer-explore">
          <h2 id="footer-explore" className={styles.heading}>
            Explore
          </h2>
          <ul className={styles.list}>
            {EXPLORE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={styles.link}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={styles.col} aria-labelledby="footer-genres">
          <h2 id="footer-genres" className={styles.heading}>
            Genres
          </h2>
          <ul className={styles.list}>
            {GENRE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={styles.link}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.col}>
          <h2 className={styles.heading}>How this demo works</h2>
          <ul className={styles.notes}>
            <li>Playback streams official trailers from YouTube.</li>
            <li>Accounts are handled by Firebase Authentication.</li>
            <li>No feature films are hosted or streamed here.</li>
          </ul>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <p>© {year} Just Watch. Portfolio demo — not a commercial streaming service.</p>
        <p>
          Movie data &amp; images from TMDB. This product uses the TMDB API but is not endorsed or
          certified by TMDB.
        </p>
      </div>
    </footer>
  );
}
