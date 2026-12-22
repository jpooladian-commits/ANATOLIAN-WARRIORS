(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const canonical = document.querySelector('[rel=canonical]').href;
  const names = Object.fromEntries(Array.from($('locale').options, o => [o.value, o.text]));
  const keys = 'line1|line2|summary|full|read|pages|date|choose|each|download|home|share|shareTitle|scan|copy|copied|manual|qr|loading|open|error|close|prev|next|number|in|out|locale|briefingTitle|briefingText|briefingRule'.split('|');
  const translations = {
    en: 'Athlete|Handbook|Competition rules, schedule and tournament brackets in eight languages.|Download full PDF|Read online|100 pages|Updated 22 Dec 2026|Choose your language|12 pages per language|Download|Official website|Share|Share the handbook|Scan to open all eight editions.|Copy link|Link copied|Select and copy the link above.|Download QR code|Loading…|Open PDF|The preview could not load.|Close|Previous page|Next page|Page|Zoom in|Zoom out|Language|Athlete briefing and opening ceremony · 26 August 2027|The briefing covers the rules, how to get to the venue and event logistics. All 200 athletes will come together for the welcome and opening ceremony. The first group of 50 athletes will run the Time Trial on 27 August from 15:00 to midnight (UTC+3).|You may view the course and watch other athletes compete. You may not practise on the course or try individual obstacles beforehand. Your first run is your official Time Trial.',
    fr: 'Guide des|athlètes|Règlement, calendrier et tableaux de compétition en huit langues.|PDF complet|Lire en ligne|100 pages|Mis à jour le 22 déc. 2026|Choisissez votre langue|12 pages par langue|Télécharger|Site officiel|Partager|Partager le guide|Scannez le code pour accéder aux huit éditions.|Copier le lien|Lien copié|Sélectionnez et copiez le lien ci-dessus.|Télécharger le code QR|Chargement…|Ouvrir le PDF|Aperçu indisponible.|Fermer|Page précédente|Page suivante|Page|Agrandir|Réduire|Langue|Réunion des athlètes et cérémonie d’ouverture · 26 août 2027|La réunion portera sur le règlement, l’accès au site et la logistique. Les 200 athlètes seront réunis pour l’accueil et la cérémonie d’ouverture. Le premier groupe de 50 athlètes disputera le contre-la-montre le 27 août de 15 h à minuit (UTC+3).|Vous pouvez observer le parcours et regarder les autres athlètes concourir. Il est interdit de s’entraîner sur le parcours ou d’essayer les obstacles à l’avance. Votre premier passage est le contre-la-montre officiel.',
    de: 'Handbuch für|Athleten|Wettkampfregeln, Zeitplan und Turnierbaum in acht Sprachen.|Gesamtes PDF|Online lesen|100 Seiten|Stand 22. Dez. 2026|Sprache auswählen|12 Seiten pro Sprache|Herunterladen|Offizielle Website|Teilen|Handbuch teilen|Code scannen und alle acht Ausgaben öffnen.|Link kopieren|Link kopiert|Link oben auswählen und kopieren.|QR-Code herunterladen|Wird geladen…|PDF öffnen|Vorschau nicht verfügbar.|Schließen|Vorherige Seite|Nächste Seite|Seite|Vergrößern|Verkleinern|Sprache|Einweisung und Eröffnungsfeier · 26. August 2027|Bei der Einweisung geht es um die Regeln, die Anfahrt und den Ablauf vor Ort. Zur Begrüßung und Eröffnungsfeier kommen alle 200 Teilnehmenden zusammen. Der Einzelzeitlauf für die erste Gruppe von 50 Teilnehmenden findet am 27. August von 15:00 Uhr bis Mitternacht (UTC+3) statt.|Du darfst dir den Parcours ansehen und die Läufe der anderen verfolgen. Du darfst weder auf dem Parcours trainieren noch einzelne Hindernisse vorab ausprobieren. Dein erster Lauf ist dein offizieller Zeitlauf.',
    it: 'Guida per|gli atleti|Regolamento, calendario e tabelloni di gara in otto lingue.|PDF completo|Leggi online|100 pagine|Aggiornato il 22 dic 2026|Scegli la tua lingua|12 pagine per lingua|Scarica|Sito ufficiale|Condividi|Condividi la guida|Scansiona il codice per accedere alle otto edizioni.|Copia link|Link copiato|Seleziona e copia il link qui sopra.|Scarica il codice QR|Caricamento…|Apri PDF|Anteprima non disponibile.|Chiudi|Pagina precedente|Pagina successiva|Pagina|Ingrandisci|Riduci|Lingua|Riunione degli atleti e cerimonia di apertura · 26 agosto 2027|La riunione riguarda le regole, le indicazioni per raggiungere la sede di gara e la logistica. Tutti i 200 atleti parteciperanno al benvenuto e alla cerimonia di apertura. I primi 50 atleti disputeranno la prova a cronometro il 27 agosto dalle 15:00 a mezzanotte (UTC+3).|Puoi osservare il percorso e guardare gli altri atleti in gara. È vietato allenarsi sul percorso o provare in anticipo i singoli ostacoli. Il tuo primo passaggio è la prova ufficiale a cronometro.',
    fa: 'راهنمای|ورزشکاران|قوانین مسابقه، برنامهٔ زمانی و جدول رقابت‌ها به هشت زبان.|دانلود PDF کامل|مطالعهٔ آنلاین|۱۰۰ صفحه|به‌روزرسانی ۲۲ دسامبر ۲۰۲۶|زبان خود را انتخاب کنید|۱۲ صفحه برای هر زبان|دانلود|وب‌سایت رسمی|اشتراک‌گذاری|اشتراک‌گذاری کتابچه|برای دسترسی به هر هشت نسخه، کد را اسکن کنید.|کپی پیوند|پیوند کپی شد|پیوند بالا را انتخاب و کپی کنید.|دانلود کد QR|در حال بارگذاری…|باز کردن PDF|پیش‌نمایش در دسترس نیست.|بستن|صفحهٔ قبل|صفحهٔ بعد|صفحه|بزرگ‌نمایی|کوچک‌نمایی|زبان|جلسهٔ توجیهی و مراسم افتتاحیه · ۲۶ اوت ۲۰۲۷|در جلسهٔ توجیهی، قوانین، راه دسترسی به محل مسابقه و امور اجرایی را توضیح می‌دهیم. مراسم خوشامدگویی و افتتاحیه با حضور هر ۲۰۰ ورزشکار برگزار می‌شود. روز ۲۷ اوت، گروه اول شامل ۵۰ ورزشکار از ساعت ۱۵ تا نیمه‌شب به وقت استانبول در تایم‌تریال شرکت می‌کند.|می‌توانید مسیر و اجرای سایر ورزشکاران را تماشا کنید. تمرین در مسیر مسابقه و امتحان کردن موانع پیش از رقابت ممنوع است. اولین اجرای شما همان تایم‌تریال رسمی شماست.',
    ru: 'Руководство|спортсмена|Правила соревнований, расписание и турнирная сетка на восьми языках.|Скачать весь PDF|Читать онлайн|100 страниц|Обновлено 22 дек. 2026 г.|Выберите язык|По 12 страниц на каждом языке|Скачать|Официальный сайт|Поделиться|Поделиться руководством|Отсканируйте код для доступа ко всем восьми версиям.|Скопировать ссылку|Ссылка скопирована|Выделите и скопируйте ссылку выше.|Скачать QR-код|Загрузка…|Открыть PDF|Предпросмотр недоступен.|Закрыть|Предыдущая страница|Следующая страница|Страница|Увеличить|Уменьшить|Язык|Инструктаж и церемония открытия · 26 августа 2027 г.|На инструктаже мы объясним правила, расскажем, как добраться до места соревнований, и обсудим организационные вопросы. На приветствии и церемонии открытия соберутся все 200 спортсменов. Первые 50 спортсменов выйдут на старт 27 августа с 15:00 до полуночи (UTC+3).|Можно осматривать трассу и наблюдать за забегами других спортсменов. Тренироваться на трассе и заранее пробовать отдельные препятствия запрещено. Ваш первый забег на время идёт в официальный зачёт.',
    es: 'Guía del|atleta|Reglamento, calendario y cuadros de competición en ocho idiomas.|PDF completo|Leer en línea|100 páginas|Actualizado el 22 dic 2026|Elige tu idioma|12 páginas por idioma|Descargar|Sitio oficial|Compartir|Compartir la guía|Escanea el código para acceder a las ocho ediciones.|Copiar enlace|Enlace copiado|Selecciona y copia el enlace de arriba.|Descargar código QR|Cargando…|Abrir PDF|Vista previa no disponible.|Cerrar|Página anterior|Página siguiente|Página|Acercar|Alejar|Idioma|Reunión de atletas y ceremonia de apertura · 26 de agosto de 2027|En la reunión explicaremos el reglamento, cómo llegar al recinto y la logística del evento. Los 200 atletas se reunirán para la bienvenida y la ceremonia de apertura. Los primeros 50 disputarán la contrarreloj el 27 de agosto de las 15:00 a medianoche (UTC+3).|Puedes observar el circuito y ver cómo compiten los demás atletas. Está prohibido entrenar en el circuito o probar los obstáculos con antelación. Tu primer intento es la contrarreloj oficial.',
    tr: 'Sporcu|El Kitabı|Yarışma kuralları, takvim ve eşleşme tabloları sekiz dilde.|Tam PDF’yi indir|Çevrim içi oku|100 sayfa|Güncelleme 22 Ara 2026|Dilinizi seçin|Her dilde 12 sayfa|İndir|Resmî site|Paylaş|El kitabını paylaş|Sekiz dil seçeneği için kodu tarayın.|Bağlantıyı kopyala|Bağlantı kopyalandı|Yukarıdaki bağlantıyı seçip kopyalayın.|QR kodunu indir|Yükleniyor…|PDF’yi aç|Ön izleme kullanılamıyor.|Kapat|Önceki sayfa|Sonraki sayfa|Sayfa|Yakınlaştır|Uzaklaştır|Dil|Sporcu bilgilendirme toplantısı ve açılış töreni · 26 Ağustos 2027|Toplantıda kurallar, yarışma alanına ulaşım ve organizasyon hakkında bilgi verilecek. Karşılama ve açılış törenine 200 sporcunun tamamı katılacak. İlk 50 sporcunun bireysel sıralama yarışı 27 Ağustos’ta saat 15.00’ten gece yarısına kadar sürecek (UTC+3).|Parkuru ve diğer sporcuların yarışlarını izleyebilirsiniz. Parkurda antrenman yapmak ve engelleri önceden denemek yasaktır. İlk koşunuz resmî bireysel sıralama yarışınızdır.'
  };
  let strings, language;
  const label = (node, value) => {
    node.setAttribute('aria-label', value);
    node.title = value;
  };
  function localize(code) {
    language = Object.hasOwn(translations, code) ? code : 'en';
    const values = translations[language].split('|');
    strings = Object.fromEntries(keys.map((k,i) => [k,values[i]]));
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    $('locale').value = language;
    $('line1').textContent = strings.line1;
    $('line2').textContent = strings.line2;
    document.title = strings.line1 + ' ' + strings.line2 + ' 2027 | Anatolian Warriors';
    all('[data-t]').forEach(node => node.textContent = strings[node.dataset.t]);
    all('.edition').forEach(item => {
      const name = names[item.dataset.edition];
      item.querySelectorAll('[data-read]').forEach(node => label(node, strings.read + ' · ' + name));
      label(item.querySelector('[data-download]'), strings.download + ' · ' + name);
    });
    all('.brand, .brandfoot, .home').forEach(node => node.href = language === 'tr' ? '/' : '/En.html');
    for (const key of ['prev','next','number','in','out','locale','copy']) label($(key),strings[key]);
    all('[data-close]').forEach(node => label(node,strings.close));
    label($('original'),strings.open);
    label($('reader-download'),strings.download);
  }
  function requestedLanguage() {
    return new URL(location.href).searchParams.get('lang') || 'en';
  }
  localize(requestedLanguage());
  $('locale').addEventListener('change', e => {
    localize(e.target.value);
    const url = new URL(location.href);
    if (language === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', language);
    try { history.replaceState(null, '', url); } catch {}
  });
  if (typeof HTMLDialogElement === 'undefined' || !$('reader').showModal) return;
  document.documentElement.classList.add('js');
  const share = $('sharing'), reader = $('reader');
  all('[data-close]').forEach(node => node.onclick = () => node.closest('dialog').close());
  for (const dialog of [share, reader]) dialog.addEventListener('click', e => {
    if(e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if(e.clientX < box.left || e.clientY < box.top || e.clientX > box.right || e.clientY > box.bottom) dialog.close();
  });
  $('share').onclick = () => {
    $('copied').textContent = '';
    $('address').value = language === 'en' ? canonical : canonical + '?lang=' + language;
    $('native').hidden = !navigator.share;
    share.showModal();
  };
  $('address').onclick = () => $('address').select();
  $('copy').onclick = async () => {
    const address = $('address');
    let copied = false;
    try { await navigator.clipboard.writeText(address.value); copied = true; }
    catch {
      address.focus(); address.select();
      try { copied = document.execCommand('copy'); } catch {}
    }
    $('copied').textContent = copied ? strings.copied : strings.manual;
  };
  $('native').onclick = async () => {
    try { await navigator.share({title:document.title, url:$('address').value}); }
    catch(error) { if(error.name !== 'AbortError') $('copy').click(); }
  };


  // Native PDF links remain usable if this browser cannot display the inline reader.
  const view = $('view'), paper = $('paper');
  let active = null, serial = 0, resizeTimer;
  const sync = () => {
    if (!active) return;
    const {number, count, zoom, pdf} = active;
    $('number').value = number;
    $('number').max = count;
    $('total').textContent = count;
    $('zoom').textContent = Math.round(zoom * 100) + '%';
    $('prev').disabled = !pdf || number <= 1;
    $('next').disabled = !pdf || number >= count;
    $('out').disabled = !pdf || zoom <= 1;
    $('in').disabled = !pdf || zoom >= 3;
    $('number').disabled = !pdf;
  };
  function problem() {
    paper.hidden = true;
    $('loading').hidden = false;
    $('message').textContent = strings.error;
    $('fallback').hidden = false;
  }
  async function hotspot(a, viewport, pdf) {
    let node;
    if (a.dest) {
      const dst = typeof a.dest === 'string' ? await pdf.getDestination(a.dest) : a.dest;
      if (!dst) return null;
      const n = (Number.isInteger(dst[0]) ? dst[0] : await pdf.getPageIndex(dst[0])) + 1;
      if (n < 1 || n > pdf.numPages) return null;
      node = document.createElement('button');
      label(node,strings.number + ' ' + n);
      node.onclick = () => go(n);
    } else if (a.url && /^https:\/\//i.test(a.url)) {
      node = document.createElement('a');
      node.href = a.url;
      node.target = '_blank';
      node.rel = 'noopener noreferrer';
      label(node,new URL(a.url).hostname);
    } else return null;
    node.className = 'hotspot';
    const [x,y,X,Y] = viewport.convertToViewportRectangle(a.rect);
    Object.assign(node.style,{
      left: 100 * Math.min(x,X)/viewport.width + '%', top: 100 * Math.min(y,Y)/viewport.height + '%',
      width: 100 * Math.abs(X-x)/viewport.width + '%', height:100 * Math.abs(Y-y)/viewport.height + '%'
    });
    return node;
  }
  async function render(reset=true) {
    if (!active?.pdf || !reader.open) return;
    const state = active;
    const ticket = ++serial;
    state.renderTask?.cancel();
    sync();
    if (reset) { paper.hidden=true; $('loading').hidden=false; }
    $('message').textContent = strings.loading;
    $('fallback').hidden = true;
    try {
      const page = await state.pdf.getPage(state.number);
      if (ticket !== serial) return;
      const base = page.getViewport({scale:1});
      const margin = view.clientWidth < 600 ? 8 : 32;
      const fit = Math.min((view.clientWidth - margin) / base.width, (view.clientHeight - margin) / base.height);
      const viewport = page.getViewport({scale: Math.max(.15,fit) * state.zoom});
      const ratio = Math.min(2.5, Math.max(1,window.devicePixelRatio || 1), Math.sqrt(11000000/(viewport.width*viewport.height)));
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width * ratio);
      canvas.height = Math.ceil(viewport.height * ratio);
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',$('reader-title').textContent + ' · ' + strings.number + ' ' + state.number);
      state.renderTask = page.render({
        canvasContext: canvas.getContext('2d',{alpha:false}), viewport, transform:[ratio,0,0,ratio,0,0]
      });
      const annotations = page.getAnnotations().then(items => Promise.all(items.map(a => hotspot(a,viewport,state.pdf).catch(() => null)))).catch(()=>[]);
      await state.renderTask.promise;
      const links = await annotations;
      if (ticket !== serial) return;
      state.renderTask = null;
      paper.style.width = viewport.width + 'px';
      paper.style.height = viewport.height + 'px';
      paper.replaceChildren(canvas, ...links.filter(Boolean));
      $('loading').hidden = true;
      paper.hidden = false;
      if (reset) view.scrollTo(0,0);
      else view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    } catch (error) {
      if (ticket === serial && error.name !== 'RenderingCancelledException') problem();
    }
  }
  function go(n) {
    if (!active?.pdf) return;
    const number = Math.min(active.count, Math.max(1, Math.round(n) || active.number));
    if (number !== active.number) { active.number = number; render(); }
    else sync();
  }
  async function openReader(link) {
    const edition = link.closest('[data-edition]').dataset.edition;
    $('reader-title').textContent = names[edition] || strings.line1 + ' ' + strings.line2;
    $('original').href = $('fallback').href = $('reader-download').href = link.href;
    $('reader-download').dataset.edition = edition;
    $('message').textContent = strings.loading;
    $('loading').hidden = false;
    paper.hidden = $('fallback').hidden = true;
    const state = {count:edition==='all'?100:12,number:1,zoom:1};
    active = state;
    sync();
    reader.showModal();
    try {
      const lib = await import('/handbook/assets/pdf.min.mjs');
      if (state !== active) return;
      lib.GlobalWorkerOptions.workerSrc = '/handbook/assets/pdf.worker.min.mjs';
      state.task = lib.getDocument({url:link.href, isEvalSupported:false});
      state.pdf = await state.task.promise;
      if (state !== active) return;
      state.count = state.pdf.numPages;
      render();
    } catch { if (state === active) problem(); }
  }
  all('[data-read]').forEach(link => link.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openReader(link).catch(() => { location.href=link.href; });
  }));
  reader.addEventListener('close', () => {
    const state = active;
    active = null;
    serial++;
    state?.renderTask?.cancel();
    state?.task?.destroy().catch(()=>{});
    paper.replaceChildren();
    clearTimeout(resizeTimer);
  });
  $('prev').onclick = () => go(active.number - 1);
  $('next').onclick = () => go(active.number + 1);
  $('number').onchange = e => go(e.target.valueAsNumber);
  $('number').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('number').onfocus = e => e.target.select();
  $('in').onclick = () => { active.zoom = Math.min(3,active.zoom + .25); render(false); };
  $('out').onclick = () => { active.zoom = Math.max(1,active.zoom - .25); render(false); };
  reader.addEventListener('keydown', e => {
    if (!active?.pdf || e.target === $('number') || e.ctrlKey || e.altKey || e.metaKey) return;
    const n = {ArrowLeft:active.number-1,ArrowRight:active.number+1,PageUp:active.number-1,PageDown:active.number+1,Home:1,End:active.count}[e.key];
    if (n !== undefined) { e.preventDefault(); go(n); }
  });
  let startTouch;
  view.addEventListener('touchstart', e => {
    startTouch = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  view.addEventListener('touchend', e => {
    if (!startTouch || active?.zoom !== 1 || window.visualViewport?.scale > 1 || e.touches.length) return;
    const t = e.changedTouches[0], dx = t.clientX - startTouch.clientX, dy = t.clientY - startTouch.clientY;
    if (Math.abs(dx)>65 && Math.abs(dx)>2*Math.abs(dy)) go(active.number+(dx<0?1:-1));
    startTouch = null;
  },{passive:true});
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    if (active?.pdf) resizeTimer = setTimeout(() => render(false),160);
  });
})();
