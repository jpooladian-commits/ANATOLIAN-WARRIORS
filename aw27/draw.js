(() => {
  const get = id => document.getElementById(id);
  const turkish = document.documentElement.lang === 'tr';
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
  position.closest('.draw').hidden=false;
})();
