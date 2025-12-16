// skripte/mapa.js

(async () => {
  // 1) Učitaj podatke (pokušaj data/, pa skripte/)
  async function ucitaj() {
    try {
       const r2 = await fetch('../skripte/spomenici.json');
      if (r2.ok) return r2.json();
      throw new Error('Nema spomenici.json ');
    } catch {
    
    }
  }

  const podaci = await ucitaj();

  // 2) Leaflet mapa (ID mora biti "mapa")
  const mapaEl = document.getElementById('mapa');
  if (!mapaEl) {
    console.error('Element #mapa nije pronađen u DOM-u.');
    return;
  }

  const mapa = L.map('mapa').setView([44.0, 20.7], 7);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(mapa);

  let markeri = [];

  function ocistiMarkere() {
    markeri.forEach(m => mapa.removeLayer(m));
    markeri = [];
  }

  // 3) Render spiska (ID: spisak)
  function prikaziSpisak(items) {
    const spisak = document.getElementById('spisak');
    if (!spisak) return;
    spisak.innerHTML = '';
    items.forEach(s => {
      const li = document.createElement('li');
      li.innerHTML = `
        <a href="spomenik.html?slug=${encodeURIComponent(s.slug)}">${s.naziv}</a>
        <div class="mutirano">
          ${(s.lokacija?.region) ? s.lokacija.region : 'Nepoznato'}
          • ${s.unesco?.jeste ? 'UNESCO' : 'Nacionalno'}
        </div>
      `;
      spisak.appendChild(li);
    });
  }

  // 4) Render markera + spiska
  function prikazi(items) {
    ocistiMarkere();
    items.forEach(s => {
      const lat = s.lokacija?.lat;
      const lng = s.lokacija?.lng;
      if (lat != null && lng != null) {
        const marker = L.marker([lat, lng]).addTo(mapa)
          .bindPopup(`
            <b>${s.naziv}</b><br>
            ${s.lokacija?.region || ''}<br>
            <a href="spomenik.html?slug=${encodeURIComponent(s.slug)}">Vidi detalje</a>
          `);
        markeri.push(marker);
      } else {
        console.warn('Spomenik nema koordinate:', s);
      }
    });
    prikaziSpisak(items);
  }

  // 5) Inicijalno sve
  prikazi(podaci);

  // 6) Filtriranje (ID-jevi: pretragaMapa, unescoMapa, dugmeFilterMapa)
  const dugme = document.getElementById('dugmeFilterMapa');
  const inputQ = document.getElementById('pretragaMapa');
  const cbU = document.getElementById('unescoMapa');

  if (dugme) {
    dugme.addEventListener('click', () => {
      const q = (inputQ?.value || '').toLowerCase().trim();
      const samoUNESCO = !!cbU?.checked;

      const filtrirani = podaci.filter(s => {
        const uNazivu = s.naziv?.toLowerCase().includes(q);
        const uRegionu = s.lokacija?.region?.toLowerCase().includes(q);
        const okQ = !q || uNazivu || uRegionu;
        const okU = !samoUNESCO || (s.unesco && s.unesco.jeste === true);
        return okQ && okU;
      });

      prikazi(filtrirani);
    });
  }
})();
