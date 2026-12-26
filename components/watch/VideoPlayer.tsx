'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LoaderCircle,
  Maximize,
  Minimize,
  Play,
  RotateCcw,
  Shuffle,
  TriangleAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { pickRandomDemoVideo, rememberDemoVideo, type DemoVideo } from '@/lib/demoVideos';
import { cn } from '@/lib/utils';
import { loadYouTubeApi } from '@/lib/youtube';
import styles from './VideoPlayer.module.css';

type PlaybackStatus = 'loading' | 'playing' | 'paused' | 'ended' | 'blocked' | 'switching' | 'error';

/** Total videos tried (including the first) before showing the friendly error. */
const MAX_VIDEO_ATTEMPTS = 3;
/** If playback hasn't started this long after the player is ready, offer a tap-to-play overlay. */
const AUTOPLAY_WATCHDOG_MS = 6000;
const YT_HOST = 'https://www.youtube-nocookie.com';

interface VideoPlayerProps {
  movieTitle: string;
  onVideoChange?: (video: DemoVideo) => void;
}

/**
 * Demo player: streams a random verified official trailer from the
 * lib/demoVideos.ts playlist through the YouTube IFrame API (privacy-enhanced
 * youtube-nocookie.com host). Starts muted so autoplay is allowed; if the
 * browser still blocks playback a "Tap to play" overlay appears. Embed errors
 * or unplayable videos transparently fail over to another trailer.
 */
export function VideoPlayer({ movieTitle, onVideoChange }: VideoPlayerProps) {
  const [video, setVideo] = useState<DemoVideo>(() => pickRandomDemoVideo());
  const [status, setStatus] = useState<PlaybackStatus>('loading');
  const [muted, setMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenAvailable] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenEnabled),
  );

  const shellRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const attemptsRef = useRef(0);

  // Persist the pick (so refreshing never repeats the same trailer) and let the
  // parent show the trailer caption.
  useEffect(() => {
    rememberDemoVideo(video.id);
    onVideoChange?.(video);
  }, [onVideoChange, video]);

  // Track browser fullscreen so the fullscreen/exit icon stays in sync.
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Create a fresh YouTube player whenever the chosen trailer changes.
  useEffect(() => {
    const videoId = video.id;
    let disposed = false;
    let player: YTPlayer | null = null;
    let watchdog: number | undefined;

    const clearWatchdog = () => {
      if (watchdog !== undefined) {
        window.clearTimeout(watchdog);
        watchdog = undefined;
      }
    };

    const failOver = () => {
      if (disposed) return;
      clearWatchdog();
      attemptsRef.current += 1;
      if (attemptsRef.current < MAX_VIDEO_ATTEMPTS) {
        const next = pickRandomDemoVideo(videoId);
        setStatus('switching');
        setVideo(next);
      } else {
        setStatus('error');
      }
    };

    loadYouTubeApi()
      .then((YT) => {
        if (disposed) return;
        const wrapper = mountRef.current;
        if (!wrapper) return;

        // YT.Player replaces the element it is given with an iframe, so hand it
        // a fresh child each time the effect runs.
        const host = document.createElement('div');
        wrapper.replaceChildren(host);

        player = new YT.Player(host, {
          host: YT_HOST,
          width: '100%',
          height: '100%',
          videoId,
          playerVars: {
            autoplay: 1,
            mute: 1,
            playsinline: 1,
            controls: 1,
            rel: 0,
            modestbranding: 1,
            enablejsapi: 1,
            fs: 1,
            iv_load_policy: 3,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (disposed) return;
              playerRef.current = event.target;
              try {
                event.target.mute();
                event.target.playVideo();
              } catch {
                // If the API refuses to play now, the watchdog below offers a manual tap.
              }
              watchdog = window.setTimeout(() => {
                if (disposed) return;
                let state = -1;
                try {
                  state = event.target.getPlayerState();
                } catch {
                  // Treat an unreadable state as "not playing".
                }
                const YTState = window.YT?.PlayerState;
                if (!YTState || (state !== YTState.PLAYING && state !== YTState.BUFFERING)) {
                  setStatus((previous) => (previous === 'loading' ? 'blocked' : previous));
                }
              }, AUTOPLAY_WATCHDOG_MS);
            },
            onStateChange: (event) => {
              if (disposed) return;
              const YTState = window.YT?.PlayerState;
              if (!YTState) return;
              if (event.data === YTState.PLAYING) {
                clearWatchdog();
                setStatus('playing');
              } else if (event.data === YTState.ENDED) {
                clearWatchdog();
                setStatus('ended');
              } else if (event.data === YTState.PAUSED) {
                // A pause before playback ever started usually means autoplay was blocked.
                setStatus((previous) => (previous === 'loading' ? 'blocked' : 'paused'));
              }
            },
            onAutoplayBlocked: () => {
              if (disposed) return;
              clearWatchdog();
              setStatus('blocked');
            },
            onError: () => {
              failOver();
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        // The IFrame API script itself could not be loaded (offline / blocked).
        if (disposed) return;
        setStatus('error');
      });

    return () => {
      disposed = true;
      clearWatchdog();
      const current = player;
      player = null;
      playerRef.current = null;
      try {
        current?.destroy();
      } catch {
        // The iframe may already be detached (e.g. during fast navigation).
      }
    };
  }, [video.id]);

  const loadAnotherVideo = useCallback(() => {
    attemptsRef.current = 0;
    setStatus('switching');
    setVideo((current) => pickRandomDemoVideo(current.id));
  }, []);

  const retryAfterError = () => {
    attemptsRef.current = 0;
    setStatus('loading');
    setVideo((current) => pickRandomDemoVideo(current.id));
  };

  // User gesture: browsers always allow playback with sound after a tap/click.
  const startManually = () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      player.unMute();
      player.playVideo();
    } catch {
      // The state callbacks will report back; the overlay stays until then.
    }
    setMuted(false);
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (muted) {
        player.unMute();
        setMuted(false);
      } else {
        player.mute();
        setMuted(true);
      }
    } catch {
      // Player not ready yet.
    }
  };

  const replay = () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      player.seekTo(0, true);
      player.playVideo();
      setStatus('loading');
    } catch {
      // Ignore; the overlay remains if replay fails.
    }
  };

  const toggleFullscreen = async () => {
    const shell = shellRef.current;
    if (!shell) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await shell.requestFullscreen();
    } catch {
      // Fullscreen can be rejected by the browser (permissions / iOS limitations).
    }
  };

  const showPassiveOverlay = status === 'loading' || status === 'switching';
  const controlsDisabled = status === 'loading' || status === 'switching' || status === 'error';

  return (
    <div ref={shellRef} className={styles.shell}>
      <div className={styles.stage} aria-label={`Trailer player for ${movieTitle}`}>
        <div ref={mountRef} className={styles.mount} />

        {showPassiveOverlay ? (
          <div className={cn(styles.overlay, styles.overlayPassive)} role="status" aria-live="polite">
            <LoaderCircle size={38} className={styles.spinner} aria-hidden="true" />
            <p className={styles.overlayTitle}>
              {status === 'switching' ? 'That trailer didn’t load — finding another one…' : 'Loading official trailer…'}
            </p>
            <p className={styles.overlayText}>Picking something great from our verified studio playlist.</p>
          </div>
        ) : null}

        {status === 'blocked' ? (
          <div className={styles.overlay} role="status" aria-live="polite">
            <button type="button" className={styles.bigPlay} onClick={startManually} aria-label="Tap to play trailer">
              <Play size={34} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            </button>
            <p className={styles.overlayTitle}>Tap to play</p>
            <p className={styles.overlayText}>Your browser paused autoplay — press play to start the trailer with sound.</p>
          </div>
        ) : null}

        {status === 'ended' ? (
          <div className={styles.overlay} role="group" aria-label="Trailer finished">
            <p className={styles.overlayTitle}>Trailer finished</p>
            <p className={styles.overlayText}>Enjoyed that? Watch it again or roll a different official trailer.</p>
            <div className={styles.overlayActions}>
              <button type="button" className={styles.overlayBtn} onClick={replay}>
                <RotateCcw size={17} aria-hidden="true" />
                Play again
              </button>
              <button type="button" className={styles.overlayBtnPrimary} onClick={loadAnotherVideo}>
                <Shuffle size={17} aria-hidden="true" />
                Next trailer
              </button>
            </div>
          </div>
        ) : null}

        {status === 'error' ? (
          <div className={styles.overlay} role="alert">
            <span className={styles.errorIcon} aria-hidden="true">
              <TriangleAlert size={28} />
            </span>
            <p className={styles.overlayTitle}>We couldn’t play that trailer</p>
            <p className={styles.overlayText}>
              YouTube didn’t load properly. Check your connection or any content blockers, then try another
              official trailer.
            </p>
            <div className={styles.overlayActions}>
              <button type="button" className={styles.overlayBtnPrimary} onClick={retryAfterError}>
                <RotateCcw size={17} aria-hidden="true" />
                Try another trailer
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className={styles.controls} role="group" aria-label="Player controls">
        <div className={styles.controlGroup}>
          <button
            type="button"
            className={cn(styles.ctrlBtn, styles.iconOnly)}
            onClick={toggleMute}
            aria-label={muted ? 'Unmute trailer' : 'Mute trailer'}
            aria-pressed={muted}
            title={muted ? 'Unmute' : 'Mute'}
            disabled={controlsDisabled}
          >
            {muted ? <VolumeX size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
          </button>
          <span className={styles.hint} aria-hidden="true">
            {muted ? 'Muted · tap to unmute' : 'Sound on'}
          </span>
        </div>

        <div className={styles.controlGroup}>
          <button type="button" className={styles.ctrlBtn} onClick={loadAnotherVideo}>
            <Shuffle size={17} aria-hidden="true" />
            <span>New trailer</span>
          </button>
          {fullscreenAvailable ? (
            <button
              type="button"
              className={cn(styles.ctrlBtn, styles.iconOnly)}
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize size={19} aria-hidden="true" /> : <Maximize size={19} aria-hidden="true" />}
            </button>
          ) : null}
        </div>
      </div>

      <p className="srOnly" role="status" aria-live="polite">
        {status === 'playing'
          ? `Now playing ${video.title} by ${video.studio}`
          : status === 'error'
            ? 'Playback failed'
            : ''}
      </p>
    </div>
  );
}
