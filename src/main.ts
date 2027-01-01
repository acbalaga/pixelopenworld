import './style.css';
import { commitDevice } from './platform/device';
import { chosenIcon, showIcon } from './platform/pwa/icon';
import { reportBoot } from './shared/boot';
import { dropSplash, failSplash, preloadArt, startSplash } from './shell/splash';

// The page commits to one device class before anything paints (design/09, D35).
commitDevice();
// Before the page has loaded, so a browser that installs the game takes the icon the player chose.
showIcon(chosenIcon());
// The splash fills by real stages, and the art downloads beside the game code (POW-M7-12). A dev page
// asks for its art its own way, so a hint there is never used and the browser complains of it.
startSplash();
if (!(import.meta.env.DEV && location.pathname.startsWith('/dev/'))) preloadArt();

// The shell: this file and the stylesheet are all the page loads up front. The game itself is a
// separate chunk, fetched at once and started when it arrives, so the page paints its splash
// before the game's code is parsed (POW-M6-38). The service worker precaches every chunk, so a
// repeat or offline launch finds it without the network.
function start(): void {
  // Dev pages exist only in dev builds. The whole branch is removed from production, which
  // tools/check-dev-absent.ts verifies.
  if (import.meta.env.DEV) {
    void import('./dev/csp').then((m) => m.installCspReporter());
    const path = location.pathname.replace(/\/+$/, '');
    // The dev pages draw their own page, so the splash must not sit over them.
    if (path.startsWith('/dev/')) dropSplash();
    if (path === '/dev/sprites') {
      void import('./dev/sprites').then((m) => m.startSpritesPage());
      return;
    }
    if (path === '/dev/map') {
      void import('./dev/map').then((m) => m.startMapPage());
      return;
    }
    if (path === '/dev/audio') {
      void import('./dev/audio').then((m) => m.startAudioPage());
      return;
    }
  }
  const el = document.getElementById('game');
  if (!(el instanceof HTMLCanvasElement)) throw new Error('canvas missing');
  void import('./game/world')
    .then((m) => {
      reportBoot('code');
      return m.startGame(el);
    })
    .catch((e: unknown) => {
      // A start that failed says so, with a reload button, and the error still reaches the console.
      failSplash();
      throw e;
    });
}

start();
