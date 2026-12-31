(() => {
  const screens = document.querySelector('.screens');
  const controls = document.querySelector('.chapters');
  const toggle = controls.querySelector('.reel-toggle');
  const chapters = [...controls.querySelectorAll('.chapter')];
  const sheets = chapters.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const videos = sheets.map(sheet => sheet.querySelector('video'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const trailer = document.querySelector('#trailer');
  let running = !motion.matches && !navigator.connection?.saveData;
  let visible = !('IntersectionObserver' in window);
  let index = 0;

  function sync() {
    const label = running ? 'Pause previews' : 'Play previews';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.dataset.playing = String(running);
    const video = videos[index];
    if (!running || !visible || document.hidden || trailer.open) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(error => {
      if (error.name === 'AbortError' || video !== videos[index]) return;
      // Keep the still previews and manual navigation usable when autoplay fails.
      video.removeAttribute('src');
      video.load();
      running = false;
      sync();
    });
  }

  function select(next) {
    if (next === index) return;
    videos[index].pause();
    const previous = index;
    index = next;
    sheets.forEach((sheet, i) => {
      const layer = (i - index + sheets.length) % sheets.length;
      sheet.classList.toggle('departing', i === previous);
      if (layer < 3) sheet.dataset.layer = layer;
      else sheet.removeAttribute('data-layer');
      sheet.setAttribute('aria-hidden', String(layer !== 0));
      chapters[i].setAttribute('aria-pressed', String(layer === 0));
      chapters[i].style.removeProperty('--elapsed');
    });
    // Reset only on selection, never on a pause or scroll out of view.
    const video = videos[index];
    if (video.readyState) {
      if (running) video.currentTime = 0;
      else {
        video.removeAttribute('src');
        video.load();
      }
    }
    sync();
  }

  videos.forEach((video, i) => {
    video.addEventListener('ended', () => {
      if (index === i && running) select((i + 1) % videos.length);
    });
    video.addEventListener('timeupdate', () => {
      if (i === index && video.duration) chapters[i].style.setProperty('--elapsed', video.currentTime / video.duration);
    });
    chapters[i].addEventListener('click', () => select(i));
  });
  toggle.addEventListener('click', () => {
    running = !running;
    sync();
  });
  let startX;
  screens.addEventListener('pointerdown', event => { startX = event.clientX; });
  screens.addEventListener('pointerup', event => {
    const delta = startX - event.clientX;
    if (Math.abs(delta) > 40) select((index + Math.sign(delta) + videos.length) % videos.length);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(screens);
  }
  motion.addEventListener('change', () => {
    if (motion.matches) running = false;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(trailer, { attributes: true, attributeFilter: ['open'] });
  controls.hidden = false;
  sync();
})();
