// R42: a piece of the page that cannot be downloaded must never take the page down with it. Before this, losing the
// connection while the lower sections were still loading made the whole page go blank behind the "You are offline" card.
// stay() waits for the connection to come back and tries again, so what is already on screen stays there.
export function stay<M>(load: () => Promise<M>): () => Promise<M> {
  return () => new Promise<M>((ok, no) => {
    let n = 0;
    const go = () => load().then(ok, (e) => {
      const m = String((e && (e as Error).name) || '') + String((e && (e as Error).message) || e);
      // a real fault inside the module (not a download problem) must stay visible to the error page
      if (!/chunk|fetch|import|network|load/i.test(m) && navigator.onLine) { no(e); return; }
      n += 1;
      if (navigator.onLine) { if (n > 6) { no(e); return; } window.setTimeout(go, Math.min(8000, 600 * 2 ** (n - 1))); return; }
      window.addEventListener('online', () => window.setTimeout(go, 400), { once: true });
    });
    go();
  });
}
