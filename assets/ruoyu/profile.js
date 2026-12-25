(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const nav = $('#navigation');
  const menu = $('.menu');
  const theme = $('.theme');
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  function showTheme() {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    theme.querySelector('use').setAttribute('href', dark ? '#i-sun' : '#i-moon');
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('rw-theme', root.dataset.theme); } catch (error) {}
    showTheme();
  });
  showTheme();
  document.querySelectorAll('.enhanced').forEach(el => el.hidden = false);
  root.classList.add('js');

  const search = $('input[type="search"]');
  if (!search) return;
  const area = $('#area');
  const type = $('#type');
  const reset = $('#reset');
  const norm = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'');
  const items = Array.from(document.querySelectorAll('.record'), el => ({
    el, text: norm(el.textContent + ' ' + el.dataset.type + ' ' + (el.dataset.keywords || '')),
    topics: (el.dataset.area || '').split(' ')
  }));
  function filter(updateUrl) {
    const parts = search.value.trim().split(/\s+/).map(norm);
    let total = 0;
    for (const {el,text,topics} of items) {
      el.hidden = Boolean((type.value && el.dataset.type !== type.value) ||
        (area && area.value && !topics.includes(area.value)) || !parts.every(word => text.includes(word)));
      if (!el.hidden) total++;
    }
    $('#empty').hidden = total > 0;
    $('#count').textContent = total + (area ? ' work' : ' event') + (total === 1 ? '' : 's');
    reset.hidden = !(type.value || search.value || (area && area.value));
    if (updateUrl) {
      const url = new URL(location.href);
      for (const [key,value] of [['area',area && area.value],['type',type.value],['q',search.value]]) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      url.hash = '';
      history.replaceState(null, '', url);
    }
  }
  const params = new URLSearchParams(location.search);
  for (const select of [area, type]) {
    if (!select) continue;
    const value = params.get(select.id);
    if (Array.from(select.options).some(o => o.value === value)) select.value = value;
    select.addEventListener('change', () => filter(true));
  }
  search.value = params.get('q') || '';
  search.addEventListener('input', () => filter(true));
  reset.addEventListener('click', () => {
    type.value = search.value = '';
    if (area) area.value = '';
    filter(true);
    search.focus();
  });
  filter(false);
})();
