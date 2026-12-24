(() => {
  const button = document.getElementById('navbtn');
  const nav = document.getElementById('nav');
  const toggle = open => button.setAttribute('aria-expanded', String(open));
  button.hidden = false;
  button.addEventListener('click', () => toggle(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => { if (!button.contains(e.target)) toggle(false); });
  document.addEventListener('focusin', e => { if (!nav.contains(e.target) && !button.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      toggle(false);
      button.focus();
    }
  });
  document.querySelectorAll('.print').forEach(b => {
    b.hidden = false;
    b.addEventListener('click', () => window.print());
  });
})();
