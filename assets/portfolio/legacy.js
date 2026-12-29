// Historical homepages used fragment links instead of separate documents.
// Only route known names. Never treat a fragment as a destination URL.
(() => {
  const destinations = new Map([
    ['one', 'intro.html'],
    ['about', 'intro.html'],
    ['nine', 'intro.html'],
    ['two', 'index.html#sections'],
    ['three', 'projects.html#ml'],
    ['data_science', 'projects.html#ml'],
    ['ai', 'projects.html#ml'],
    ['ml', 'projects.html#ml'],
    ['projects', 'projects.html'],
    ['four', 'projects.html#hardware'],
    ['hardware', 'projects.html#hardware'],
    ['five', 'research.html'],
    ['research', 'research.html'],
    ['publications', 'research.html#publications'],
    ['patents', 'research.html#patents'],
    ['reports', 'research.html#reports'],
    ['six', 'projects.html#systems'],
    ['software', 'projects.html#systems'],
    ['code', 'projects.html#systems'],
    ['systems', 'projects.html#systems'],
    ['seven', 'work.html'],
    ['work', 'work.html'],
    ['experience', 'work.html'],
    ['industry', 'work.html#industry'],
    ['education', 'work.html#education'],
    ['eight', 'honors.html'],
    ['awards', 'honors.html'],
    ['achievements', 'honors.html'],
    ['honors', 'honors.html'],
    ['writing', 'writing.html'],
    ['talks', 'writing.html#talks'],
    ['articles', 'writing.html#articles'],
    ['footer', 'index.html#footer'],
    ['contact', 'index.html#footer'],
    ['name', 'index.html#footer'],
    ['email', 'index.html#footer'],
    ['message', 'index.html#footer'],
  ]);
  const fallback = document.querySelector('a[data-destination]');
  const root = new URL('../../', document.currentScript.src);
  function followBookmark() {
    const key = location.hash.slice(1);
    if (!fallback && document.getElementById(key)) return;
    const target = destinations.get(key);
    if (target) location.replace(new URL(target, root).href);
    else if (fallback) location.replace(fallback.href);
  }
  followBookmark();
  window.addEventListener('hashchange', followBookmark);
})();
