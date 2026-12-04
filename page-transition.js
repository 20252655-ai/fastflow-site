(() => {
  const rows = 6;
  const columns = 8;
  const tileCount = rows * columns;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let navigating = false;

  function createGrid(className) {
    const grid = document.createElement('div');
    grid.className = `page-transition ${className}`;
    grid.setAttribute('aria-hidden', 'true');

    for (let index = 0; index < tileCount; index += 1) {
      const tile = document.createElement('span');
      tile.className = 'page-transition__tile';
      tile.style.setProperty('--tile-delay', `${index * 6}ms`);
      grid.appendChild(tile);
    }

    document.body.appendChild(grid);
    return grid;
  }

  function revealIncomingPage() {
    let destination;
    try {
      destination = sessionStorage.getItem('fastflow-page-transition');
      sessionStorage.removeItem('fastflow-page-transition');
    } catch {
      return;
    }

    if (!destination || reducedMotion.matches) return;

    const target = new URL(destination, location.href);
    if (target.pathname !== location.pathname || target.search !== location.search) return;

    const grid = createGrid('page-transition--reveal');
    let finished = 0;
    const fallbackTimer = window.setTimeout(() => grid.remove(), 900);
    grid.addEventListener('animationend', event => {
      if (event.animationName !== 'page-tile-reveal') return;
      finished += 1;
      if (finished === tileCount) {
        window.clearTimeout(fallbackTimer);
        grid.remove();
      }
    });
  }

  function handleNavigation(event) {
    if (navigating || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) return;

    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin) return;

    const current = new URL(location.href);
    if (destination.pathname === current.pathname && destination.search === current.search) return;

    event.preventDefault();
    navigating = true;
    try {
      sessionStorage.setItem('fastflow-page-transition', destination.href);
    } catch {
      location.assign(destination.href);
      return;
    }

    const grid = createGrid('page-transition--cover');
    let finished = 0;
    const fallbackTimer = window.setTimeout(() => location.assign(destination.href), 900);
    grid.addEventListener('animationend', animationEvent => {
      if (animationEvent.animationName !== 'page-tile-cover') return;
      finished += 1;
      if (finished === tileCount) {
        window.clearTimeout(fallbackTimer);
        location.assign(destination.href);
      }
    });
  }

  if (document.body) {
    revealIncomingPage();
    document.addEventListener('click', handleNavigation);
  }
})();
