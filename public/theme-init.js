/*
 * Applies the persisted theme before first paint so the page never flashes.
 * External (not inline) so the Content-Security-Policy can stay strict.
 */
(function () {
  try {
    var stored = localStorage.getItem('preferred-theme');
    var dark =
      stored === 'dark' ||
      (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0A0A0A' : '#FDFDFD');
  } catch (error) {
    /* Storage or matchMedia can be unavailable; the CSS default is fine. */
  }
})();
