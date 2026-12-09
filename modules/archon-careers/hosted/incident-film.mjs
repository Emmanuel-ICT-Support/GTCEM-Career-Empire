const clips = ['missing-order', 'six-bowls', 'silent-till', 'spill-at-the-pass'];

export function incidentFilm(index, title, autoplay = true) {
  const film = document.createElement('img');
  film.className = 'incident-animation';
  film.alt = title;
  const base = new URL('./art/incidents/' + clips[index], import.meta.url).href;
  film.setActive = active => {
    film.src = base + (active && autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches ? '.gif' : '-still.jpg');
  };
  film.setActive(true);
  film.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;border-radius:9px;background:#142e36';
  return film;
}
