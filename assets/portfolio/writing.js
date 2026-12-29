{
  const page = document.getElementById('writing');
  const find = (selector) => page.querySelector(selector);
  const view = find('#tw-view'),
    stage = find('.tw-stage'),
    source = find('.tw-original'),
    notice = find('.tw-notice');
  let loadingTimer;

  function present(entry, element, url) {
    find('.tw-context').textContent = entry.querySelector('.tw-meta').textContent;
    find('#tw-title').textContent = entry.querySelector('h3').textContent;
    source.hidden = !url;
    if (url) {
      source.href = url;
      source.target = '_blank';
      source.rel = 'noopener';
    } else {
      source.removeAttribute('href');
      source.removeAttribute('target');
      source.removeAttribute('rel');
    }
    notice.hidden = true;
    stage.replaceChildren(element);
    view.showModal();
    view.scrollTop = 0;
  }
  page.querySelectorAll('.tw-media[aria-haspopup]').forEach((button) => {
    attachViewer(button, () => {
      const image = fullFigure(button.querySelector('img'));
      present(button.closest('article'), image);
    });
  });
  // Keep the ACL recording as a normal link when opened in another tab.
  page.querySelectorAll('.tw-play').forEach((link) => {
    attachViewer(link, () => {
      const entry = link.closest('article');
      const player = document.createElement('video');
      player.controls = true;
      player.playsInline = true;
      player.poster = entry.querySelector('.tw-media img').currentSrc;
      player.setAttribute('aria-labelledby', 'tw-title');
      // Some browsers fetch the recording but never decode its first frame.
      loadingTimer = setTimeout(() => {
        if (!player.isConnected || player.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) return;
        notice.textContent = 'If playback does not start, open the recording directly.';
        notice.hidden = false;
      }, 8000);
      player.onloadeddata = () => {
        clearTimeout(loadingTimer);
        notice.hidden = true;
      };
      function play(url) {
        player.src = url;
        player.play().catch((error) => {
          if (error.name === 'NotAllowedError') player.focus();
        });
      }
      player.onerror = () => {
        if (!player.isConnected) return;
        if (player.src !== link.href) {
          play(link.href);
          return;
        }
        clearTimeout(loadingTimer);
        notice.textContent = 'The recording could not load here. Open it directly or check your connection.';
        notice.hidden = false;
      };
      present(entry, player, link.href);
      const webm = link.dataset.src;
      play(webm && player.canPlayType('video/webm; codecs="vp9, opus"') ? webm : link.href);
    });
  });
  find('.tw-tools button').onclick = () => view.close();
  view.addEventListener('close', () => {
    if (view.open) return;
    clearTimeout(loadingTimer);
    const player = stage.querySelector('video');
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    stage.replaceChildren();
  });
}
