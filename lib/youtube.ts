/** Loads the YouTube IFrame Player API once, on demand (client only). */

const SCRIPT_ID = 'youtube-iframe-api';
const TIMEOUT_MS = 12_000;

let apiPromise: Promise<YTNamespace> | null = null;

function removeScript(): void {
  document.getElementById(SCRIPT_ID)?.remove();
}

export function loadYouTubeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('The YouTube player can only load in the browser.'));
  }

  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    let settled = false;

    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      apiPromise = null;
      removeScript();
      reject(new Error(message));
    };

    const succeed = () => {
      if (settled) return;
      if (!window.YT?.Player) {
        fail('The YouTube player did not initialise.');
        return;
      }
      settled = true;
      window.clearTimeout(timer);
      resolve(window.YT);
    };

    const timer = window.setTimeout(() => fail('The YouTube player took too long to load.'), TIMEOUT_MS);

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      succeed();
    };

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = SCRIPT_ID;
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => fail('The YouTube player could not be downloaded.');
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}
