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
  const buttons = Array.from(document.querySelectorAll('.topic-panel button'));
  const norm = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const compact = str => norm(str).replace(/[^a-z0-9]+/g, '');
  const byName = new Map();
  if (area) {
    for (const option of area.options) byName.set(compact(option.text), option.value);
    byName.set('ml', 'learning');
    byName.set('mr', 'mr');
  }
  const items = Array.from(document.querySelectorAll('.record'), el => {
    const content = [el.textContent, el.dataset.type, el.dataset.keywords || ''].join(' ');
    return {
      el, text: compact(content), words: new Set(norm(content).split(/[^a-z0-9]+/)),
      topics: (el.dataset.area || '').split(' ').filter(Boolean)
    };
  });
  function filter(updateUrl) {
    // A journal name can mention a different field. Match full topic names by assignment.
    const exactTopic = byName.get(compact(search.value));
    const parts = search.value.trim().split(/\s+/).map(compact).filter(Boolean);
    const counts = new Map(buttons.map(b => [b.dataset.topic, 0]));
    let total = 0;
    for (const {el,text,words,topics} of items) {
      // Whole words keep short queries like OOD from matching "likelihood".
      const match = (!type.value || el.dataset.type === type.value) &&
        (exactTopic ? topics.includes(exactTopic) : parts.every(word =>
          /^[a-z]{2,3}$/.test(word) ? words.has(word) : text.includes(word)));
      if (match && area) {
        for (const key of ['', ...topics]) counts.set(key, counts.get(key) + 1);
      }
      el.hidden = !match || Boolean(area && area.value && !topics.includes(area.value));
      if (!el.hidden) total++;
    }
    for (const button of buttons) {
      const id = button.dataset.topic;
      button.setAttribute('aria-pressed', String(area.value === id));
      button.querySelector('span').textContent = counts.get(id);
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
  for (const button of buttons) {
    button.addEventListener('click', () => {
      area.value = button.dataset.topic;
      filter(true);
      const results = $('.results');
      if (results.getBoundingClientRect().top < 0) results.scrollIntoView({block: 'start'});
    });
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
