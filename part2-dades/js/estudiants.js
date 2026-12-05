/*
  Part 2 · Anàlisi d'accidents de trànsit a Barcelona (CSV oficial 2025)

  Treballa amb la variable global obj (creada per js/script.js), que conté un
  array d'objectes amb els accidents carregats:
  { diaSet, mes, nomMes, diaMes, hora, descAcc, districte, nDist, barri }

  Estat al lliurament 2: exercicis 2.1, 2.2, 2.3 i 2.4 fets (versió inicial).
*/

// Ordre natural dels dies de la setmana tal com apareixen al CSV.
const DIES_SETMANA = ["Dilluns", "Dimarts", "Dimecres", "Dijous", "Divendres", "Dissabte", "Diumenge"];

/* ---------- Funcions auxiliars ---------- */

// Retorna el contenidor de resultats buit, a punt per afegir-hi contingut.
function preparaResultats() {
  const resultats = document.getElementById("resultats");
  resultats.replaceChildren();
  return resultats;
}

// Comprova que hi ha dades carregades. Si no n'hi ha, mostra un avís i retorna false.
function hiHaDades() {
  if (Array.isArray(obj) && obj.length > 0) {
    return true;
  }
  const resultats = preparaResultats();
  const avis = document.createElement("p");
  avis.className = "estat-buit";
  avis.textContent = "Primer has de carregar el fitxer CSV de 2025.";
  resultats.appendChild(avis);
  return false;
}

// Crea un títol h3 per a la zona de resultats.
function creaTitol(text) {
  const titol = document.createElement("h3");
  titol.className = "res-titol";
  titol.textContent = text;
  return titol;
}

// Formata un número amb el separador de milers català (8.072).
function formataNumero(n) {
  return n.toLocaleString("ca-ES");
}

/* ---------- Exercici 2.1 ---------- */

// Mostra el nombre total de registres d'accident de l'any carregat.
function exercici01() {
  if (!hiHaDades()) return;

  const total = obj.length;
  const any = document.getElementById("any").textContent;

  const resultats = preparaResultats();
  const xifra = document.createElement("p");
  xifra.className = "res-xifra";
  xifra.textContent = formataNumero(total);

  const explicacio = document.createElement("p");
  explicacio.className = "res-text";
  explicacio.textContent =
    `registres d'accident amb causa atribuïda al conductor a Barcelona l'any ${any}.`;

  resultats.append(creaTitol("Exercici 2.1 · Nombre total d'accidents"), xifra, explicacio);
}

/* ---------- Exercici 2.2 ---------- */

// Compta els accidents de cada dia de la setmana i mostra el dia amb més accidents.
function exercici02() {
  if (!hiHaDades()) return;

  // 1. Comptador per dia: { Dilluns: 0, Dimarts: 0, ... }
  const comptador = {};
  for (const accident of obj) {
    const dia = accident.diaSet;
    comptador[dia] = (comptador[dia] || 0) + 1;
  }

  // 2. Cerca del màxim (si hi ha empat, es mostren tots els dies empatats).
  let maxim = 0;
  for (const dia in comptador) {
    if (comptador[dia] > maxim) maxim = comptador[dia];
  }
  const diesMaxims = Object.keys(comptador).filter((dia) => comptador[dia] === maxim);

  // 3. Presentació: resposta destacada + taula amb tots els dies.
  const resultats = preparaResultats();
  const resposta = document.createElement("p");
  resposta.className = "res-text";
  resposta.innerHTML = `El dia amb més accidents és <strong class="res-destacat">${diesMaxims.join(" i ")}</strong>, amb ${formataNumero(maxim)} registres.`;

  const taula = document.createElement("table");
  taula.className = "res-taula";
  taula.innerHTML = "<thead><tr><th>Dia</th><th>Accidents</th><th>% del total</th></tr></thead>";
  const cos = document.createElement("tbody");

  // Dies ordenats de dilluns a diumenge; si n'hi hagués algun altre, s'afegeix al final.
  const ordre = DIES_SETMANA.concat(Object.keys(comptador).filter((d) => !DIES_SETMANA.includes(d)));
  ordre.forEach((dia) => {
    if (comptador[dia] === undefined) return;
    const fila = document.createElement("tr");
    if (comptador[dia] === maxim) fila.className = "res-max";
    const percentatge = ((comptador[dia] / obj.length) * 100).toFixed(1);
    fila.innerHTML = `<td>${dia}</td><td>${formataNumero(comptador[dia])}</td><td>${percentatge} %</td>`;
    cos.appendChild(fila);
  });
  taula.appendChild(cos);

  resultats.append(creaTitol("Exercici 2.2 · Dia de la setmana amb més accidents"), resposta, taula);
}

/* ---------- Exercici 2.3 ---------- */

// Retorna el nom que es mostra per a un districte (el codi -1 és desconegut).
function nomDistricte(nDist, nom) {
  if (nDist === -1) return "Districte desconegut / no identificat";
  return nom || `Districte ${nDist}`;
}

// Compta els accidents per codi de districte.
// Retorna un Map { codi -> { nom, total } } ordenat pel codi.
function comptaPerDistricte() {
  const comptador = new Map();
  for (const accident of obj) {
    if (!comptador.has(accident.nDist)) {
      comptador.set(accident.nDist, { nom: nomDistricte(accident.nDist, accident.districte), total: 0 });
    }
    comptador.get(accident.nDist).total++;
  }
  return new Map([...comptador.entries()].sort((a, b) => a[0] - b[0]));
}

// Mostra una llista HTML generada dinàmicament amb els accidents de cada districte.
function exercici03() {
  if (!hiHaDades()) return;

  const districtes = comptaPerDistricte();
  const maxim = Math.max(...[...districtes.values()].map((d) => d.total));

  const resultats = preparaResultats();
  const llista = document.createElement("ul");
  llista.className = "res-llista";

  districtes.forEach((dades, codi) => {
    const item = document.createElement("li");
    if (codi === -1) item.classList.add("res-desconegut");

    const nom = document.createElement("span");
    nom.className = "res-nom";
    nom.textContent = codi === -1 ? dades.nom : `${codi}. ${dades.nom}`;

    const barra = document.createElement("span");
    barra.className = "res-barra";
    barra.style.width = `${(dades.total / maxim) * 100}%`;

    const total = document.createElement("strong");
    total.textContent = formataNumero(dades.total);

    item.append(nom, barra, total);
    llista.appendChild(item);
  });

  // Si al CSV no hi ha cap registre amb codi -1, ho indiquem igualment.
  const nota = document.createElement("p");
  nota.className = "res-text";
  nota.textContent = districtes.has(-1)
    ? "Inclou els registres sense districte identificat (codi -1)."
    : "Al fitxer carregat no hi ha cap registre sense districte identificat (codi -1).";

  resultats.append(creaTitol("Exercici 2.3 · Accidents per districte"), llista, nota);
}

/* ---------- Exercici 2.4 ---------- */

// Mostra el selector de districtes i, en canviar-lo, el total del districte triat.
function exercici04() {
  creaFormulari();
  const selector = document.getElementById("districtes");
  if (!selector) return; // no hi ha dades carregades

  const sortida = document.createElement("p");
  sortida.className = "res-text";
  sortida.id = "total-districte";
  sortida.setAttribute("aria-live", "polite");
  document.getElementById("resultats").appendChild(sortida);

  // El valor de cada opció és el nom del districte (vegeu creaFormulari()).
  function mostraTotal() {
    const nomTriat = selector.value;
    const total = obj.filter((accident) => accident.districte === nomTriat).length;
    sortida.innerHTML = `<strong class="res-destacat">${selector.options[selector.selectedIndex].text}</strong>: ${formataNumero(total)} accidents.`;
  }

  selector.addEventListener("change", mostraTotal);
  mostraTotal(); // resultat de l'opció seleccionada inicialment
}

/* ---------- Connexió del menú amb les funcions ---------- */

document.getElementById("exer01").addEventListener("click", exercici01);
document.getElementById("exer02").addEventListener("click", exercici02);
document.getElementById("exer03").addEventListener("click", exercici03);
document.getElementById("exer04").addEventListener("click", exercici04);
