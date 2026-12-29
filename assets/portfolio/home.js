const list = document.querySelector('.paper-list');
const cards = [...list.querySelectorAll('.feature')];
const controls = document.querySelector('.controls');
let active = 0;

function showPaper(index) {
  active = (index + cards.length) % cards.length;
  cards.forEach((card, i) => {
    card.inert = i !== active;
    card.setAttribute('aria-hidden', String(i !== active));
    card.classList.toggle('enter', i === active);
  });
  const count = (n) => String(n).padStart(2, '0');
  controls.querySelector('.counter').textContent = count(active + 1) + ' / ' + count(cards.length);
}

list.classList.add('enhanced');
showPaper(0);
controls.hidden = false;
controls.querySelectorAll('button').forEach((button, i) => {
  button.addEventListener('click', () => showPaper(active + (i ? 1 : -1)));
});
controls.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPaper(active + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
  for (const card of document.querySelectorAll('.tiles article')) {
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--x', ((event.clientX - box.left) / box.width - 0.5) * 26 + 'px');
      card.style.setProperty('--y', ((event.clientY - box.top) / box.height - 0.5) * 22 + 'px');
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--x');
      card.style.removeProperty('--y');
    });
  }
}
