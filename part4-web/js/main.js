/*
  Part 4 · Cel Fosc BCN — interactivitat
  1. Menú desplegable per a mòbil i capçalera que s'encongeix en fer scroll.
  2. Animacions d'aparició en fer scroll (IntersectionObserver).
  3. Fase de la Lluna d'avui, calculada i dibuixada amb canvas.
  4. Filtre d'objectes celestes per tipus.
  5. Simulador de contaminació lumínica (escala de Bortle).
  6. Preguntes freqüents desplegables.
*/

const redueixMoviment = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Menú i capçalera ---------- */
const botoMenu = document.querySelector(".boto-menu");
const menu = document.getElementById("menu-principal");
const capcalera = document.querySelector(".capcalera");

if (botoMenu && menu) {
  botoMenu.addEventListener("click", () => {
    const obert = menu.classList.toggle("obert");
    botoMenu.setAttribute("aria-expanded", String(obert));
    botoMenu.textContent = obert ? "✕" : "☰";
  });
}

window.addEventListener("scroll", () => {
  capcalera.classList.toggle("compacta", window.scrollY > 40);
}, { passive: true });

/* ---------- 2. Aparició en fer scroll ---------- */
const elementsRevelar = document.querySelectorAll(".revela");
if ("IntersectionObserver" in window && !redueixMoviment) {
  const observador = new IntersectionObserver((entrades) => {
    entrades.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visible");
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.15 });
  elementsRevelar.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 120}ms`;
    observador.observe(el);
  });
} else {
  elementsRevelar.forEach((el) => el.classList.add("visible"));
}

/* ---------- 3. Fase de la Lluna ---------- */
const MES_SINODIC = 29.530588853; // dies entre dues llunes noves
const LLUNA_NOVA_REFERENCIA = Date.UTC(2000, 0, 6, 18, 14); // 6/1/2000 18:14 UTC

// Retorna l'edat de la Lluna en dies (0 = lluna nova, ~14,8 = lluna plena).
function edatLluna(data) {
  const dies = (data.getTime() - LLUNA_NOVA_REFERENCIA) / 86400000;
  return ((dies % MES_SINODIC) + MES_SINODIC) % MES_SINODIC;
}

// Retorna el nom de la fase a partir de l'edat.
function nomFase(edat) {
  const fraccio = edat / MES_SINODIC;
  if (fraccio < 0.03 || fraccio > 0.97) return "Lluna nova";
  if (fraccio < 0.22) return "Lluna creixent";
  if (fraccio < 0.28) return "Quart creixent";
  if (fraccio < 0.47) return "Gibosa creixent";
  if (fraccio < 0.53) return "Lluna plena";
  if (fraccio < 0.72) return "Gibosa minvant";
  if (fraccio < 0.78) return "Quart minvant";
  return "Lluna minvant";
}

// Dibuixa la Lluna il·luminada segons la fase.
function dibuixaLluna(canvas, edat) {
  const ctx = canvas.getContext("2d");
  const mida = canvas.width;
  const r = mida * 0.42;
  const cx = mida / 2;
  const cy = mida / 2;
  const angle = (edat / MES_SINODIC) * Math.PI * 2;
  const creixent = edat < MES_SINODIC / 2;
  const k = Math.cos(angle); // 1 = nova, -1 = plena

  ctx.clearRect(0, 0, mida, mida);

  // Halo suau al voltant.
  const halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.25);
  halo.addColorStop(0, "rgba(255, 244, 214, .25)");
  halo.addColorStop(1, "rgba(255, 244, 214, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, mida, mida);

  // Disc fosc (part no il·luminada).
  ctx.fillStyle = "#1c2140";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Meitat il·luminada (dreta si és creixent, esquerra si és minvant).
  const llum = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  llum.addColorStop(0, "#fffaf0");
  llum.addColorStop(1, "#d8cfb4");
  ctx.fillStyle = llum;
  ctx.beginPath();
  if (creixent) ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
  else ctx.arc(cx, cy, r, Math.PI / 2, -Math.PI / 2);
  ctx.fill();

  // El·lipse del terminador: fosca si és creixent/minvant, clara si és gibosa.
  ctx.fillStyle = k > 0 ? "#1c2140" : llum;
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.abs(k) * r, r, 0, 0, Math.PI * 2);
  ctx.fill();

  // Alguns cràters per donar textura.
  ctx.fillStyle = "rgba(120, 110, 90, .18)";
  [[-0.3, -0.2, 0.16], [0.25, 0.1, 0.12], [-0.05, 0.35, 0.1], [0.3, -0.35, 0.08]].forEach(([dx, dy, rr]) => {
    ctx.beginPath();
    ctx.arc(cx + dx * r, cy + dy * r, rr * r, 0, Math.PI * 2);
    ctx.fill();
  });
}

const canvasLluna = document.getElementById("canvas-lluna");
if (canvasLluna) {
  const avui = new Date();
  const edat = edatLluna(avui);
  const il_luminacio = Math.round(((1 - Math.cos((edat / MES_SINODIC) * Math.PI * 2)) / 2) * 100);
  dibuixaLluna(canvasLluna, edat);
  document.getElementById("fase-nom").textContent = nomFase(edat);
  document.getElementById("fase-detall").textContent =
    `${il_luminacio} % il·luminada · ${edat.toFixed(1)} dies des de la lluna nova`;
  const diesFinsPlena = ((MES_SINODIC / 2 - edat) + MES_SINODIC) % MES_SINODIC;
  document.getElementById("fase-plena").textContent =
    diesFinsPlena < 0.5 ? "Avui és lluna plena!" : `Propera lluna plena d'aquí a ${Math.round(diesFinsPlena)} dies`;
}

/* ---------- 4. Filtre d'objectes celestes ---------- */
const botonsFiltre = document.querySelectorAll("[data-filtre]");
const targetesObjectes = document.querySelectorAll("#objectes [data-tipus]");
const recompte = document.getElementById("recompte");

function aplicaFiltre(tipus) {
  let visibles = 0;
  targetesObjectes.forEach((targeta) => {
    const coincideix = tipus === "tots" || targeta.dataset.tipus === tipus;
    targeta.hidden = !coincideix;
    if (coincideix) {
      visibles++;
      targeta.classList.remove("entra");
      void targeta.offsetWidth; // reinicia l'animació d'entrada
      targeta.classList.add("entra");
    }
  });
  botonsFiltre.forEach((boto) => {
    boto.setAttribute("aria-pressed", String(boto.dataset.filtre === tipus));
  });
  if (recompte) recompte.textContent = `Es mostren ${visibles} de ${targetesObjectes.length} objectes.`;
}

if (targetesObjectes.length > 0) {
  botonsFiltre.forEach((boto) => boto.addEventListener("click", () => aplicaFiltre(boto.dataset.filtre)));
  aplicaFiltre("tots");
}

/* ---------- 5. Simulador de contaminació lumínica ---------- */
const simulador = document.getElementById("simulador");
if (simulador) {
  const ctx = simulador.getContext("2d");
  const control = document.getElementById("bortle");
  const textNivell = document.getElementById("bortle-nivell");
  const textDescripcio = document.getElementById("bortle-descripcio");
  const textEstrelles = document.getElementById("bortle-estrelles");

  // Estimació orientativa d'estrelles visibles a ull nu per a cada classe.
  const NIVELLS = [
    { nom: "Cel excel·lent", text: "Via Làctia amb ombres i detall. Llocs com el Montsec.", estrelles: "milers" },
    { nom: "Cel molt fosc", text: "La Via Làctia sembla marbre. Muntanya lluny de pobles.", estrelles: "milers" },
    { nom: "Cel rural", text: "Via Làctia clara, una mica de llum a l'horitzó.", estrelles: "més de 1.000" },
    { nom: "Transició rural-suburbana", text: "Via Làctia visible però sense detall.", estrelles: "uns centenars" },
    { nom: "Cel suburbà", text: "Via Làctia molt tènue o invisible.", estrelles: "uns centenars" },
    { nom: "Suburbà brillant", text: "El cel és grisós. Només constel·lacions principals.", estrelles: "un centenar" },
    { nom: "Transició suburbana-urbana", text: "Cel gris ataronjat.", estrelles: "unes desenes" },
    { nom: "Cel urbà", text: "Cel taronja. Típic de barris de Barcelona.", estrelles: "unes desenes" },
    { nom: "Centre de ciutat", text: "Només la Lluna, els planetes i poques estrelles.", estrelles: "menys de 20" }
  ];

  // Estrelles fixes amb una "magnitud" (0 = molt brillant, 1 = molt feble).
  const estrellesSim = [];
  for (let i = 0; i < 700; i++) {
    estrellesSim.push({ x: Math.random(), y: Math.random() * 0.82, mag: Math.pow(Math.random(), 0.6), r: Math.random() });
  }
  // Banda de la Via Làctia.
  const viaLactia = [];
  for (let i = 0; i < 1500; i++) {
    const t = Math.random();
    viaLactia.push({ x: t, y: 0.15 + t * 0.5 + (Math.random() + Math.random() - 1) * 0.08, a: Math.random() });
  }

  function mescla(a, b, t) {
    return a.map((v, i) => Math.round(v + (b[i] - v) * t));
  }

  function dibuixaSimulador(nivell) {
    const w = simulador.width;
    const h = simulador.height;
    const t = (nivell - 1) / 8; // 0 = cel fosc, 1 = ciutat

    // Color del cel: de blau nit a taronja grisós.
    const dalt = mescla([4, 6, 20], [45, 38, 52], t);
    const baix = mescla([12, 16, 45], [214, 128, 52], t);
    const fons = ctx.createLinearGradient(0, 0, 0, h);
    fons.addColorStop(0, `rgb(${dalt})`);
    fons.addColorStop(1, `rgb(${baix})`);
    ctx.fillStyle = fons;
    ctx.fillRect(0, 0, w, h);

    // Via Làctia: només es veu fins a la classe 4 aproximadament.
    const opacitatVia = Math.max(0, 1 - t * 2.2);
    if (opacitatVia > 0) {
      for (const p of viaLactia) {
        ctx.globalAlpha = p.a * 0.35 * opacitatVia;
        ctx.fillStyle = "#e6e0ff";
        ctx.fillRect(p.x * w, p.y * h, 1.4, 1.4);
      }
    }

    // Estrelles: com més contaminació, menys estrelles febles es veuen.
    const llindar = 1 - t * 0.97;
    for (const e of estrellesSim) {
      if (e.mag > llindar) continue;
      ctx.globalAlpha = Math.min(1, (llindar - e.mag) * 4 + 0.2);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(e.x * w, e.y * h, 0.6 + (1 - e.mag) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Silueta de ciutat amb finestres il·luminades.
    ctx.fillStyle = "#05060c";
    let x = 0;
    let llavor = 7;
    const aleatori = () => (llavor = (llavor * 16807) % 2147483647) / 2147483647;
    while (x < w) {
      const amp = 25 + aleatori() * 45;
      const alt = h * (0.08 + aleatori() * 0.12) * (0.6 + t * 0.6);
      ctx.fillStyle = "#05060c";
      ctx.fillRect(x, h - alt, amp, alt);
      for (let fy = h - alt + 6; fy < h - 6; fy += 10) {
        for (let fx = x + 4; fx < x + amp - 6; fx += 8) {
          if (aleatori() < 0.15 + t * 0.5) {
            ctx.fillStyle = "#ffcf6b";
            ctx.fillRect(fx, fy, 3, 5);
          }
        }
      }
      x += amp + 2;
    }

    const dades = NIVELLS[nivell - 1];
    textNivell.textContent = `Classe ${nivell} · ${dades.nom}`;
    textDescripcio.textContent = dades.text;
    textEstrelles.textContent = `Estrelles visibles a ull nu (orientatiu): ${dades.estrelles}`;
  }

  control.addEventListener("input", () => dibuixaSimulador(Number(control.value)));
  dibuixaSimulador(Number(control.value));
}

/* ---------- 6. Preguntes freqüents ---------- */
document.querySelectorAll(".faq-pregunta").forEach((pregunta) => {
  pregunta.addEventListener("click", () => {
    const resposta = document.getElementById(pregunta.getAttribute("aria-controls"));
    const obrir = pregunta.getAttribute("aria-expanded") !== "true";
    pregunta.setAttribute("aria-expanded", String(obrir));
    resposta.hidden = !obrir;
  });
});
