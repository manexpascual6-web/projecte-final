/*
  Part 4 · Cel Fosc BCN — fons animat
  Dibuixa en un <canvas> fix un cel estrellat amb tres capes de paral·laxi,
  estrelles que parpellegen i estrelles fugaces ocasionals.
  Si l'usuari té activada l'opció «reduir moviment», es dibuixa un cel estàtic.
*/

(function () {
  const canvas = document.getElementById("cel");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const redueixMoviment = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let amplada = 0;
  let alcada = 0;
  let estrelles = [];
  let fugaces = [];
  let ratoliX = 0;
  let ratoliY = 0;
  let desplacament = 0; // posició del scroll, per a la paral·laxi

  const COLORS = ["#ffffff", "#cfd8ff", "#ffe9c7", "#bfe3ff"];

  // Crea les estrelles repartides en tres capes (1 = lluny, 3 = a prop).
  function creaEstrelles() {
    const quantitat = Math.round((amplada * alcada) / 2600);
    estrelles = [];
    for (let i = 0; i < quantitat; i++) {
      const capa = Math.random() < 0.65 ? 1 : Math.random() < 0.75 ? 2 : 3;
      estrelles.push({
        x: Math.random() * amplada,
        y: Math.random() * alcada,
        capa,
        radi: capa * 0.45 + Math.random() * 0.5,
        fase: Math.random() * Math.PI * 2,
        velocitat: 0.5 + Math.random() * 1.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }
  }

  // Ajusta el canvas a la mida de la finestra (i a la densitat de píxels).
  function redimensiona() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    amplada = window.innerWidth;
    alcada = window.innerHeight;
    canvas.width = amplada * dpr;
    canvas.height = alcada * dpr;
    canvas.style.width = amplada + "px";
    canvas.style.height = alcada + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    creaEstrelles();
    if (redueixMoviment) dibuixa(0);
  }

  // Afegeix una estrella fugaç des de la part superior.
  function llancaFugac() {
    fugaces.push({
      x: Math.random() * amplada * 0.8 + amplada * 0.1,
      y: Math.random() * alcada * 0.3,
      vx: -(6 + Math.random() * 6),
      vy: 3 + Math.random() * 3,
      vida: 1
    });
  }

  function dibuixa(temps) {
    ctx.clearRect(0, 0, amplada, alcada);

    for (const e of estrelles) {
      // Paral·laxi: les capes properes es mouen més amb el ratolí i el scroll.
      const dx = ratoliX * e.capa * 6;
      const dy = ratoliY * e.capa * 6 - desplacament * e.capa * 0.08;
      let x = (e.x + dx) % amplada;
      let y = (e.y + dy) % alcada;
      if (x < 0) x += amplada;
      if (y < 0) y += alcada;

      const brillantor = redueixMoviment ? 0.8 : 0.55 + 0.45 * Math.sin(temps / 1000 * e.velocitat + e.fase);
      ctx.globalAlpha = brillantor;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(x, y, e.radi, 0, Math.PI * 2);
      ctx.fill();

      // Les estrelles més brillants tenen una petita aurèola.
      if (e.capa === 3 && brillantor > 0.9) {
        ctx.globalAlpha = 0.15;
        ctx.beginPath();
        ctx.arc(x, y, e.radi * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Estrelles fugaces amb cua en degradat.
    for (const f of fugaces) {
      const cua = ctx.createLinearGradient(f.x, f.y, f.x - f.vx * 12, f.y - f.vy * 12);
      cua.addColorStop(0, `rgba(255,255,255,${f.vida})`);
      cua.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = 1;
      ctx.strokeStyle = cua;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(f.x - f.vx * 12, f.y - f.vy * 12);
      ctx.stroke();
      f.x += f.vx;
      f.y += f.vy;
      f.vida -= 0.012;
    }
    fugaces = fugaces.filter((f) => f.vida > 0);
    ctx.globalAlpha = 1;
  }

  function bucle(temps) {
    if (Math.random() < 0.004) llancaFugac();
    dibuixa(temps);
    requestAnimationFrame(bucle);
  }

  window.addEventListener("resize", redimensiona);
  window.addEventListener("mousemove", (event) => {
    ratoliX = event.clientX / amplada - 0.5;
    ratoliY = event.clientY / alcada - 0.5;
  });
  window.addEventListener("scroll", () => {
    desplacament = window.scrollY;
  }, { passive: true });

  redimensiona();
  if (!redueixMoviment) requestAnimationFrame(bucle);
})();
