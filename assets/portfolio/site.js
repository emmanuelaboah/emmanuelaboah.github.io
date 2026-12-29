// Without scripting, the trigger links to the same navigation at the foot of the page.
function setupMenu() {
  if (!window.HTMLDialogElement) return;
  const menu = document.getElementById('menu');
  const toggle = document.getElementById('toggle');
  const close = menu.querySelector('.close');
  const drawer = document.createElement('dialog');
  drawer.id = 'drawer';
  drawer.setAttribute('aria-label', 'Site menu');
  menu.before(drawer);
  drawer.append(menu);
  close.hidden = false;
  toggle.setAttribute('aria-haspopup', 'dialog');
  toggle.setAttribute('aria-controls', 'drawer');
  toggle.setAttribute('aria-expanded', 'false');
  function show() {
    drawer.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    menu.querySelector('.inner').scrollTop = 0;
    menu.querySelector('a').focus({ preventScroll: true });
  }
  toggle.addEventListener('click', (event) => {
    event.preventDefault();
    show();
  });
  close.addEventListener('click', () => drawer.close());
  drawer.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    if (location.hash === '#menu') history.replaceState(null, '', location.pathname + location.search);
  });
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) drawer.close();
  });
  if (location.hash === '#menu') show();
}

// The last heading may never reach the sticky bar on tall screens.
function trackSections(nav) {
  const pairs = Array.from(nav.querySelectorAll('a'), (a) => [a, document.querySelector(a.hash)]);
  const header = nav.parentElement;
  const reports = document.getElementById('reports');
  let frame;
  function update() {
    frame = 0;
    const edge = header.getBoundingClientRect().bottom;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let current = pairs[0][0];
    for (const [link, section] of pairs) {
      const top = section.getBoundingClientRect().top;
      if (top <= edge + 10 || (atEnd && scrollY > 10 && top < innerHeight)) current = link;
    }
    const target = document.querySelector('main :target');
    if (atEnd && target && target.getBoundingClientRect().top >= edge - 2) {
      const selected = pairs.find(([, section]) => section.contains(target));
      if (selected) current = selected[0];
    }
    if (reports && reports.getBoundingClientRect().top <= edge + 10) current = null;
    for (const [link] of pairs) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  for (const event of ['scroll', 'resize', 'pageshow', 'hashchange'])
    window.addEventListener(event, refresh, { passive: true });
  document.addEventListener('toggle', refresh, true);
  refresh();
}

// Keep normal links for downloads, new tabs and browsers without dialogs.
function attachViewer(link, show) {
  if (!window.HTMLDialogElement) return;
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show();
  });
}
function fullFigure(node) {
  const copy = node.cloneNode(true);
  const images = copy.matches('img') ? [copy] : copy.querySelectorAll('img');
  for (const img of images) {
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.loading = 'eager';
  }
  return copy;
}

// Older section pages linked directly to fields in the former contact form.
function followContactBookmark() {
  if (['#name', '#email', '#message'].includes(location.hash)) location.replace('#footer');
}
if (!document.getElementById('home')) {
  followContactBookmark();
  window.addEventListener('hashchange', followContactBookmark);
}

setupMenu();
document.querySelectorAll('main nav').forEach(trackSections);
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  });
  const dismiss = () => {
    if (dialog.open) dialog.close();
  };
  window.addEventListener('hashchange', dismiss);
  window.addEventListener('pagehide', dismiss);
}
