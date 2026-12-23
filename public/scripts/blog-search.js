(() => {
  const form = document.querySelector('.search-form');
  const input = document.querySelector('#q');
  const rows = [...document.querySelectorAll('.post-list > li')];
  const chips = [...document.querySelectorAll('.filter-chip')];
  const status = document.querySelector('.search-status');
  const topicCount = form?.querySelector('.topic-count');
  const empty = document.querySelector('.search-empty');
  const reset = document.querySelector('.search-reset');
  if (!form || !input || !status || !empty) return;

  const params = new URLSearchParams(location.search);
  const availableTags = new Set(chips.map((chip) => chip.dataset.tag));
  const active = new Set((params.get('tag') || '').split(',').filter((tag) => availableTags.has(tag)));
  input.value = params.get('q') || '';
  for (const chip of chips) {
    chip.setAttribute('aria-pressed', String(active.has(chip.dataset.tag)));
  }

  const apply = () => {
    const query = input.value.trim().toLowerCase();
    let shown = 0;
    for (const row of rows) {
      const tags = (row.dataset.tags || '').split('|').filter(Boolean);
      const text = row.dataset.search || '';
      const textMatch = !query || text.includes(query);
      const tagMatch = active.size === 0 || tags.some((tag) => active.has(tag));
      const visible = textMatch && tagMatch;
      row.hidden = !visible;
      if (visible) shown += 1;
    }
    status.textContent = `${shown} ${shown === 1 ? 'note' : 'notes'}`;
    if (topicCount) topicCount.textContent = active.size ? ` (${active.size} selected)` : '';
    empty.hidden = shown !== 0;
    if (reset) reset.hidden = !query && active.size === 0;

    const next = new URLSearchParams();
    if (input.value.trim()) next.set('q', input.value.trim());
    if (active.size) next.set('tag', [...active].join(','));
    const search = next.toString();
    history.replaceState(null, '', search ? `${location.pathname}?${search}` : location.pathname);
  };

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const tag = chip.dataset.tag;
      if (active.has(tag)) active.delete(tag);
      else active.add(tag);
      chip.setAttribute('aria-pressed', String(active.has(tag)));
      apply();
    });
  }

  input.addEventListener('input', apply);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    apply();
  });
  reset?.addEventListener('click', () => {
    input.value = '';
    active.clear();
    for (const chip of chips) chip.setAttribute('aria-pressed', 'false');
    apply();
    input.focus();
  });
  apply();
})();
