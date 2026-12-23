// Client-side tag filtering for static listing pages.
// Expects [data-tag-link="<tag or empty>"] links, [data-tags='["a","b"]'] items,
// and a [data-tag-note] element that names a tag which has no link of its own.
const links = document.querySelectorAll<HTMLAnchorElement>('[data-tag-link]');
const items = document.querySelectorAll<HTMLElement>('[data-tags]');
const note = document.querySelector<HTMLElement>('[data-tag-note]');
const tagsOf = (item: HTMLElement) => JSON.parse(item.dataset.tags ?? '[]') as string[];

function apply() {
  const requested = new URLSearchParams(location.search).get('tag') ?? '';
  // Unknown tags fall back to showing everything
  const tag = [...items].some((i) => tagsOf(i).includes(requested)) ? requested : '';
  items.forEach((item) => {
    item.hidden = Boolean(tag) && !tagsOf(item).includes(tag);
  });

  links.forEach((link) => {
    const active = link.dataset.tagLink === tag;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });

  if (note) {
    note.hidden = !tag || [...links].some((l) => l.dataset.tagLink === tag);
    note.textContent = `Showing only: ${tag}`;
  }
  window.dispatchEvent(new Event('rowschange'));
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
