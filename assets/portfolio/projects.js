{
  const projects = document.getElementById('projects');
  const find = (q) => projects.querySelector(q);
  const slider = find('#pj-cutoff');
  // Bins come from the seeded package example. Each class uses its own scale.
  function buildRow(row) {
    const counts = row.dataset.counts.split(' ').map(Number);
    const total = counts.reduce((sum, n) => sum + n, 0);
    const bars = counts.map((count) => {
      const bar = document.createElement('span');
      // Both chart panels span 0–10% of the class.
      bar.style.height = (1000 * count) / total + '%';
      row.append(bar);
      return { count, bar };
    });
    return { bars, total };
  }
  const [normal, anomalies] = Array.from(projects.querySelectorAll('.pj-bars'), buildRow);
  const sampleSize = normal.total + anomalies.total;

  // A score equal to the cutoff is classified as normal.
  function updateErrors(row, cutoff, normalClass) {
    let errors = 0;
    row.bars.forEach(({ count, bar }, i) => {
      const wrong = normalClass ? i < cutoff : i >= cutoff;
      bar.classList.toggle('error', wrong);
      if (wrong) errors += count;
    });
    return errors;
  }
  function updateDemo() {
    const index = Math.round((slider.valueAsNumber - Number(slider.min)) / Number(slider.step));
    find('.pj-demo').style.setProperty('--pos', (100 * index) / normal.bars.length + '%');
    const alarms = updateErrors(normal, index, true);
    const missed = updateErrors(anomalies, index, false);
    const value = slider.valueAsNumber.toFixed(2).replace('-', '−');
    const summary = alarms + (alarms === 1 ? ' false alarm' : ' false alarms');
    const correct = ((100 * (sampleSize - alarms - missed)) / sampleSize).toFixed(1) + '% correct';
    find('#pj-value').textContent = value;
    find('#pj-score').textContent = correct;
    find('#pj-normal').textContent = summary;
    find('#pj-anomaly').textContent = missed + ' missed';
    slider.setAttribute('aria-valuetext', value + ', ' + summary + ', ' + missed + ' missed, ' + correct);
  }
  slider.disabled = false;
  find('#pj-reset').disabled = false;
  slider.oninput = updateDemo;
  find('#pj-reset').onclick = () => {
    slider.value = slider.defaultValue;
    updateDemo();
    slider.focus({ preventScroll: true });
  };
  updateDemo();

  const view = find('#pj-view'),
    canvas = find('.pj-canvas'),
    zoom = find('.pj-zoom');
  const faceToggle = find('.pj-compare .pj-switch');
  faceToggle.hidden = false;
  function faceResult(index) {
    for (const root of [find('.pj-compare'), view]) {
      if (!root.querySelector('.pj-switch')) continue;
      root.querySelectorAll('.pj-switch button').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
      });
      root.querySelectorAll('.pj-frame img').forEach((image, i) => {
        image.hidden = i !== index;
        if (i === index) {
          if (root === view) find('.pj-caption').textContent = image.alt;
          else root.querySelector('.pj-visual').href = image.src;
        }
      });
    }
  }
  projects.addEventListener('click', (event) => {
    const button = event.target.closest('.pj-switch button');
    if (button) faceResult(Number(button.dataset.view));
  });
  function setZoom(on) {
    canvas.classList.toggle('large', on);
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? 'Fit to screen' : 'Zoom in';
    canvas.scrollTop = 0;
    canvas.scrollLeft = 0;
  }
  zoom.onclick = () => setZoom(!canvas.classList.contains('large'));
  canvas.onclick = (event) => {
    const frame = event.target.closest('.pj-frame');
    if (!frame) return;
    if (canvas.classList.contains('large')) return setZoom(false);
    // Keep the part of the plot that was tapped in view on small screens.
    const box = frame.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width,
      y = (event.clientY - box.top) / box.height;
    setZoom(true);
    canvas.scrollLeft = x * frame.clientWidth - canvas.clientWidth / 2;
    canvas.scrollTop = y * frame.clientHeight - canvas.clientHeight / 2;
  };
  projects.querySelectorAll('.pj-visual').forEach((button) => {
    attachViewer(button, () => {
      const figure = fullFigure(button.querySelector('.pj-frame'));
      const image = figure.querySelector('img:not([hidden])');
      if (button.closest('.pj-compare')) find('.pj-note').append(faceToggle.cloneNode(true));
      find('#pj-title').textContent = button.closest('article').querySelector('h3').textContent;
      find('.pj-caption').textContent = image.alt;
      canvas.replaceChildren(figure);
      setZoom(false);
      view.showModal();
      view.scrollTop = 0;
    });
  });
  find('.pj-close').onclick = () => view.close();
  view.addEventListener('close', () => {
    if (view.open) return;
    canvas.replaceChildren();
    find('.pj-note .pj-switch')?.remove();
  });
}
