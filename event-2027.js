// Pages are readable and navigable without JavaScript.
(() => {
  const get = id => document.getElementById(id);
  const turkish = document.documentElement.lang === 'tr';

  // Normalise the two language choices on cached copies of the 2027 pages.
  const forms = document.querySelector('#athletes .routes');
  if (forms && forms.querySelector('h3:nth-of-type(2)')) {
    const heading = document.createElement('h3');
    heading.textContent = turkish ? 'Kayıt dilini seç' : 'Choose your registration language';
    const hint = document.createElement('p');
    hint.textContent = turkish
      ? 'Tercih ettiğin dilde tek bir form doldurman yeterli.'
      : 'Submit one form in your preferred language.';

    function formLink(lang, href, label) {
      const link = document.createElement('a');
      link.className = 'textlink';
      link.href = href;
      link.lang = link.hreflang = lang;
      link.textContent = label;
      const arrow = forms.querySelector('.textlink svg');
      if (arrow) link.append(arrow.cloneNode(true));
      return link;
    }
    const tr = formLink('tr', '/Regis.html', 'Türkçe kayıt formu');
    const en = formLink('en', '/ENRegistration.html', 'English registration form');
    forms.replaceChildren(heading, hint, ...(turkish ? [tr, en] : [en, tr]));
    const entry = document.querySelector('.hero .actions a[href="#athletes"]');
    if (turkish && entry) {
      entry.href = tr.href;
      entry.replaceChildren('Sporcu kaydı', tr.querySelector('svg')?.cloneNode(true) || '');
    }
    const title = document.querySelector('.hero h1, .intro-page h1');
    if (title) title.lang = 'en';
    const download = document.querySelector('.guide a[download]');
    if (download) {
      const pdf = new URL(download.href);
      pdf.searchParams.set('v', '20261222-3');
      download.href = pdf.href;
    }
  }

  const menu = get('menu');
  const nav = get('navigation');
  if (nav && menu) {
    const toggle = open => {
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    };
    menu.hidden = false;
    nav.classList.add('collapsible');
    menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) toggle(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        toggle(false);
        menu.focus();
      }
    });
    document.addEventListener('focusin', event => {
      if (!event.target.closest('header')) toggle(false);
    });
  }

  const start = get('start');
  if (start) {
    // Read the explicit Istanbul offset, independent of the visitor's timezone.
    const target = Date.parse(start.dateTime);
    const timer = document.querySelector('.timer');
    const fields = ['days', 'hours', 'minutes', 'seconds'].map(get);
    const tick = () => {
      const left = Math.ceil((target - Date.now()) / 1000);
      timer.hidden = !(left > 0);
      if (timer.hidden) return;
      const parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
      parts.forEach((part, index) => {
        const value = String(part).padStart(2, '0');
        if (fields[index].textContent !== value) fields[index].textContent = value;
      });
      window.setTimeout(tick, 1000);
    };
    tick();
  }

  const position = get('position');
  if (!position) return;
  for (let i = 1; i <= 150; i++) position.add(new Option(String(i), String(i)));
  position.value = '97';

  function showRoute() {
    const slot = Number(position.value);
    const opponent = 151 - slot;
    const opening = Math.min(slot, opponent);
    const dayFive = opening <= 28 || opening >= 54;
    const when = turkish
      ? (dayFive ? '31 Ağustos' : '1 Eylül')
      : (dayFive ? '31 August' : '1 September');
    const path = ['O' + opening];
    get('opponent').textContent = turkish
      ? when + ' · ' + path[0] + ' · Rakibin ' + opponent + ' numaralı sporcu'
      : when + ' · ' + path[0] + ' · You face position ' + opponent;

    let place = opening;
    if (opening > 53) {
      // Pair O54 with O75 through O64 with O65. P1–P11 fill places 54–64.
      const other = 129 - opening;
      place = Math.min(opening, other);
      path.push('P' + (place - 53));
      get('playoff').textContent = turkish
        ? 'Kazanırsan 1 Eylül’de O' + other + ' galibiyle baraj düellosuna çıkarsın.'
        : 'Win to face the winner of O' + other + ' in a play-off on 1 September.';
    } else {
      get('playoff').textContent = turkish
        ? 'Kazanırsan doğrudan son 64’e kalırsın.'
        : 'A win takes you straight to the round of 64.';
    }
    // Fixed bracket. The first winner meets the last winner in every round.
    for (const [size, prefix] of [[64,'R64-'],[32,'R32-'],[16,'R16-'],[8,'QF'],[4,'SF'],[2,'F']]) {
      place = Math.min(place, size + 1 - place);
      path.push(prefix + place);
    }
    get('path').textContent = path.join(' → ');
  }
  position.addEventListener('change', showRoute);
  showRoute();
  get('draw').hidden = false;
  document.querySelector('[data-draw-link]').hidden = false;
})();
