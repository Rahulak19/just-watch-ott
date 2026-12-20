'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn, prefersReducedMotion } from '@/lib/utils';
import type { Movie } from '@/types/tmdb';
import { MovieCard } from './MovieCard';
import styles from './ContentRow.module.css';

interface ContentRowProps {
  title: string;
  movies: Movie[];
  variant?: 'poster' | 'backdrop';
  /** Optional "Explore all" link (e.g. /search?genre=28). */
  exploreHref?: string;
  /** How many leading cards should load eagerly. */
  priorityCount?: number;
}

/** Horizontally scrollable carousel with desktop arrows and native touch swipe. */
export function ContentRow({
  title,
  movies,
  variant = 'poster',
  exploreHref,
  priorityCount = 0,
}: ContentRowProps) {
  const headingId = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateArrows);
    };

    frame = requestAnimationFrame(updateArrows);
    el.addEventListener('scroll', onScroll, { passive: true });

    const observer = new ResizeObserver(onScroll);
    observer.observe(el);

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [updateArrows, movies.length]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * el.clientWidth * 0.85,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  if (movies.length === 0) return null;

  return (
    <section className={styles.row} aria-labelledby={headingId}>
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>
          {title}
        </h2>
        {exploreHref ? (
          <Link href={exploreHref} className={styles.explore} aria-label={`Explore all ${title}`}>
            Explore all
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <div className={styles.viewport}>
        <button
          type="button"
          className={cn(styles.arrow, styles.arrowLeft)}
          onClick={() => scrollByPage(-1)}
          disabled={!canScrollLeft}
          aria-label={`Scroll ${title} left`}
          tabIndex={canScrollLeft ? 0 : -1}
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </button>

        <div
          ref={scrollerRef}
          className={cn(styles.scroller, 'noScrollbar')}
          role="group"
          aria-label={`${title} carousel`}
          tabIndex={0}
        >
          {movies.map((movie, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              variant={variant}
              priority={index < priorityCount}
            />
          ))}
        </div>

        <button
          type="button"
          className={cn(styles.arrow, styles.arrowRight)}
          onClick={() => scrollByPage(1)}
          disabled={!canScrollRight}
          aria-label={`Scroll ${title} right`}
          tabIndex={canScrollRight ? 0 : -1}
        >
          <ChevronRight size={24} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
