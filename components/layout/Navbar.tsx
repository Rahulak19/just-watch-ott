'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { ArrowUpRight, LogIn, LogOut, Menu, Search, X } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/search', label: 'Discover' },
  { href: '/search?genre=28', label: 'Action' },
  { href: '/search?genre=35', label: 'Comedy' },
];

function initialsFor(name: string | null, email: string | null): string {
  const source = (name || email || '?').trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, signOutUser } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isHome = pathname === '/';

  // Transparent over the hero, frosted glass once the page scrolls or on inner pages.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 24));
    };
    frame = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Lock page scroll while the mobile drawer is open.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  // Focus the close button when the drawer opens.
  useEffect(() => {
    if (menuOpen) closeButtonRef.current?.focus();
  }, [menuOpen]);

  // Escape closes any open layer.
  useEffect(() => {
    if (!menuOpen && !profileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
      setProfileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, profileOpen]);

  // Click/tap outside closes the profile menu.
  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [profileOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const submitSearch = (event: FormEvent<HTMLFormElement>, closeDrawer = false) => {
    event.preventDefault();
    const q = query.trim();
    setQuery('');
    if (closeDrawer) setMenuOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOutUser();
      setProfileOpen(false);
      setMenuOpen(false);
    } catch {
      // The provider clears local state even if the network call fails; nothing else to do here.
    } finally {
      setSigningOut(false);
    }
  };

  const initials = user ? initialsFor(user.displayName, user.email) : '';
  const solid = scrolled || !isHome || menuOpen;

  return (
    <>
      <header className={cn(styles.header, solid && styles.solid)}>
        <div className={styles.inner}>
          <Logo />

          <nav className={styles.links} aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active = link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(styles.link, active && styles.linkActive)}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.actions}>
            <form className={styles.search} role="search" onSubmit={(event) => submitSearch(event)}>
              <Search size={17} aria-hidden="true" />
              <input
                className={styles.searchInput}
                type="search"
                name="q"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search movies"
                aria-label="Search movies"
                autoComplete="off"
                enterKeyHint="search"
              />
            </form>

            <Link href="/search" className={cn(styles.iconBtn, styles.searchBtn)} aria-label="Search movies">
              <Search size={19} aria-hidden="true" />
            </Link>

            {status === 'loading' ? (
              <span className={styles.avatarSkeleton} aria-hidden="true" />
            ) : user ? (
              <div className={styles.profile} ref={profileRef}>
                <button
                  type="button"
                  className={styles.avatarBtn}
                  aria-haspopup="true"
                  aria-expanded={profileOpen}
                  aria-controls="profile-popover"
                  aria-label={`Account menu for ${user.email ?? 'signed-in user'}`}
                  onClick={() => setProfileOpen((open) => !open)}
                >
                  <span className={styles.avatar} aria-hidden="true">
                    {initials}
                  </span>
                </button>

                {profileOpen ? (
                  <div id="profile-popover" className={styles.profileMenu}>
                    <div className={styles.profileHead}>
                      <span className={styles.avatar} aria-hidden="true">
                        {initials}
                      </span>
                      <div className={styles.profileText}>
                        <p className={styles.profileName}>{user.displayName || 'Signed in'}</p>
                        <p className={styles.profileEmail}>{user.email}</p>
                      </div>
                    </div>
                    <Link href="/" className={styles.menuItem} onClick={() => setProfileOpen(false)}>
                      <ArrowUpRight size={16} aria-hidden="true" />
                      Browse dashboard
                    </Link>
                    <button
                      type="button"
                      className={styles.menuItem}
                      onClick={handleSignOut}
                      disabled={signingOut}
                    >
                      <LogOut size={16} aria-hidden="true" />
                      {signingOut ? 'Signing out…' : 'Logout'}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link href="/login" className={styles.loginBtn} aria-label="Login or create an account">
                <LogIn size={17} aria-hidden="true" />
                <span className={styles.loginLabel}>Login</span>
              </Link>
            )}

            <button
              type="button"
              ref={menuButtonRef}
              className={cn(styles.iconBtn, styles.menuBtn)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className={styles.menuLayer}>
          <button
            type="button"
            className={styles.backdrop}
            aria-label="Close menu"
            tabIndex={-1}
            onClick={closeMenu}
          />
          <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" className={styles.drawer}>
            <div className={styles.drawerHead}>
              <Logo href={null} />
              <button
                type="button"
                ref={closeButtonRef}
                className={styles.iconBtn}
                aria-label="Close menu"
                onClick={closeMenu}
              >
                <X size={21} aria-hidden="true" />
              </button>
            </div>

            <form className={styles.drawerForm} role="search" onSubmit={(event) => submitSearch(event, true)}>
              <Search size={18} aria-hidden="true" />
              <input
                className={styles.searchInput}
                type="search"
                name="q"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search movies"
                aria-label="Search movies"
                autoComplete="off"
                enterKeyHint="search"
              />
            </form>

            <nav className={styles.drawerNav} aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={styles.drawerLink} onClick={closeMenu}>
                  {link.label}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              ))}
            </nav>

            <div className={styles.drawerFooter}>
              {user ? (
                <>
                  <div className={styles.accountCard}>
                    <span className={styles.avatar} aria-hidden="true">
                      {initials}
                    </span>
                    <div className={styles.profileText}>
                      <p className={styles.profileName}>{user.displayName || 'Signed in'}</p>
                      <p className={styles.profileEmail}>{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={cn(styles.drawerAction, styles.drawerSecondary)}
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <LogOut size={18} aria-hidden="true" />
                    {signingOut ? 'Signing out…' : 'Logout'}
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className={cn(styles.drawerAction, styles.drawerPrimary)} onClick={closeMenu}>
                    <LogIn size={18} aria-hidden="true" />
                    Login
                  </Link>
                  <Link
                    href="/login?mode=signup"
                    className={cn(styles.drawerAction, styles.drawerSecondary)}
                    onClick={closeMenu}
                  >
                    Create an account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
