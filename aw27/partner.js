(() => {
  const $=id=>document.getElementById(id);
  const form=$('partner-form'), button=$('submit-btn'), status=$('vip-status'), key=$('user-token');
  const code=$('promo-code'), auth=$('auth-card'), stats=$('stats-card');
  let active;
  function clear(){
    active?.abort();
    active=null;
    button.disabled=false;
    form.reset();
    key.value='';
    status.textContent='';
    stats.hidden=true;
    auth.hidden=false;
    for(const field of stats.querySelectorAll('dd,p')) field.textContent='';
    $('level').hidden=true;
    $('progress-bar').value=0;
  }
  function render(data) {
    const n=Number(data.totalTickets);
    if (!Number.isSafeInteger(n) || n<0 || data.totalTickets==null || data.totalRevenue==null) throw Error();
    $('display-code').textContent=data.promoCode||code.value.trim();
    $('stat-tickets').textContent=n.toLocaleString('tr-TR');
    $('stat-revenue').textContent=typeof data.totalRevenue==='number' ?
      data.totalRevenue.toLocaleString('tr-TR',{style:'currency',currency:'TRY'}) : String(data.totalRevenue);
    // Retain the original progress milestones. The signed agreement controls benefits and rates.
    const tiers=[[0,'Standart'],[50,'Alp'],[100,'Bey'],[1000,'Hakan']];
    const i=tiers.filter(([threshold])=>n>=threshold).length-1;
    const [from,label]=tiers[i], next=tiers[i+1];
    $('tier-badge').textContent=data.tier||label+' (gösterge)';
    $('tier-commission').textContent=data.commissionRate??'Partner anlaşmasına göre';
    $('perks-list').textContent=Array.isArray(data.perks)?data.perks.join(' · '):'';
    $('level').hidden=!next || Boolean(data.tier);
    if(next){
      $('next-tier-info').textContent=next[1]+' eşiğine '+(next[0]-n)+' bilet kaldı.';
      $('progress-bar').value=(n-from)*100/(next[0]-from);
    }
    auth.hidden=true;
    stats.hidden=false;
    stats.focus();
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(active) return;
    if(!code.value.trim() || !key.value.trim()){status.textContent='Kodu ve erişim anahtarını girin.';return;}
    const request=new AbortController();
    active=request;
    const timeout=setTimeout(()=>request.abort(),20000);
    button.disabled=true;
    status.textContent='Kayıtlar yükleniyor…';
    status.classList.remove('error');
    try{
      const url=new URL(form.dataset.source);
      url.search=new URLSearchParams({action:'get_affiliate_stats',promoCode:code.value.trim(),userToken:key.value.trim()});
      key.value='';
      const res=await fetch(url,{signal:request.signal,referrerPolicy:'no-referrer',cache:'no-store',credentials:'omit'});
      if(!res.ok) throw Error();
      const data=await res.json();
      if(active!==request) return;
      if(data.status!=='success') {
        status.classList.add('error');
        status.textContent='Giriş doğrulanamadı. Kodu ve anahtarı kontrol edin.';
        return;
      }
      status.textContent='';
      render(data);
    }catch{
      if(request===active){
        status.classList.add('error');
        status.textContent='Kayıtlar şu anda alınamadı. Lütfen tekrar deneyin.';
      }
    }finally{
      clearTimeout(timeout);
      if(request===active){button.disabled=false;active=null;}
    }
  });
  button.disabled=false;
  $('back-btn').addEventListener('click',()=>{clear();code.focus();});
  window.addEventListener('pagehide',clear);
})();
