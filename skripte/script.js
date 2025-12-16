// ========== GODINA U FOOTERU ==========
document.getElementById('y')?.append(new Date().getFullYear());


// ========== HAMBURGER / MENI ==========
const navToggle = document.querySelector('.meni-preklopnik');
const nav = document.getElementById('nav'); // #nav ostaje
navToggle?.addEventListener('click', () => {
  const otvori = nav?.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', otvori ? 'true' : 'false');
});

// Dropdown (tastatura + klik)
// .has-dropdown => .ima-podmeni ; .dropdown => .podmeni
document.querySelectorAll('.ima-podmeni > button').forEach(btn=>{
  const menu = btn.nextElementSibling;
  btn.addEventListener('click', ()=>{
    const otvori = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!otvori));
    btn.parentElement?.classList.toggle('open', !otvori); // za mobilni prikaz
  });
  btn.addEventListener('keydown', e=>{
    if(e.key==='ArrowDown'){ e.preventDefault(); menu?.querySelector('a')?.focus(); }
  });
});


// ========== TEMA (tamna/svetla) + PAMĆENJE ==========
const tema = document.getElementById('tema');
const kljuctema = 'theme';
const applyTheme = (t)=>{
  document.body.setAttribute('data-theme', t);
  if(tema){
    tema.textContent = t==='light' ? '🌙 Tamna' : '☀️ Svetla';
    tema.setAttribute('aria-pressed', t!=='light');
  }
};
let teme = localStorage.getItem(kljuctema);
if(!teme){ teme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; }
applyTheme(teme);
tema?.addEventListener('click', ()=>{
  teme = (document.body.getAttribute('data-theme') === 'light') ? 'dark' : 'light';
  localStorage.setItem(kljuctema, teme);
  applyTheme(teme);
});


// ========== A− / A+ (pristupačnost) ==========
const font = 'fontScale';
const clamp = (n,min,max)=>Math.min(Math.max(n,min),max);
let fontpovecanje = parseFloat(localStorage.getItem(font) || '1');
document.body.style.setProperty('--fontScale', fontpovecanje);
document.getElementById('fontPlus')?.addEventListener('click', ()=>{
  fontpovecanje = clamp(fontpovecanje + 0.1, 0.9, 1.5);
  document.body.style.setProperty('--fontScale', fontpovecanje);
  localStorage.setItem(font, fontScale);
});
document.getElementById('fontMinus')?.addEventListener('click', ()=>{
  fontpovecanje = clamp(fontpovecanje - 0.1, 0.9, 1.5);
  document.body.style.setProperty('--fontScale', fontpovecanje);
  localStorage.setItem(font, fontpovecanje);
});


// ========== HTML5 VALIDACIJA (globalno) ==========
document.querySelectorAll('form').forEach(f=>{
  f.setAttribute('novalidate','');
  f.addEventListener('submit', (e)=>{
    if(!f.checkValidity()){
      e.preventDefault();
      const firstInvalid = f.querySelector(':invalid');
      firstInvalid?.focus();
    }
  });
});


// ========== FADE-IN OBSERVER ==========
const io = ('IntersectionObserver' in window) ? new IntersectionObserver(entries=>{
  entries.forEach(en=>{ if(en.isIntersecting) en.target.classList.add('fade'); });
}) : null;
// ranije: '.card, .slide' — sada targetujemo '.slajd' (i dodaj druge ako koristiš)
document.querySelectorAll('.slajd').forEach(el=> io?.observe(el));


// ========== STATISTIKA PROJEKTA ==========
(function setupStats(){
  const statsRoot = document.getElementById('stats');
  if(!statsRoot) return;

  const elSpomenici = document.getElementById('stat-spomenici');
  const elUnesco    = document.getElementById('stat-unesco');
  const elGradovi   = document.getElementById('stat-gradovi');
  const elFotke     = document.getElementById('stat-fotke');

  const computeFromData = (data=[])=>{
    const ukupno = data.length;
    const unesco = data.filter(x => x.unesco && x.unesco.jeste).length;
    const regSet = new Set(data.map(x => x.lokacija?.region).filter(Boolean));
    const regiona = regSet.size || ukupno;
    const fotki = data.reduce((s,x)=> s + (Array.isArray(x.slike) ? x.slike.length : 0), 0);
    return {ukupno, unesco, regiona, fotki};
  };

  const countTo = (el, value, duration=1200)=>{
    if(!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce){ el.textContent = String(value); return; }
    const start = performance.now();
    const from = 0;
    const step = (now)=>{
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (value - from) * eased));
      if(p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const kick = ({ukupno, unesco, regiona, fotki})=>{
    elSpomenici && (elSpomenici.textContent = '0');
    elUnesco    && (elUnesco.textContent    = '0');
    elGradovi   && (elGradovi.textContent   = '0');
    elFotke     && (elFotke.textContent     = '0');

    let started = false;
    const obs = new IntersectionObserver((ents)=>{
      if(!started && ents.some(e=>e.isIntersecting)){
        started = true;
        countTo(elSpomenici, ukupno);
        countTo(elUnesco,    unesco);
        countTo(elGradovi,   regiona);
        countTo(elFotke,     fotki);
        obs.disconnect();
      }
    }, {threshold:0.3});
    obs.observe(statsRoot);
  };

  if (window.SPOMENICI_DATA && Array.isArray(window.SPOMENICI_DATA)){
    kick(computeFromData(window.SPOMENICI_DATA));
    return;
  }

  fetch('../data/spomenici.json').then(r=>{
    if(!r.ok) throw new Error('No dataset');
    return r.json();
  }).then(json=>{
    if(Array.isArray(json)) kick(computeFromData(json));
    else throw new Error('Bad dataset format');
  }).catch(()=>{
    kick({ukupno:7, unesco:3, regiona:7, fotki:14});
  });
})();