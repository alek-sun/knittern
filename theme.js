'use strict';
// Loaded before the styles, so the page never flashes in another scheme.
// The scheme belongs to the site, not to the project: a new project keeps it.
(() => {
  const KEY = 'knittern-theme', root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (error) { /* The choice then lasts until the page is closed. */ }
  // Dark schemes of earlier versions; the other removed ones fall back to the first scheme.
  if (['night', 'charcoal'].includes(saved)) saved = 'navy-night';
  if (saved) root.dataset.theme = saved;
  document.addEventListener('DOMContentLoaded', () => {
    const options = [...document.querySelectorAll('input[name=theme]')];
    const current = options.find(option => option.value === saved) || options[0];
    current.checked = true; root.dataset.theme = current.value;
    options.forEach(option => option.addEventListener('change', () => {
      root.dataset.theme = option.value;
      try { localStorage.setItem(KEY, option.value); } catch (error) { /* See above. */ }
    }));
  });
})();
