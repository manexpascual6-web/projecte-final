/*
  Part 4 · Cel Fosc BCN — interactivitat
  1. Menú desplegable per a pantalles petites.
  2. Filtre d'objectes celestes per tipus (pàgina «Què observar»).
  3. Preguntes freqüents desplegables (pàgina «Contaminació lumínica»).
*/

/* ---------- 1. Menú per a mòbil ---------- */
const botoMenu = document.querySelector(".boto-menu");
const menu = document.getElementById("menu-principal");

if (botoMenu && menu) {
  botoMenu.addEventListener("click", () => {
    const obert = menu.classList.toggle("obert");
    botoMenu.setAttribute("aria-expanded", String(obert));
    botoMenu.textContent = obert ? "✕" : "☰";
  });
}

/* ---------- 2. Filtre d'objectes celestes ---------- */
const botonsFiltre = document.querySelectorAll("[data-filtre]");
const targetesObjectes = document.querySelectorAll("#objectes [data-tipus]");
const recompte = document.getElementById("recompte");

// Mostra només les targetes del tipus triat i actualitza el recompte.
function aplicaFiltre(tipus) {
  let visibles = 0;
  targetesObjectes.forEach((targeta) => {
    const coincideix = tipus === "tots" || targeta.dataset.tipus === tipus;
    targeta.hidden = !coincideix;
    if (coincideix) visibles++;
  });
  botonsFiltre.forEach((boto) => {
    boto.setAttribute("aria-pressed", String(boto.dataset.filtre === tipus));
  });
  if (recompte) {
    recompte.textContent = `Es mostren ${visibles} de ${targetesObjectes.length} objectes.`;
  }
}

if (targetesObjectes.length > 0) {
  botonsFiltre.forEach((boto) => {
    boto.addEventListener("click", () => aplicaFiltre(boto.dataset.filtre));
  });
  aplicaFiltre("tots");
}

/* ---------- 3. Preguntes freqüents ---------- */
document.querySelectorAll(".faq-pregunta").forEach((pregunta) => {
  pregunta.addEventListener("click", () => {
    const resposta = document.getElementById(pregunta.getAttribute("aria-controls"));
    const obrir = pregunta.getAttribute("aria-expanded") !== "true";
    pregunta.setAttribute("aria-expanded", String(obrir));
    resposta.hidden = !obrir;
  });
});
