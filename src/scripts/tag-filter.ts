// Client-side tag filtering for static listing pages.
// Expects [data-tag-link="<tag or empty>"] links, [data-tags='["a","b"]'] items,
// and an optional [data-tag-count="noun"] element.
const links = document.querySelectorAll<HTMLAnchorElement>('[data-tag-link]');
const items = document.querySelectorAll<HTMLElement>('[data-tags]');
const count = document.querySelector<HTMLElement>('[data-tag-count]');

function apply() {
  const requested = new URLSearchParams(location.search).get('tag') ?? '';
  // Unknown tags fall back to showing everything
  const tag = [...links].some((l) => l.dataset.tagLink === requested) ? requested : '';

  let visible = 0;
  items.forEach((item) => {
    const show = !tag || (JSON.parse(item.dataset.tags ?? '[]') as string[]).includes(tag);
    item.hidden = !show;
    if (show) visible++;
  });

  links.forEach((link) => {
    const active = link.dataset.tagLink === tag;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });

  if (count) count.textContent = `${visible} ${count.dataset.tagCount}${visible !== 1 ? 's' : ''}`;
}

links.forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    history.pushState(null, '', link.href);
    apply();
  });
});

window.addEventListener('popstate', apply);
apply();
