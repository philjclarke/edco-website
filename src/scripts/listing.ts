/*
  Filter buttons and Show more, for the Content listing and Testimonials
  components. Without JavaScript the first page of cards shows and the buttons
  stay hidden. The chosen filter goes in the address (e.g. #opinion) so a
  filtered view can be shared. A card's data-kind can name several filters,
  separated by spaces.
*/
for (const list of document.querySelectorAll<HTMLElement>('[data-listing]')) {
  const section = list.parentElement!;
  const bar = section.querySelector<HTMLElement>('[data-toolbar]');
  const find = section.querySelector<HTMLInputElement>('[data-find]');
  const none = section.querySelector<HTMLElement>('[data-none]');
  const buttons = [...(bar?.querySelectorAll<HTMLButtonElement>('[data-filter]') ?? [])];
  const more = section.querySelector<HTMLButtonElement>('[data-more]');
  const items = [...list.querySelectorAll<HTMLElement>(':scope > li')];
  const size = Number(list.dataset.pageSize) || Infinity;
  let filter = 'all';
  let words: string[] = [];
  let shown = size;

  const matches = (li: HTMLElement) =>
    (filter === 'all' || !!li.dataset.kind?.split(' ').includes(filter)) && words.every((w) => li.dataset.text?.includes(w));

  const render = () => {
    const matching = items.filter(matches);
    if (none) none.hidden = matching.length > 0;
    for (const li of items) li.hidden = true;
    matching.slice(0, shown).forEach((li) => (li.hidden = false));
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
    if (more) more.parentElement!.hidden = matching.length <= shown;
  };

  const fromHash = location.hash.slice(1);
  if (buttons.some((b) => b.dataset.filter === fromHash)) filter = fromHash;
  if (bar) bar.hidden = false;
  for (const b of buttons) {
    b.addEventListener('click', () => {
      filter = b.dataset.filter!;
      shown = size;
      history.replaceState(null, '', filter === 'all' ? location.pathname + location.search : `#${filter}`);
      render();
    });
  }
  find?.addEventListener('input', () => {
    words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    shown = size;
    render();
  });
  more?.addEventListener('click', () => {
    const first = items.find((li) => li.hidden && matches(li));
    shown += size;
    render();
    // The first new card's link, or the card itself when it has none.
    (first?.querySelector('a') ?? first)?.focus();
  });
  render();
}
export {};
