{
  const dialog = document.getElementById('paper-view');
  const find = (q) => dialog.querySelector(q);
  const scroller = find('.fig-scroll'),
    zoom = find('.zoom');
  let figures = [],
    index = 0;
  function setZoom(on) {
    scroller.classList.toggle('magnified', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? 'Fit to screen' : 'Zoom in';
    scroller.scrollTop = 0;
    scroller.scrollLeft = 0;
  }
  function display(i) {
    index = (i + figures.length) % figures.length;
    const frame = fullFigure(figures[index]);
    const image = frame.querySelector('img');
    find('.fig-count').textContent = index + 1 + ' / ' + figures.length;
    find('.fig-pager').hidden = figures.length < 2;
    find('.fig-link').href = frame.dataset.src;
    find('.fig-link span').textContent = frame.dataset.label;
    find('.fig-caption').textContent = image.alt;
    scroller.replaceChildren(frame);
    setZoom(false);
  }
  document.querySelectorAll('#research [data-open]').forEach((button) => {
    attachViewer(button, () => {
      const row = button.closest('.paper');
      figures = [
        button.querySelector('.paper-frame'),
        ...row.querySelector('template.sources').content.querySelectorAll('.paper-frame'),
      ];
      const venue = row.querySelector('.venue-line');
      find('.fig-venue').textContent =
        venue.querySelector('b').textContent + ' ' + venue.querySelector('time').textContent;
      find('#fig-title').textContent = row.querySelector('.rs-title').textContent;
      const note = row.querySelector('.fig-note').content.textContent;
      find('.study').open = false;
      find('.study').hidden = !note;
      find('.fig-source').textContent = note;
      display(0);
      dialog.showModal();
      find('.fig-content').scrollTop = 0;
    });
  });
  find('.previous').onclick = () => display(index - 1);
  find('.next').onclick = () => display(index + 1);
  dialog.addEventListener('keydown', (event) => {
    if (scroller.classList.contains('magnified') || figures.length < 2) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      display(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  zoom.onclick = () => setZoom(zoom.getAttribute('aria-pressed') !== 'true');
  find('.fig-close').onclick = () => dialog.close();
}
