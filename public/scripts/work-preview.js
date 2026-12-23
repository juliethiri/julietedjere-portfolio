const preview = document.querySelector('.work-preview');
if (preview) {
  const image = preview.querySelector('img');
  const word = preview.querySelector('.preview-word');
  const mark = preview.querySelector('.preview-mark use');
  document.querySelectorAll('.work-row').forEach((row) => {
    const update = () => {
      preview.dataset.label = row.dataset.label ?? '';
      if (row.dataset.src && image) {
        preview.classList.remove('is-word');
        image.src = row.dataset.src;
        image.alt = '';
      } else {
        preview.classList.add('is-word');
        if (word) word.textContent = row.querySelector('h3')?.textContent ?? '';
        if (mark && row.dataset.mark) mark.setAttribute('href', `#${row.dataset.mark}`);
      }
    };
    row.addEventListener('mouseenter', update);
    row.addEventListener('focus', update);
  });
}
