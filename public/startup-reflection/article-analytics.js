(() => {
  if (!['www.priyaltaneja.com', 'priyaltaneja.com'].includes(location.hostname)) return;

  const measurementId = 'G-QKKB294GBV';
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag('js', new Date());
  gtag('config', measurementId);

  const googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(googleTag);

  for (const link of document.querySelectorAll('[data-article-click]')) {
    const trackClick = () => gtag('event', 'article_click_' + link.dataset.articleClick);
    link.addEventListener('click', trackClick);
    link.addEventListener('auxclick', (event) => {
      if (event.button === 1) trackClick();
    });
  }

  const minimumForegroundMs = 45_000;
  let foregroundMs = 0;
  let foregroundSince = null;
  let readTimer;
  let reachedDepth = false;

  function checkRead() {
    if (foregroundSince === null) return;

    const page = document.documentElement;
    const viewportBottom = Math.max(0, window.scrollY) + page.clientHeight;
    reachedDepth ||= viewportBottom >= page.scrollHeight * 0.75;
    if (!reachedDepth || foregroundMs + performance.now() - foregroundSince < minimumForegroundMs) return;

    gtag('event', 'article_engaged_read');
    pauseForeground();
    window.removeEventListener('focus', startForeground);
    window.removeEventListener('pageshow', startForeground);
    document.removeEventListener('visibilitychange', startForeground);
  }

  function startForeground() {
    if (document.visibilityState !== 'visible' || !document.hasFocus()) {
      pauseForeground();
      return;
    }
    if (foregroundSince !== null) return;

    foregroundSince = performance.now();
    readTimer = setTimeout(checkRead, Math.max(0, minimumForegroundMs - foregroundMs));
    window.addEventListener('scroll', checkRead, { passive: true });
    checkRead();
  }

  function pauseForeground() {
    if (foregroundSince === null) return;

    foregroundMs += performance.now() - foregroundSince;
    foregroundSince = null;
    clearTimeout(readTimer);
    window.removeEventListener('scroll', checkRead);
  }

  document.addEventListener('visibilitychange', startForeground);
  window.addEventListener('focus', startForeground);
  window.addEventListener('blur', pauseForeground);
  window.addEventListener('pagehide', pauseForeground);
  window.addEventListener('pageshow', startForeground);
  startForeground();
})();
