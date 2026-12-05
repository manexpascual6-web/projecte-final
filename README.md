# Cel Fosc BCN · Projecte final PAI 2026–2027

Projecte final de **Programació d'Aplicacions a Internet (PAI)** · Grau de Gestió de Ciutats Intel·ligents i Sostenibles · UAB.

**Temàtica:** astronomia urbana i contaminació lumínica. Les dues webs (WordPress.com i HTML/CSS/JS) expliquen què es pot observar al cel de Barcelona, per què cada cop veiem menys estrelles i com un enllumenat urbà més eficient pot estalviar energia i recuperar el cel nocturn.

**Integrants:**

| Nom i cognoms | NIU |
|---|---|
| Manex Pascual Vélez | _(NIU)_ |
| Arnau Sánchez García | _(NIU)_ |

## Enllaços

- Repositori GitHub: https://github.com/manexpascual6-web/projecte-final
- Web WordPress.com (Part 3): https://celfoscbcn.wordpress.com/

## Estructura del repositori

```text
├── README.md
├── part1-formulari/     Part 1 · Formulari i validacions
│   ├── index.html
│   ├── css/formulari.css
│   └── js/formulari.js
├── part2-dades/         Part 2 · Anàlisi de dades obertes (accidents BCN 2025)
│   ├── index.html       (fitxer del professorat, no modificat)
│   ├── css/style.css    (fitxer del professorat)
│   ├── css/estudiants.css
│   ├── js/script.js     (fitxer del professorat, no modificat)
│   ├── js/estudiants.js
│   └── dades/README.md
└── part4-web/           Part 4 · Web feta des de zero
    ├── index.html, observar.html, contaminacio.html, contacte.html
    ├── css/estils.css
    ├── js/main.js
    └── img/
```

## Com executar-ho

No cal servidor ni instal·lar res: obre l'`index.html` de cada carpeta amb el navegador. També es pot fer servir **Live Server** de VS Code.

Per a la Part 2, descarrega el CSV de 2025 del conjunt [Accidents gestionats per la Guàrdia Urbana. Causes de conductor](https://opendata-ajuntament.barcelona.cat/data/ca/dataset/accidents_causa_conductor_gu_bcn) (`2025_accidents_causa_conductor_gu_bcn.csv`) i selecciona'l amb el botó de càrrega. El CSV no es puja al repositori (està a `.gitignore`).

## Estat al lliurament 2 (4/12/2026)

### Part 1 · Formulari i validacions

Funciona:
- Estructura completa del formulari: nom i cognoms, rang d'edat, codi postal, correu, contrasenya, confirmació, privacitat, Esborrar i Enviar.
- Validació progressiva: es valida mentre s'escriu i en sortir del camp. Els camps següents queden desactivats fins que l'anterior és correcte.
- Nom: posa en majúscula la primera lletra de cada paraula.
- Rang d'edat: cal triar una opció diferent de «Selecciona una opció».
- Codi postal: exactament 5 dígits.
- Correu: una sola @ i almenys un punt després de l'arrova.
- Contrasenya: 8 caràcters, una majúscula, una minúscula, dos dígits i un signe (! @ # $ % & ?). Botó per mostrar o ocultar el text.
- Confirmació: ha de coincidir, amb botó per mostrar o ocultar el text.
- Privacitat: obligatòria per poder enviar.
- Esborrar: restableix camps, missatges i estils.
- Enviar: torna a validar-ho tot i mostra un resum sense la contrasenya.
- No s'han fet servir expressions regulars. HTML, CSS i JS van en fitxers separats.

Pendent:
- Revisar l'accessibilitat i els textos dels missatges.
- Integrar-lo a la web de la Part 4 (ara s'hi enllaça des de la pàgina Contacte).

### Part 2 · Anàlisi de dades

Funciona amb el CSV oficial de 2025:
- **2.1** Total de registres. Amb el CSV de 2025 dona **8.072** registres.
- **2.2** Dia de la setmana amb més accidents, amb una taula de tots els dies. Amb el CSV de 2025 surt **Dimecres (1.377)**.
- **2.3** (avançat) Llista dinàmica d'accidents per districte. Inclou el codi -1 si n'hi ha (al CSV de 2025 no n'hi ha cap).
- **2.4** (avançat) Selector de `creaFormulari()` amb un `eventListener` que mostra el total del districte triat.
- **2.5** Estils propis a `css/estudiants.css`.

Pendent:
- Repassar la presentació dels resultats i provar casos límit (CSV amb capçaleres incorrectes, fitxer buit).

**Origen del codi de partida:** els fitxers `index.html`, `js/script.js`, `css/style.css` i `dades/README.md` són del repositori del professorat [MarcEsteve/projecte-final-pai](https://github.com/MarcEsteve/projecte-final-pai). Només s'han modificat `js/estudiants.js` i `css/estudiants.css`.

### Part 3 · WordPress.com

URL: https://celfoscbcn.wordpress.com/ (pla gratuït, tema gratuït **Assembler**, lloc publicat).

Funciona:
- Títol i descripció del lloc, logotip i icona propis. Capçalera i peu personalitzats.
- Pàgines: Inici (portada estàtica), Què observar, Contaminació lumínica, Notícies (pàgina d'entrades) i Contacte (amb formulari de Jetpack).
- Dues categories pròpies: **Observació** i **Contaminació lumínica**.
- Tres entrades amb text i imatge, assignades a les categories.
- Menú de navegació amb les pàgines i un submenú de categories.

Pendent:
- Ampliar els continguts de les entrades.
- Revisar la llengua de la interfície del tema: alguns textos surten en anglès.
- Els colors personalitzats del tema requereixen un pla de pagament, i l'enunciat no ho permet. S'ha mantingut l'estil per defecte i s'ha personalitzat el contingut.

### Part 4 · Web des de zero

Funciona:
- Quatre pàgines amb menú comú: Inici, Què observar, Contaminació lumínica i Contacte.
- Fitxers organitzats en `css/`, `js/` i `img/`.
- Disseny responsive, amb menú desplegable al mòbil.
- Fons animat (`js/cel.js`): cel estrellat en un `<canvas>` amb tres capes de paral·laxi que segueixen el ratolí i el scroll, estrelles que parpellegen, estrelles fugaces i nebuloses animades amb CSS.
- **Fase de la Lluna d'avui**, calculada amb JavaScript a partir del cicle lunar de 29,53 dies i dibuixada en un canvas.
- **Simulador de contaminació lumínica**: un control lliscant (escala de Bortle 1–9) redibuixa el cel de la ciutat i mostra com desapareixen les estrelles i la Via Làctia.
- Filtre d'objectes celestes amb animació d'entrada, preguntes freqüents desplegables, animacions en fer scroll (IntersectionObserver) i capçalera que s'encongeix.
- Accessibilitat: si el sistema té activat «reduir moviment» (`prefers-reduced-motion`), les animacions es desactiven.

Pendent:
- Ampliar els continguts i fer-los coherents amb les entrades de WordPress.
- Revisar el contrast i la navegació amb teclat.

## Fonts i eines

- Material inicial de la Part 2: repositori del professorat (vegeu més amunt).
- Dades: Open Data BCN, Guàrdia Urbana de Barcelona (2025).
- Il·lustracions SVG pròpies.
- Eina d'IA generativa: Claude (Anthropic), com a suport per escriure i revisar codi. Tot el codi s'ha revisat i provat.
