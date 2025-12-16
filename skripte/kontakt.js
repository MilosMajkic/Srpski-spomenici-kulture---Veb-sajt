// kontakt.js – validacija kontakt forme
document.addEventListener('DOMContentLoaded', () => {
  const cf = document.getElementById('formaKontakt');
  if (!cf) return;

  const povratnaporuka = document.getElementById('porukaForme');

  cf.addEventListener('submit', (e) => {
    e.preventDefault(); // za demo – da ne šalje na server

    const ime = cf.elements['ime'];
    const email = cf.elements['email'];
    const poruka = cf.elements['poruka'];
    const pp = cf.elements['privatnost'];

    // 1) Ime i prezime
    if (ime.value.trim().length < 2) {
      povratnaporuka.textContent = 'Ime i prezime mora imati bar 2 slova.';
      povratnaporuka.style.color = 'tomato';
      ime.focus();
      return;
    }

    // 2) Email
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email.value.trim())) {
      povratnaporuka.textContent = 'Unesite ispravan email (npr. ana@example.com).';
      povratnaporuka.style.color = 'tomato';
      email.focus();
      return;
    }

    // 3) Poruka
    if (poruka.value.trim().length < 10) {
      povratnaporuka.textContent = 'Poruka mora imati najmanje 10 karaktera.';
      povratnaporuka.style.color = 'tomato';
      poruka.focus();
      return;
    }

    // 4) Politika privatnosti
    if (!pp.checked) {
      povratnaporuka.textContent = 'Morate prihvatiti politiku privatnosti.';
      povratnaporuka.style.color = 'tomato';
      pp.focus();
      return;
    }

    // Ako je sve u redu
    povratnaporuka.textContent = 'Poruka uspešno poslata ✅';
    povratnaporuka.style.color = 'limegreen';
    cf.reset();
  });
});
