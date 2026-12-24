(() => {
  const en = document.documentElement.lang === 'en';
  const t = (tr, eng) => en ? eng : tr;
  const form = document.querySelector('form[data-wa], form[data-endpoint]');
  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('.status');
  const report = (msg,failed=false) => {
    status.textContent = msg;
    status.classList.toggle('error',failed);
  };
  for (const f of form.querySelectorAll('input[required]:not([type=checkbox]),textarea[required]')) {
    f.addEventListener('input', () => f.setCustomValidity(f.value && !f.value.trim() ? t('Lütfen bu alanı doldurun.','Please enter a value.') : ''));
  }
  function launch(number, message) {
    window.open(number+'?text='+encodeURIComponent(message), '_blank', 'noopener,noreferrer');
    report(t('Göndermek için WhatsApp’ta mesajı onaylayın. Açılmadıysa e-posta ile iletişime geçebilirsiniz.', 'Check and send your draft in WhatsApp. If it did not open, email the team instead.'));
  }
  const steps = [...form.querySelectorAll('.form-step')];
  function step(n) {
    steps.forEach((s,i) => { s.hidden=i!==n; });
    document.getElementById('currentStep').textContent = String(n+1);
    form.scrollIntoView({block:'start'});
    steps[n].querySelector('input')?.focus({preventScroll:true});
  }
  function advance(){
    if ([...steps[0].querySelectorAll('input')].every(i=>i.reportValidity())) step(1);
  }
  if(steps.length) {
    form.querySelector('.next-button').addEventListener('click',advance);
    form.querySelector('.back-button').addEventListener('click',()=>step(0));
    form.querySelectorAll('button').forEach(b=>b.disabled=false);
  }
  const packages = form.elements.namedItem('package_interest');
  if (packages) {
    const choice=new URLSearchParams(location.search).get('package');
    if ([...packages.options].some(o=>o.value===choice)) packages.value=choice;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    if (steps.length && !steps[0].hidden) return advance();
    const fd = new FormData(form);
    if(fd.get('website')) return;
    const values = Object.fromEntries([...fd].map(([k,v])=>[k,v.trim()]));
    if(form.dataset.wa){
      const msg = [t('Anatolian Warriors 2027 · İletişim','Anatolian Warriors 2027 · Enquiry')];
      for (const [key, value] of Object.entries(values)) {
        if(!value || key==='kvkkConsent'||key==='website') continue;
        const el=form.querySelector('[name="'+key+'"]');
        const label=el.closest('fieldset')?.querySelector('legend') || el.closest('label')?.querySelector('b');
        if(label) msg.push(label.textContent+': '+fd.getAll(key).join(', ').trim());
      }
      return launch(form.dataset.wa,msg.join('\n'));
    }
    const fallback = document.getElementById('lead-fallback');
    const payload = {
      action:'lead.create',
      data:{
        company_name:values.company_name, sector:values.sector, full_name:values.full_name,
        email:values.email, phone:values.phone, budget_range:values.budget_range||'',
        package_interest:values.package_interest||'', goals:fd.getAll('goal').join(', '),
        message:values.message, source_page:location.pathname.split('/').pop()
      }
    };
    button.disabled=true;
    fallback.hidden=true;
    report(t('Gönderiliyor…','Sending…'));
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),25000);
    try {
      // One simple POST. Do not retry automatically if the endpoint cannot return a readable receipt.
      const response=await fetch(form.dataset.endpoint,{method:'POST',signal:controller.signal,
        headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
      if (!response.ok) throw Error();
      const reply=await response.json();
      if(!(reply.ok===true || reply.success===true || reply.status==='success') || reply.error || reply.ok===false || reply.success===false) throw Error();
      form.reset();
      report(t('Başvurunuz alındı. Teşekkür ederiz.','We received your enquiry. Thank you.'));
    } catch {
      report(t('Başvurunun kaydedildiği doğrulanamadı. Bilgileriniz formda duruyor. Tekrar göndermeden önce e-posta ile teyit edebilirsiniz.','We could not confirm receipt. Your entries are still here. Please check by email before sending again.'),true);
      fallback.hidden=false;
    } finally {
      clearTimeout(timeout);
      button.disabled=false;
      status.focus();
    }
  });
  button.disabled=false;
})();
