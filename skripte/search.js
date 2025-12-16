document.addEventListener('DOMContentLoaded', () => {
  const forma = document.getElementById('homeSearch');
  if(!forma) return;
  forma.addEventListener('submit', (e)=>{
    e.preventDefault();
    const q = document.getElementById('q').value.trim();
    const region = document.getElementById('fRegion').value;
    const era = document.getElementById('fEra').value;
    const unesco = document.getElementById('fUnesco').checked;

    const parametri = new URLSearchParams();
    if(q) parametri.set('q', q);
    if(region) parametri.set('region', region);
    if(era) parametri.set('era', era);
    if(unesco) parametri.set('unesco', '1');

    location.href = 'galerija.html' + (parametri.toString() ? '?' + parametri.toString() : '');
  });
});
