import './style.css';
import { commitDevice } from './platform/device';
import { reportBoot } from './shared/boot';
import { dropSplash, failSplash, preloadArt, startSplash } from './shell/splash';

// The page commits to one device class before anything paints (design/09, D35).
commitDevice();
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
  // `?scene=drift` is the M0-05 drift scene (many moving rects), `?scene=ui` the M0-09 UI demo.
  // The default is the world demo.
  const scene = new URLSearchParams(location.search).get('scene');
  // The demo scenes have no title, so the splash goes when their code arrives. The world keeps it
  // until its title is drawn: the game reports each stage and the splash fills its bar.
  const arrived = <T>(m: T): T => {
    dropSplash();
    return m;
  };
  const failed = (): void => failSplash();
  if (scene === 'drift')
    void import('./demo/scene').then(arrived).then((m) => m.startScene(el), failed);
  else if (scene === 'ui')
    void import('./demo/ui').then(arrived).then((m) => m.startUiDemo(el), failed);
  else
    void import('./demo/world').then((m) => {
      reportBoot('code');
      return m.startWorldDemo(el);
    }, failed);
}

start();
