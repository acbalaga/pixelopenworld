import './style.css';

// The shell: this file and the stylesheet are all the page loads up front. The game itself is a
// separate chunk, fetched at once and started when it arrives, so the page paints its splash
// before the game's code is parsed (POW-M6-38). The service worker precaches every chunk, so a
// repeat or offline launch finds it without the network.
const dropSplash = (): void => {
  document.getElementById('boot-splash')?.remove();
};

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
  // The splash is the page's own and the game draws its title over it, so it goes the moment the
  // game code has arrived, before the game's own startup (saves, title) begins.
  const arrived = <T>(m: T): T => {
    dropSplash();
    return m;
  };
  if (scene === 'drift') void import('./demo/scene').then(arrived).then((m) => m.startScene(el));
  else if (scene === 'ui') void import('./demo/ui').then(arrived).then((m) => m.startUiDemo(el));
  else void import('./demo/world').then(arrived).then((m) => m.startWorldDemo(el));
}

start();
