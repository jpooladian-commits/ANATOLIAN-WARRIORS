(() => {
  const $ = id => document.getElementById(id);
  const board=$('board'), table=board.querySelector('tbody'), wrap=board.querySelector('.tablewrap');
  const filters=[...board.querySelectorAll('[data-course]')], search=$('search-input');
  const status=$('board-status'), alertBox=$('board-alert'), reload=$('reload');
  const en=document.documentElement.lang==='en';
  const t=(tr,eng)=>en ? eng : tr;
  const labels=filters.map(b=>b.textContent);
  const intro=status.textContent;
  const start=Date.parse(board.dataset.start);
  const courses=[1,2,3];
  const records=new Map();
  let selected=0, busy=false, errors=[], timer;
  const normalise=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i').trim();
  function display(){
    const q=normalise(search.value);
    const list=selected ? [selected] : courses;
    const fragment=document.createDocumentFragment();
    const failed=list.filter(n=>errors.includes(n));
    const cols=[...board.querySelectorAll('th')].map(h=>h.textContent);
    let count=0, total=0;
    for(const n of list){
      for(const r of records.get(n)||[]){
        total++;
        if(q && ![r.KatilimciAdi,r.Kod].some(val=>normalise(val).includes(q))) continue;
        const tr=document.createElement('tr');
        [labels[n],r.Rank,r.KatilimciAdi,r.Kod,r.Tarih,r.Asama,r.Sure,r.Durum].forEach((s,i)=>{
          const cell=document.createElement('td');
          cell.dataset.label=cols[i];
          cell.textContent=String(s??'—');
          tr.appendChild(cell);
        });
        fragment.appendChild(tr);
        count++;
      }
    }
    table.replaceChildren(fragment);
    wrap.hidden=!count;
    alertBox.textContent=failed.length ? t('Güncellenemedi. Son alınan veriler gösteriliyor. ','Update unavailable. Showing any previously loaded data. ')+failed.map(n=>labels[n]).join(', ') : '';
    if(Date.now()<start) status.textContent=intro;
    else if(count) status.textContent=t('Gösterilen sonuç sayısı ','Results shown · ')+count;
    else if(busy) status.textContent=t('Yükleniyor…','Loading…');
    else if(total && q) status.textContent=t('Bu ad veya kodla eşleşme bulunamadı.','No matches for that name or code.');
    else if(failed.length===list.length) status.textContent=t('Sonuçlar alınamadı.','Unable to load results.');
    else status.textContent=t('Henüz sonuç yayımlanmadı.','No results published yet.');
  }
  filters.forEach((button,i)=>button.addEventListener('click',()=>{
    selected=i;
    filters.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    display();
  }));
  search.addEventListener('input',display);
  async function update(){
    clearTimeout(timer);
    if(document.hidden || busy) return;
    if(Date.now()<start) {
      display();
      timer=setTimeout(update,Math.min(3600000,Math.max(1000,start-Date.now())));
      return;
    }
    busy=true;
    reload.hidden=false;
    reload.disabled=true;
    if(!records.size) display();
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),13000);
    const results=await Promise.allSettled(courses.map(async n=>{
      const res=await fetch(board.dataset.source+'?course='+n,{cache:'no-store',signal:controller.signal});
      if(!res.ok) throw Error();
      const data=await res.json();
      if(!data?.ok || !Array.isArray(data.rows) || !data.rows.every(r=>r && typeof r==='object')) throw Error();
      records.set(n,data.rows);
    }));
    clearTimeout(timeout);
    errors=courses.filter((n,i)=>results[i].status==='rejected');
    busy=false;
    reload.disabled=false;
    display();
    if(Date.now()<Date.parse('2027-09-05T00:00:00+03:00') && !document.hidden) timer=setTimeout(update,15000);
  }
  reload.addEventListener('click',update);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) clearTimeout(timer); else if(!busy) update(); });
  update();
})();
