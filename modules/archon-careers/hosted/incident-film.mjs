const clips = ['missing-order', 'six-bowls', 'silent-till', 'spill-at-the-pass'];

export function incidentFilm(index, title, autoplay = true) {
  const film = document.createElement('video');
  film.controls = true;
  film.playsInline = true;
  film.muted = true;
  film.autoplay = autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  film.preload = 'metadata';
  film.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;border-radius:9px;background:#142e36';
  film.setAttribute('aria-label', title);
  film.src = new URL('./art/incidents/' + clips[index] + '.mp4', import.meta.url).href;
  return film;
}
