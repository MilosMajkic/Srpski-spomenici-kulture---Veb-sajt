// istorija.js

const ERA_ORDER = ["Antika", "Srednji vek", "Novi vek"];
const eraColor = (era) =>
  era === "Antika" ? "success" : era === "Srednji vek" ? "primary" : "warning";

const container = document.getElementById("timeline");

// Render kartice
function renderKartice(sp) {
  const col = document.createElement("div");
  col.className = "col-md-6 col-lg-4";

  const unescoBadge =
    sp.unesco && sp.unesco.jeste
      ? `<span class="badge text-bg-secondary" title="UNESCO">${sp.unesco.godina}</span>`
      : "";

  const tagovi = (sp.tagovi || [])
    .slice(0, 4)
    .map((t) => `<span class="badge text-bg-light border">${t}</span>`)
    .join(" ");

  const slike = sp.slike?.length ? `../slike/${sp.slike[0]}` : "images/placeholder.jpg";

// unutar renderCard
col.innerHTML = `
  <div class="card h-100 shadow-sm">
    <img src="${slike}" class="card-img-top" alt="${sp.naziv}">
    <div class="card-body d-flex flex-column">
      <h5 class="card-title mb-1">${sp.naziv}</h5>
      <div class="mb-2">
        <span class="badge text-bg-${eraColor(sp.era)}">${sp.era}</span>
        <span class="badge text-bg-info text-dark">${sp.kategorija}</span>
        ${unescoBadge}
        <span class="badge text-bg-dark">${sp.lokacija?.region || "Region"}</span>
      </div>
      <p class="card-text small flex-grow-1">
        ${(sp.opis || "").slice(0, 180)}${(sp.opis || "").length > 180 ? "…" : ""}
      </p>
      <div class="d-flex flex-wrap gap-1 mb-2">${tagovi}</div>
      <!-- svi idu na galeriju.html -->
      <a class="btn btn-primary mt-auto" href="../stranice/galerija.html">Detaljnije</a>
    </div>
  </div>
`;

  return col;
}

// Render epohe
function RenderEpohe(era, stvari) {
  const sec = document.createElement("section");
  sec.className = "mb-5 era-section";
  sec.dataset.era = era;

  const marker = document.createElement("div");
  marker.className = "t-marker";
  marker.style.top = "22px";
  sec.appendChild(marker);

  const header = document.createElement("div");
  header.className = "mb-3";
  header.innerHTML = `
    <h3 class="era-title h4 mb-1">${era}</h3>
    <span class="badge text-bg-${eraColor(era)}">${era}</span>
    <small class="text-muted ms-2">Ukupno: ${stvari.length}</small>
  `;
  sec.appendChild(header);

  const row = document.createElement("div");
  row.className = "row g-4";
  stvari.forEach((obj) => row.appendChild(renderKartice(obj)));
  sec.appendChild(row);

  return sec;
}

// Učitavanje JSON fajla
fetch("../skripte/spomenici.json")
  .then((res) => res.json())
  .then((data) => {
    const grupa = ERA_ORDER.reduce((acc, era) => {
      acc[era] = data.filter((x) => x.era === era);
      return acc;
    }, {});

    ERA_ORDER.forEach((era) => {
      const stvari = grupa[era] || [];
      if (stvari.length) container.appendChild(RenderEpohe(era, stvari));
    });

    // Filter epoha
    document.querySelectorAll("#eraFilters .nav-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const era = a.dataset.era;
        document.querySelectorAll("#eraFilters .nav-link").forEach((x) =>
          x.classList.remove("active")
        );
        a.classList.add("active");

        document.querySelectorAll(".era-section").forEach((sec) => {
          if (era === "Sve" || sec.dataset.era === era) sec.style.display = "";
          else sec.style.display = "none";
        });

        container.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    document.getElementById("y").textContent = new Date().getFullYear();
  })
  .catch((err) => console.error("Greška pri učitavanju JSON-a:", err));
