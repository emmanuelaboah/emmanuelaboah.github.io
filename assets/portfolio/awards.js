{
  const awards = document.getElementById('awards');
  const viewer = awards.querySelector('dialog');
  const buttons = Array.from(awards.querySelectorAll('.aw-open'));
  const stage = viewer.querySelector('.aw-stage');
  let index = 0;
  function show(i) {
    index = (i + buttons.length) % buttons.length;
    const button = buttons[index],
      row = button.closest('article');
    const frame = fullFigure(button.querySelector('.aw-frame'));
    stage.replaceChildren(frame);
    viewer.querySelector('#award-title').textContent = row.querySelector('h2').textContent;
    const subject = row.querySelector('p').textContent;
    viewer.querySelector('.aw-caption').textContent = row.querySelector('time').textContent + ' · ' + subject;
    viewer.querySelector('.aw-position').textContent = index + 1 + ' / ' + buttons.length;
    viewer.scrollTop = 0;
  }
  buttons.forEach((button, i) =>
    attachViewer(button, () => {
      show(i);
      viewer.showModal();
    }),
  );
  viewer.querySelector('.aw-close').onclick = () => viewer.close();
  viewer.querySelector('.aw-next').onclick = () => show(index + 1);
  viewer.querySelector('.aw-prev').onclick = () => show(index - 1);
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('close', () => {
    if (!viewer.open) stage.replaceChildren();
  });
}
