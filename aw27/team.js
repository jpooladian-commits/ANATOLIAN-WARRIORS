window.AW_CONFIG = Object.freeze({"scriptUrl": "https://script.google.com/macros/s/AKfycbxFqfS57T7b7GDWqv3xGnpFnGSIPSnbeG10y5kMPgwnIz-VE9KcPptuiMGm6n8QDd9ndA/exec"});

(() => {
  'use strict';
  const form = document.querySelector('#application-form');
  const steps = [...form.querySelectorAll('.form-step')];
  const stepItems = [...document.querySelectorAll('.stepper li')];
  const next = document.querySelector('#next-step');
  const previous = document.querySelector('#previous-step');
  const submit = document.querySelector('#submit-application');
  const errorBox = document.querySelector('#form-error');
  const interestsError = document.querySelector('#interests-error');
  const configuredUrl = String(window.AW_CONFIG?.scriptUrl || '').trim();
  const externalBridge = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(configuredUrl);
  const canSubmit = externalBridge && window.location.protocol === 'https:';
  let step = 0;
  let busy = false;
  let requestId = '';
  const otpPanel = document.querySelector('#otp-panel');
  const requestCode = document.querySelector('#request-code');
  const verifyCode = document.querySelector('#verify-code');
  const codeInput = document.querySelector('#otp-code');
  const otpStatus = document.querySelector('#otp-status');
  const otpTimer = document.querySelector('#otp-timer');
  const codeFields = document.querySelector('#otp-code-fields');
  let otp = null;
  let pendingSendId = '';
  let cooldownUntil = 0;
  let sessionToken = randomId();
  try {
    const saved = window.sessionStorage.getItem('aw-otp-session');
    if (/^[a-zA-Z0-9_-]{16,128}$/.test(saved || '')) sessionToken = saved;
    else window.sessionStorage.setItem('aw-otp-session', sessionToken);
  } catch { /* A random in-memory session also works when storage is blocked. */ }

  function randomId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    return [...bytes].map(n => n.toString(16).padStart(2, '0')).join('');
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    errorBox.focus({ preventScroll: true });
  }

  function clearError() {
    errorBox.textContent = '';
    errorBox.hidden = true;
  }

  function setStep(value, focus = true) {
    step = Math.max(0, Math.min(2, value));
    steps.forEach((el, i) => { el.hidden = i !== step; });
    stepItems.forEach((el, i) => {
      if (i === step) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
      el.classList.toggle('complete', i < step);
    });
    document.querySelector('#step-number').textContent = `0${step + 1} / 03`;
    previous.hidden = step === 0;
    next.hidden = step === 2;
    submit.hidden = step !== 2;
    clearError();
    if (focus) {
      const first = steps[step].querySelector('input, select, textarea');
      first?.focus({ preventScroll: true });
      if (window.matchMedia('(max-width: 600px)').matches) {
        document.querySelector('.form-panel').scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    }
  }

  function validateStep(index) {
    if (index === 0 && !form.querySelector('input[name="interests"]:checked')) {
      interestsError.textContent = 'Lütfen en az bir alan seç.';
      document.querySelector('#skill-options input').focus();
      return false;
    }
    interestsError.textContent = '';
    for (const input of steps[index].querySelectorAll('input, select, textarea')) {
      if (input.id === 'otp-code') continue;
      if (input.type !== 'checkbox') input.value = input.value.trim();
      if (input.id === 'phone') {
        input.setCustomValidity(phoneIsValid(input.value) ? '' : 'Geçerli bir cep telefonu yaz. Türkiye: +90 5… Diğer ülkeler: +ülke kodu…');
      }
      if (input.id === 'portfolio') {
        input.setCustomValidity(!input.value || /^https?:\/\/\S+$/i.test(input.value) ? '' : 'Bağlantını https:// ile başlayacak şekilde yaz.');
      }
      if (!input.checkValidity()) {
        input.reportValidity();
        return false;
      }
    }
    return true;
  }

  function payloadFromForm() {
    const data = new FormData(form);
    return {
      requestId: requestId || (requestId = randomId()),
      fullName: String(data.get('fullName') || '').trim(),
      city: String(data.get('city') || '').trim(),
      email: String(data.get('email') || '').trim().toLowerCase(),
      phone: String(data.get('phone') || '').trim(),
      university: String(data.get('university') || '').trim(),
      interests: data.getAll('interests'),
      experience: String(data.get('experience') || ''),
      availability: String(data.get('availability') || ''),
      motivation: String(data.get('motivation') || '').trim(),
      portfolio: String(data.get('portfolio') || '').trim(),
      consent: document.querySelector('#consent').checked === true,
      website: String(data.get('website') || ''),
      source: 'web'
    };
  }

  function phoneIsValid(value) {
    if (!/^\+?[0-9() \-]+$/.test(value)) return false;
    let digits = value.replace(/\D/g, '');
    if (/^5[0-9]{9}$/.test(digits)) digits = '90' + digits;
    else if (/^05[0-9]{9}$/.test(digits)) digits = '90' + digits.slice(1);
    else if (/^0090[0-9]{10}$/.test(digits)) digits = digits.slice(2);
    else if (!value.startsWith('+') && !/^905[0-9]{9}$/.test(digits)) return false;
    return /^[1-9][0-9]{6,14}$/.test(digits) && (!digits.startsWith('90') || /^905[0-9]{9}$/.test(digits));
  }

  function contactPayload() {
    return {
      phone: document.querySelector('#phone').value.trim(),
      email: document.querySelector('#email').value.trim().toLowerCase(),
      consent: document.querySelector('#consent').checked === true,
      website: document.querySelector('#website').value,
      sessionToken
    };
  }

  function setOtpStatus(message, isError = false) {
    otpStatus.textContent = message;
    otpStatus.classList.toggle('has-error', isError);
  }

  function backendVersionError() {
    return new Error('SMS doğrulama bağlantısı güncel değil. Lütfen WhatsApp destek hattına yaz. (AW-VER)');
  }

  // Legacy registration handlers mistake an OTP request for a whole application
  // and return a consent error. Report the protocol mismatch instead.
  function checkOtpProtocol(result) {
    if (!result || typeof result.ok !== 'boolean' || (!result.ok && (!result.code || ['CONSENT', 'REQUEST'].includes(result.code)))) throw backendVersionError();
  }

  function proofIsValid() { return Boolean(otp?.proof && otp.proofExpiresAt > Date.now()); }

  function renderOtp() {
    const now = Date.now();
    if (otp?.proof && otp.proofExpiresAt <= now) {
      otp.proof = '';
      setOtpStatus('Doğrulama süren doldu. Yeni kod iste.', true);
    }
    const verified = proofIsValid();
    const seconds = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
    otpPanel.classList.toggle('is-verified', verified);
    codeFields.hidden = !otp || verified;
    requestCode.hidden = verified;
    requestCode.disabled = busy || !canSubmit || seconds > 0;
    requestCode.textContent = seconds ? `YENİ KOD İÇİN ${seconds} SN` : pendingSendId ? 'GÖNDERİMİ KONTROL ET' : otp ? 'YENİ KOD GÖNDER' : 'DOĞRULAMA KODU GÖNDER';
    codeInput.disabled = busy || verified;
    verifyCode.disabled = busy || !otp || verified || !/^[0-9]{6}$/.test(codeInput.value) || otp.expiresAt <= now;
    submit.disabled = busy || !canSubmit || !verified;
    if (!otp || verified) otpTimer.textContent = '';
    else {
      const left = Math.max(0, Math.ceil((otp.expiresAt - now) / 1000));
      otpTimer.textContent = left ? `Kodun kalan süresi: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Kodun süresi doldu. Yeni kod iste.';
    }
  }

  function resetOtp(message = 'Türkiye cep numaralarına SMS, diğer ülke numaraları için e-posta ile kod gönderilir.') {
    otp = null; pendingSendId = ''; cooldownUntil = 0; codeInput.value = '';
    setOtpStatus(message); renderOtp();
  }

  function setBusy(value) {
    busy = value;
    steps.forEach(fieldset => { fieldset.disabled = value; });
    previous.disabled = value; next.disabled = value;
    form.setAttribute('aria-busy', String(value));
    renderOtp();
  }

  function validateAll() {
    for (let i = 0; i < steps.length; i++) {
      setStep(i, false);
      if (!validateStep(i)) return false;
    }
    return true;
  }

  requestCode.addEventListener('click', async () => {
    if (busy || !canSubmit || cooldownUntil > Date.now() || !validateAll()) return;
    pendingSendId ||= randomId();
    const data = { ...contactPayload(), action: 'otp_request', sendRequestId: pendingSendId };
    setBusy(true); clearError(); setOtpStatus('Kod gönderimi başlatılıyor…');
    try {
      const result = await sendWithExternalBridge(data);
      checkOtpProtocol(result);
      if (!result?.ok) {
        pendingSendId = '';
        if (result?.retryAfter) cooldownUntil = Date.now() + Number(result.retryAfter) * 1000;
        throw new Error(result?.error || 'Kod gönderilemedi. Lütfen tekrar dene.');
      }
      if (!/^[a-zA-Z0-9_-]{16,80}$/.test(result.challengeId || '')) throw backendVersionError();
      otp = { challengeId: result.challengeId, channel: result.channel, expiresAt: Number(result.expiresAt), proof: result.verified ? result.proof : '', proofExpiresAt: Number(result.proofExpiresAt) || 0 };
      pendingSendId = ''; cooldownUntil = Number(result.resendAt) || Date.now() + 60000;
      codeInput.value = '';
      setOtpStatus(result.verified ? 'İletişim bilgin doğrulandı. Başvurunu gönderebilirsin.' : result.deliveryUnknown ? `${result.destination}: gönderim sonucu henüz doğrulanamadı. Kod ulaştıysa aşağıya yaz; ulaşmadıysa süre dolunca yeni kod iste.` : `${result.destination} için ${result.channel === 'sms' ? 'SMS' : 'e-posta'} kodu gönderime alındı. Gelen 6 haneli kodu yaz.`);
    } catch (error) {
      setOtpStatus(error.message || 'Bağlantı kurulamadı. Gönderimi tekrar kontrol et.', true);
    } finally {
      setBusy(false);
      if (otp && !proofIsValid()) codeInput.focus({ preventScroll: true });
    }
  });

  verifyCode.addEventListener('click', async () => {
    if (busy || !otp || !/^[0-9]{6}$/.test(codeInput.value)) return;
    const data = { ...contactPayload(), action: 'otp_verify', challengeId: otp.challengeId, code: codeInput.value };
    setBusy(true); clearError();
    try {
      const result = await sendWithExternalBridge(data);
      checkOtpProtocol(result);
      if (result.ok && (!result.verified || !/^[a-f0-9]{64}$/.test(result.proof || ''))) throw backendVersionError();
      if (!result?.ok || !result.verified || !/^[a-f0-9]{64}$/.test(result.proof || '')) {
        if (result?.code === 'EXPIRED' || result?.code === 'ATTEMPTS' || result?.attemptsRemaining === 0) otp.expiresAt = 0;
        throw new Error(result?.error || 'Kod doğrulanamadı. Lütfen tekrar dene.');
      }
      otp.proof = result.proof; otp.proofExpiresAt = Number(result.proofExpiresAt);
      codeInput.value = '';
      setOtpStatus('İletişim bilgin doğrulandı. Başvurunu gönderebilirsin.');
    } catch (error) { setOtpStatus(error.message || 'Kod doğrulanamadı.', true); }
    finally { setBusy(false); if (proofIsValid()) submit.focus({ preventScroll: true }); }
  });

  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.replace(/\D/g, '').slice(0, 6); renderOtp();
  });
  codeInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); if (!verifyCode.disabled) verifyCode.click(); }
  });
  ['phone', 'email'].forEach(id => document.querySelector(`#${id}`).addEventListener('input', () => {
    if (!busy) resetOtp('İletişim bilgin değişti. Yeni bir doğrulama kodu iste.');
  }));
  window.setInterval(() => { if (!form.hidden) renderOtp(); }, 1000);

  function trustedGoogleOrigin(origin) {
    try {
      const url = new URL(origin);
      return url.protocol === 'https:' && (url.hostname === 'script.google.com' || url.hostname === 'script.googleusercontent.com' || url.hostname.endsWith('-script.googleusercontent.com'));
    } catch { return false; }
  }

  // Success requires both a Google-hosted response and the exact random nonce.
  // A form POST avoids opaque fetch responses and CORS preflight assumptions.
  function sendWithExternalBridge(data) {
    return new Promise((resolve, reject) => {
      const nonce = randomId();
      const iframe = document.createElement('iframe');
      iframe.name = `aw-receipt-${nonce}`;
      iframe.title = 'Başvuru bağlantısı';
      iframe.hidden = true;
      const postForm = document.createElement('form');
      postForm.method = 'POST';
      postForm.action = configuredUrl;
      postForm.target = iframe.name;
      postForm.hidden = true;
      const values = { payload: JSON.stringify(data), nonce, origin: window.location.origin };
      for (const [name, value] of Object.entries(values)) {
        const input = document.createElement('input');
        input.type = 'hidden'; input.name = name; input.value = value;
        postForm.append(input);
      }
      let timer;
      function cleanup() {
        window.clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        iframe.remove(); postForm.remove();
      }
      function onMessage(event) {
        const response = event.data;
        if (!trustedGoogleOrigin(event.origin) || !response || response.type !== 'AW_APPLICATION_RESULT' || response.nonce !== nonce) return;
        cleanup(); resolve(response.result);
      }
      timer = window.setTimeout(() => {
        cleanup();
        reject(new Error('İşlemin sonucu doğrulanamadı. Bilgilerini koruduk; aynı işlemi tekrar kontrol edebilirsin.'));
      }, 45000);
      window.addEventListener('message', onMessage);
      document.body.append(iframe, postForm);
      try { postForm.submit(); }
      catch { cleanup(); reject(new Error('Bağlantı kurulamadı. Lütfen biraz sonra tekrar dene.')); }
    });
  }

  next.addEventListener('click', () => { if (!busy && validateStep(step)) setStep(step + 1); });
  previous.addEventListener('click', () => { if (!busy) setStep(step - 1); });
  form.querySelectorAll('input[name="interests"]').forEach(input => input.addEventListener('change', () => { interestsError.textContent = ''; }));
  form.querySelectorAll('input, textarea, select').forEach(input => input.addEventListener('input', () => {
    input.setCustomValidity?.('');
    if (!busy && input.id !== 'otp-code') requestId = '';
    clearError();
  }));
  document.querySelector('#motivation').addEventListener('input', event => {
    document.querySelector('#character-count').textContent = `${event.target.value.length} / 1000`;
  });

  document.querySelectorAll('a[data-role]').forEach(link => link.addEventListener('click', () => {
    const input = [...form.querySelectorAll('input[name="interests"]')].find(el => el.value === link.dataset.role);
    if (input) input.checked = true;
    if (!busy) requestId = '';
    interestsError.textContent = '';
    if (!busy) setStep(0, false);
  }));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    // Enter advances the current page instead of submitting hidden steps.
    if (step < 2) { if (validateStep(step)) setStep(step + 1); return; }
    if (!validateAll()) return;
    if (!canSubmit) { showError('Başvurular yakında açılıyor. Açılış duyurusunu takipte kal.'); return; }
    if (!proofIsValid()) { showError('Başvurunu göndermeden önce iletişim bilgini doğrula.'); requestCode.focus({ preventScroll: true }); return; }
    const data = { ...payloadFromForm(), action: 'submit', sessionToken, challengeId: otp.challengeId, verificationProof: otp.proof };
    setBusy(true); clearError(); submit.classList.add('is-loading');
    submit.textContent = 'GÖNDERİLİYOR…';
    try {
      const result = await sendWithExternalBridge(data);
      if (!result || result.ok !== true || !/^AW-[A-Z0-9-]{6,50}$/.test(String(result.reference || ''))) {
        if (['OTP_REQUIRED', 'OTP_EXPIRED', 'CONTACT_CHANGED'].includes(result?.code)) resetOtp('Doğrulamanı yenilemek için yeni kod iste.');
        throw new Error(result?.error || 'Başvuru kaydı doğrulanamadı. Lütfen tekrar dene.');
      }
      document.querySelector('#receipt-number').textContent = result.reference;
      if (result.duplicate) document.querySelector('#success-description').textContent = 'Bu iletişim bilgisiyle başvurun zaten kayıtlı. Mevcut başvuru numaranı aşağıda bulabilirsin.';
      const channel = result.notificationChannel === 'email' ? 'E-posta' : 'SMS';
      document.querySelector('#notification-status').textContent = result.notification === 'accepted' ? `${channel} ile başvuru numaran gönderime alındı.` : result.notification === 'unknown' ? `Başvurun kaydedildi. ${channel} bildiriminin sonucu henüz doğrulanamadı. Başvuru numaranı sakla.` : `Başvurun kaydedildi. ${channel} bildirimi henüz gönderilemedi. Başvuru numaranı sakla; destek için WhatsApp bağlantısını kullanabilirsin.`;
      document.querySelector('.stepper').hidden = true;
      document.querySelector('#step-number').textContent = 'TAMAMLANDI';
      form.hidden = true;
      const success = document.querySelector('#success-state');
      success.hidden = false; success.focus({ preventScroll: true });
      form.reset();
    } catch (error) {
      showError(error.message || 'Şu anda başvuru gönderilemedi. Lütfen tekrar dene.');
    } finally {
      setBusy(false);
      submit.classList.remove('is-loading');
      submit.innerHTML = 'BAŞVURUMU GÖNDER <span aria-hidden="true">↗</span>';
      form.removeAttribute('aria-busy');
    }
  });

  if (!canSubmit) {
    document.querySelector('#opening-notice').hidden = false;
    if (window.location.protocol !== 'https:') document.querySelector('#opening-notice').textContent = 'Başvuru göndermek için bu sayfayı HTTPS bağlantısından aç.';
    submit.disabled = true;
    submit.textContent = 'BAŞVURULAR YAKINDA AÇILIYOR';
  }

  const privacy = document.querySelector('#privacy-dialog');
  document.querySelectorAll('[data-open-privacy]').forEach(button => button.addEventListener('click', () => privacy.showModal()));
  document.querySelector('#close-privacy').addEventListener('click', () => privacy.close());
  privacy.addEventListener('click', event => { if (event.target === privacy) {
    const r = privacy.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) privacy.close();
  } });

  setStep(0, false);
  renderOtp();
})();
