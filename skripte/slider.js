// HTML: .klizac [data-slider] .slajdovi .slajd .kontrola.prethodno/.sledece .tacke
document.querySelectorAll('[data-slider]').forEach(initSlider);

function initSlider(root){
  const traka = root.querySelector('.slajdovi');
  const slajdovi = Array.from(root.querySelectorAll('.slajd'));
  const proslo = root.querySelector('.prethodno');
  const sledece = root.querySelector('.sledece');
  const tacke = root.querySelector('.tacke');

  if (!traka || slajdovi.length === 0) return;

  let i = 0;

  // Kreiraj tačkice (indikatore)
  if (tacke){
    tacke.innerHTML = '';
    slajdovi.forEach((_, idx) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `Idi na slajd ${idx+1}`);
      if(idx === 0) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => goTo(idx));
      tacke.appendChild(b);
    });
  }

  // Prelazak na određeni slajd
  function goTo(n){
    i = (n + slajdovi.length) % slajdovi.length;
    slajdovi.forEach((el, idx) => el.classList.toggle('trenutno', idx === i));
    traka.style.transform = `translateX(${-100 * i}%)`;
    if (tacke){
      [...tacke.children].forEach((d, idx) => {
        if(idx === i) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }
  }

  // Navigacija strelicama
  proslo?.addEventListener('click', () => goTo(i - 1));
  sledece?.addEventListener('click', () => goTo(i + 1));

  // Startni slajd
  goTo(0);

  // Auto-rotacija (svakih 5 sekundi), pauza na hover
  let auto = setInterval(() => goTo(i + 1), 5000);
  root.addEventListener('mouseenter', () => clearInterval(auto));
  root.addEventListener('mouseleave', () => auto = setInterval(() => goTo(i + 1), 5000));
}