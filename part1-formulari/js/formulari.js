/*
  Part 1 · Formulari d'inscripció a les nits d'observació (Cel Fosc BCN)

  Funcionament:
  - Cada camp es valida mentre s'escriu i en sortir-ne (blur).
  - Un camp no s'activa fins que tots els anteriors són correctes:
    així no es pot avançar si hi ha un error.
  - En enviar, es tornen a validar tots els camps i es mostra un resum
    sense les contrasenyes.
  Restricció de l'enunciat: no s'utilitzen expressions regulars.
*/

const formulari = document.getElementById("formulari");
const resum = document.getElementById("resum");

// Ordre dels camps: el formulari s'omple en aquest ordre.
const ordreCamps = ["nom", "edat", "cp", "correu", "contrasenya", "confirmacio", "privacitat"];

// Camps que l'usuari ja ha tocat (només hi mostrem errors a partir d'aleshores).
const campsTocats = new Set();

const SIGNES_ESPECIALS = "!@#$%&?";

/* ---------- Funcions auxiliars (sense expressions regulars) ---------- */

// Retorna true si el caràcter és un dígit del 0 al 9.
function esDigit(caracter) {
  return caracter >= "0" && caracter <= "9";
}

// Retorna true si el caràcter és una lletra (inclou accents, ç, ñ, l·l...).
function esLletra(caracter) {
  return caracter.toLowerCase() !== caracter.toUpperCase();
}

// Posa en majúscula la primera lletra de cada paraula i la resta en minúscula.
// També elimina els espais repetits.
function capitalitzaParaules(text) {
  const paraules = text.trim().split(" ");
  const resultat = [];
  for (const paraula of paraules) {
    if (paraula !== "") {
      resultat.push(paraula.charAt(0).toUpperCase() + paraula.slice(1).toLowerCase());
    }
  }
  return resultat.join(" ");
}

/* ---------- Validacions de cada camp ----------
   Cada funció retorna un text amb l'error, o "" si el valor és correcte. */

function validaNom(valor) {
  const net = valor.trim();
  if (net === "") {
    return "Escriu el teu nom i cognoms.";
  }
  for (const caracter of net) {
    if (!esLletra(caracter) && caracter !== " " && caracter !== "-" && caracter !== "'" && caracter !== "·") {
      return "El nom només pot contenir lletres, espais, guionets i apòstrofs.";
    }
  }
  if (net.split(" ").filter((p) => p !== "").length < 2) {
    return "Escriu com a mínim un nom i un cognom.";
  }
  return "";
}

function validaEdat(valor) {
  return valor === "" ? "Has d'escollir un rang d'edat." : "";
}

function validaCodiPostal(valor) {
  if (valor.length !== 5) {
    return "El codi postal ha de tenir exactament 5 dígits.";
  }
  for (const caracter of valor) {
    if (!esDigit(caracter)) {
      return "El codi postal només pot contenir números.";
    }
  }
  return "";
}

function validaCorreu(valor) {
  const net = valor.trim();
  let arroves = 0;
  for (const caracter of net) {
    if (caracter === "@") arroves++;
    if (caracter === " ") return "El correu no pot contenir espais.";
  }
  if (arroves !== 1) {
    return "El correu ha de contenir una sola @.";
  }
  const posicioArrova = net.indexOf("@");
  if (posicioArrova === 0) {
    return "Falta el nom d'usuari abans de la @.";
  }
  const domini = net.slice(posicioArrova + 1);
  const posicioPunt = domini.indexOf(".");
  if (posicioPunt === -1) {
    return "Després de la @ hi ha d'haver almenys un punt (p. ex. exemple.cat).";
  }
  if (posicioPunt === 0 || domini.endsWith(".")) {
    return "El domini del correu no és vàlid.";
  }
  return "";
}

function validaContrasenya(valor) {
  let majuscules = 0;
  let minuscules = 0;
  let digits = 0;
  let signes = 0;
  for (const caracter of valor) {
    if (esDigit(caracter)) digits++;
    else if (SIGNES_ESPECIALS.includes(caracter)) signes++;
    else if (esLletra(caracter) && caracter === caracter.toUpperCase()) majuscules++;
    else if (esLletra(caracter) && caracter === caracter.toLowerCase()) minuscules++;
  }
  const falten = [];
  if (valor.length < 8) falten.push("8 caràcters");
  if (majuscules < 1) falten.push("una majúscula");
  if (minuscules < 1) falten.push("una minúscula");
  if (digits < 2) falten.push("dos dígits");
  if (signes < 1) falten.push("un signe (! @ # $ % & ?)");
  return falten.length > 0 ? "Falta: " + falten.join(", ") + "." : "";
}

function validaConfirmacio(valor) {
  if (valor === "") return "Torna a escriure la contrasenya.";
  return valor === document.getElementById("contrasenya").value ? "" : "Les contrasenyes no coincideixen.";
}

function validaPrivacitat(marcat) {
  return marcat ? "" : "Has d'acceptar la política de privacitat per enviar.";
}

// Relaciona cada camp amb la seva funció de validació.
function errorDelCamp(id) {
  const element = document.getElementById(id);
  switch (id) {
    case "nom": return validaNom(element.value);
    case "edat": return validaEdat(element.value);
    case "cp": return validaCodiPostal(element.value);
    case "correu": return validaCorreu(element.value);
    case "contrasenya": return validaContrasenya(element.value);
    case "confirmacio": return validaConfirmacio(element.value);
    case "privacitat": return validaPrivacitat(element.checked);
    default: return "";
  }
}

/* ---------- Manipulació del DOM ---------- */

// Mostra o amaga el missatge d'error d'un camp i en canvia l'estil.
function pintaEstat(id, error) {
  const element = document.getElementById(id);
  const missatge = document.getElementById("error-" + id);
  const contenidor = element.closest(".camp");
  contenidor.classList.toggle("invalid", error !== "");
  contenidor.classList.toggle("valid", error === "");
  element.setAttribute("aria-invalid", error !== "" ? "true" : "false");
  missatge.textContent = error;
}

// Desactiva tots els camps que hi ha després del primer camp incorrecte.
// D'aquesta manera l'usuari no pot avançar fins que el corregeix.
function actualitzaBloqueig() {
  let hiHaError = false;
  for (const id of ordreCamps) {
    const element = document.getElementById(id);
    element.disabled = hiHaError;
    element.closest(".camp").classList.toggle("bloquejat", hiHaError);
    if (errorDelCamp(id) !== "") {
      hiHaError = true;
    }
  }
  document.getElementById("enviar").disabled = hiHaError;
}

// Valida un camp, mostra el resultat (si ja s'ha tocat) i recalcula el bloqueig.
function revisaCamp(id) {
  if (campsTocats.has(id)) {
    pintaEstat(id, errorDelCamp(id));
  }
  // Si canvia la contrasenya, cal revisar també la confirmació.
  if (id === "contrasenya" && campsTocats.has("confirmacio")) {
    pintaEstat("confirmacio", errorDelCamp("confirmacio"));
  }
  actualitzaBloqueig();
}

/* ---------- Esdeveniments ---------- */

ordreCamps.forEach((id) => {
  const element = document.getElementById(id);

  // Mentre s'escriu o es canvia el valor.
  element.addEventListener("input", () => revisaCamp(id));
  element.addEventListener("change", () => {
    campsTocats.add(id);
    revisaCamp(id);
  });

  // En sortir del camp: es marca com a tocat i es mostra l'error si n'hi ha.
  element.addEventListener("blur", () => {
    if (id === "nom") {
      element.value = capitalitzaParaules(element.value);
    }
    campsTocats.add(id);
    revisaCamp(id);
  });
});

// Botons per mostrar / ocultar les contrasenyes.
document.querySelectorAll(".mostra").forEach((boto) => {
  boto.addEventListener("click", () => {
    const camp = document.getElementById(boto.dataset.objectiu);
    const ocult = camp.type === "password";
    camp.type = ocult ? "text" : "password";
    boto.textContent = ocult ? "Amaga" : "Mostra";
    boto.setAttribute("aria-pressed", ocult ? "true" : "false");
  });
});

// Enviar: es comproven tots els camps i, si tot és correcte, es mostra el resum.
formulari.addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("nom").value = capitalitzaParaules(document.getElementById("nom").value);

  let primerError = null;
  ordreCamps.forEach((id) => {
    campsTocats.add(id);
    const error = errorDelCamp(id);
    pintaEstat(id, error);
    if (error !== "" && primerError === null) primerError = id;
  });
  actualitzaBloqueig();

  if (primerError !== null) {
    document.getElementById(primerError).focus();
    resum.hidden = true;
    return;
  }
  mostraResum();
});

// Crea el resum de les dades amb el DOM (sense mostrar cap contrasenya).
function mostraResum() {
  const edat = document.getElementById("edat");
  const dades = [
    ["Nom i cognoms", document.getElementById("nom").value],
    ["Rang d'edat", edat.options[edat.selectedIndex].text],
    ["Codi postal", document.getElementById("cp").value],
    ["Correu electrònic", document.getElementById("correu").value.trim()],
    ["Contrasenya", "•••••••• (no es mostra)"],
    ["Privacitat", "Acceptada"]
  ];

  resum.replaceChildren();
  const titol = document.createElement("h2");
  titol.textContent = "Inscripció enviada correctament ✓";
  const llista = document.createElement("dl");
  dades.forEach(([etiqueta, valor]) => {
    const dt = document.createElement("dt");
    dt.textContent = etiqueta;
    const dd = document.createElement("dd");
    dd.textContent = valor;
    llista.append(dt, dd);
  });
  resum.append(titol, llista);
  resum.hidden = false;
}

// Esborrar: es restableixen camps, missatges, estils i el resum.
formulari.addEventListener("reset", () => {
  // El reset del navegador s'aplica després d'aquest esdeveniment.
  setTimeout(() => {
    campsTocats.clear();
    ordreCamps.forEach((id) => {
      const element = document.getElementById(id);
      element.closest(".camp").classList.remove("valid", "invalid");
      element.removeAttribute("aria-invalid");
      document.getElementById("error-" + id).textContent = "";
    });
    document.querySelectorAll(".mostra").forEach((boto) => {
      document.getElementById(boto.dataset.objectiu).type = "password";
      boto.textContent = "Mostra";
    });
    resum.hidden = true;
    resum.replaceChildren();
    actualitzaBloqueig();
    document.getElementById("nom").focus();
  }, 0);
});

// Estat inicial: només el primer camp està actiu.
actualitzaBloqueig();
