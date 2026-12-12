(() => {
  const video = document.querySelector('#ls-video');
  const shell = document.querySelector('.ls-video-shell');
  document.querySelectorAll('[data-trailer-play]').forEach(control => {
    control.addEventListener('click', () => {
      if (!video) return;
      video.play().catch(() => {
        shell?.classList.add('is-started');
        video.focus();
      });
    });
  });
  video?.addEventListener('play', () => shell?.classList.add('is-playing', 'is-started'));
  video?.addEventListener('seeking', () => shell?.classList.add('is-started'));
  video?.addEventListener('pause', () => shell?.classList.remove('is-playing'));
  video?.addEventListener('ended', () => shell?.classList.remove('is-playing', 'is-started'));
  const image = document.querySelector('#ls-shot-image');
  const link = document.querySelector('#ls-shot-link');
  const caption = document.querySelector('#ls-shot-caption');
  const number = document.querySelector('#ls-shot-number');
  const thumbnails = [...document.querySelectorAll('.ls-thumbnail')];
  thumbnails.forEach(thumbnail => {
    thumbnail.addEventListener('click', () => {
      if (!image || !link || !caption || !number) return;
      if (image.getAttribute('src') !== thumbnail.dataset.image && document.querySelector('[data-motion]')?.getAttribute('aria-pressed') === 'false') {
        image.animate([{ opacity:.64, transform:'scale(1.025)' },{ opacity:1, transform:'none' }], {duration:520,easing:'ease-out'});
      }
      image.src = thumbnail.dataset.image;
      image.alt = thumbnail.dataset.alt;
      link.href = thumbnail.dataset.image;
      caption.textContent = thumbnail.dataset.caption;
      number.textContent = thumbnail.dataset.number;
      thumbnails.forEach(button => button.setAttribute('aria-pressed', String(button === thumbnail)));
    });
  });
  const step = n => {
    const i = thumbnails.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    return thumbnails[(i + n + thumbnails.length) % thumbnails.length];
  };
  document.querySelector('.ls-thumbnails')?.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = step(event.key === 'ArrowLeft' ? -1 : 1);
    next.click(); next.focus({preventScroll:true});
  });
  let start;
  link?.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  link?.addEventListener('touchend', e => {
    if (!start || !e.changedTouches.length) return;
    const end = e.changedTouches[0], dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.7*Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      step(dx > 0 ? -1 : 1).click();
    }
  }, {passive:false});
})();
