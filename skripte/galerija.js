(async () => {
  const podaci = await (await fetch('../skripte/spomenici.json')).json();

  const p = new URLSearchParams(location.search);
  const q = (p.get('q') || '').toLowerCase();
  const region = p.get('region') || '';
  const era = p.get('era') || '';
  const unesco = p.get('unesco') === '1';

  const filtrirano = podaci.filter(s => {
    const okQ = !q || (s.naziv?.toLowerCase().includes(q) || s.lokacija?.region?.toLowerCase().includes(q));

    let okRegionEra = true;
    if (region && era) {
      okRegionEra = (s.lokacija?.region === region) || (s.era === era);
    } else if (region) {
      okRegionEra = s.lokacija?.region === region;
    } else if (era) {
      okRegionEra = s.era === era;
    }

    const okU = !unesco || (s.unesco && s.unesco.jeste === true);

    return okQ && okRegionEra && okU;
  });

  const gal = document.getElementById('gal');
  gal.innerHTML = '';

  if (p.toString()) {
    const info = document.createElement('div');
    info.className = 'muted';
    info.style.margin = '0 0 12px 0';
    info.textContent = `Filtri: ${q ? `q="${q}" ` : ''}${region ? `• ${region} ` : ''}${era ? `• ${era} ` : ''}${unesco ? '• UNESCO' : ''}`;
    gal.before(info);
  }

  if (!filtrirano.length) {
    gal.innerHTML = `
      <div class="card" style="padding:1rem">
        <h3>Nema rezultata</h3>
        <p class="muted">Pokušaj druge kriterijume ili <a href="galerija.html">resetuj filtere</a>.</p>
      </div>`;
    return;
  }

  filtrirano.forEach(s => {
    const a = document.createElement('a');
    a.href = `spomenik.html?slug=${encodeURIComponent(s.slug)}`;
    a.className = 'card fade';
    a.innerHTML = `
      <img loading="lazy" decoding="async" src="../slike/${s.slike?.[1]}" alt="${s.naziv}">
      <div class="card-body">
        <h3>${s.naziv}</h3>
        <p class="muted">
          ${s.lokacija?.region || 'Nepoznato'}
          ${s.unesco?.jeste ? ' • UNESCO' : ''}
          ${s.era ? ' • ' + s.era : ''}
        </p>
      </div>`;
    gal.appendChild(a);
  });
})();