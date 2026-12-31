(() => {
  const link = document.querySelector('#watch-trailer');
  const dialog = document.querySelector('#trailer');
  if (!dialog.showModal) return; // Otherwise the link opens the MP4 directly.
  const film = dialog.querySelector('video');
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    if (!film.src) {
      film.poster = 'media/keynote/trailer.webp';
      film.src = link.href;
    }
    if (film.ended) film.currentTime = 0;
    void film.play().catch(() => {}); // Native controls remain available.
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => film.pause());
})();
