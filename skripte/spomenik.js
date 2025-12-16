// skripte/spomenik.js
(async () => {
  // Godina u footeru 
  const y = document.getElementById('y');
  if (y && !y.textContent) y.textContent = new Date().getFullYear();

  // Učitavanje podataka 
  async function ucitajPodatke() {
    try {
       const r2 = await fetch('../skripte/spomenici.json');
      if (r2.ok) return r2.json();
      throw new Error('Nema spomenici.json ');
    } catch {
    
    }
  }

  const params = new URLSearchParams(location.search);
  const slug = params.get('slug');
  const podaci = await ucitajPodatke();

  const s = podaci.find(x => x.slug === slug);
  const el = document.getElementById('detalj'); // ← ID usklađen sa HTML-om
  if (!el) {
    console.error('Nedostaje #detalj u DOM-u.');
    return;
  }

  if (!s) {
    el.innerHTML = `<h1>Spomenik nije pronađen</h1>`;
    return;
  }

  const unescoBadge = (s.unesco && s.unesco.jeste)
    ? `🟦 UNESCO ${s.unesco.godina || ''}`
    : 'Nacionalni spomenik';

  const region = s.lokacija?.region || 'Nepoznato';
  const lat = s.lokacija?.lat;
  const lng = s.lokacija?.lng;
  const heroSlika = (Array.isArray(s.slike) && s.slike[0]) ? s.slike[0] : 'placeholder.jpg';

  // Napuni sadržaj 
  el.innerHTML = `
    <article>
      <div class="slika">
        <img src="../slike/${heroSlika}" alt="${s.naziv}" style="border-radius:16px">
      </div>
      <div>
        <h1>${s.naziv}</h1>
        <p class="mutirano">${region} • ${s.era || ''} • ${s.kategorija || ''}</p>
        <p>${s.opis || ''}</p>
        <p><strong>${unescoBadge}</strong></p>

        ${Array.isArray(s.funFacts) && s.funFacts.length ? `
          <h3>Zanimljivosti</h3>
          <ul>${s.funFacts.map(f => `<li>${f}</li>`).join('')}</ul>
        ` : ''}

        ${Array.isArray(s.kviz) && s.kviz.length ? `
          <h3>Mini kviz</h3>
          <form id="kvizForm">
            ${s.kviz.map((pitanje, i) => `
              <fieldset>
                <legend>${i + 1}. ${pitanje.pitanje}</legend>
                ${pitanje.odgovori.map((odg, j) => `
                  <label>
                    <input type="radio" name="p${i}" value="${j}">
                    ${odg}
                  </label>
                `).join('')}
                <div class="feedback" id="f${i}"></div>
              </fieldset>
            `).join('')}
            <button type="submit" class="dugme">Pošalji odgovore</button>
            <button type="reset" class="dugme">Resetuj kviz</button>
            <div id="scoreMsg" class="mutirano" style="margin-top:1em;"></div>
          </form>
        ` : ''}

        <h3>Lokacija</h3>
        <div id="miniMap" class="mapa" style="height:400px;" aria-label="Lokacija na mapi"></div>
      </div>
    </article>
  `;

  // Leaflet mini-mapa
  if (lat != null && lng != null && typeof L !== 'undefined') {
    const mapa = L.map('miniMap').setView([lat, lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(mapa);
    L.marker([lat, lng]).addTo(mapa).bindPopup(s.naziv).openPopup();
  } else if (typeof L === 'undefined') {
    console.error('Leaflet nije učitan (L undefined). Proveri <script> za Leaflet u <head>.');
  } else {
    console.warn('Koordinate nisu definisane za ovaj spomenik:', s.naziv);
  }

  // Kviz logika
  const form = document.getElementById('kvizForm');
  if (form && Array.isArray(s.kviz)) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let tacnih = 0;
      s.kviz.forEach((pitanje, i) => {
        const odgovor = form.querySelector(`input[name="p${i}"]:checked`);
        const feedback = document.getElementById(`f${i}`);
        if (!odgovor) {
          feedback.textContent = "Odgovor nije izabran.";
          feedback.style.color = "#666";
          return;
        }
        const izabrano = parseInt(odgovor.value, 10);
        const tacan = pitanje.tacanIndex;
        if (izabrano === tacan) {
          feedback.textContent = "✅ Tačno!";
          feedback.style.color = "green";
          tacnih++;
        } else {
          feedback.textContent = `❌ Netačno! ${pitanje.objasnjenje || ''}`;
          feedback.style.color = "red";
        }
      });
      const scoreMsg = document.getElementById("scoreMsg");
      if (scoreMsg) scoreMsg.textContent = `Rezultat: ${tacnih} / ${s.kviz.length}`;
    });

    form.addEventListener('reset', () => {
      s.kviz.forEach((_, i) => {
        const feedback = document.getElementById(`f${i}`);
        if (feedback) feedback.textContent = '';
      });
      const scoreMsg = document.getElementById("scoreMsg");
      if (scoreMsg) scoreMsg.textContent = '';
    });
  }
})();
