(() => {
  "use strict";
  const D = window.CAMP48;
  const sceneEl = document.getElementById("scene");
  const stageEl = document.getElementById("stage");
  const bubbleEl = document.getElementById("bubble");
  const hud = document.getElementById("hud");
  const panel = document.getElementById("panel");
  const toast = document.getElementById("toast");
  const SAVE = "camp48.save.v3";
  const MEDAL_ORDER = { bronze: 1, silver: 2, gold: 3 };

  /* ---------------- state ---------------- */
  function fresh() {
    return {
      phase: "title", a: 0, b: 0, q: 0, line: 0, pick: -1, ok: false,
      combo: 0, actFirst: 0, actTotal: 0,
      totalFirst: 0, totalDone: 0,
      medals: {}, muted: false, started: false
    };
  }
  let S = fresh();
  let saved = readSave();
  let themeKey = null;

  function readSave() {
    try {
      const v = JSON.parse(localStorage.getItem(SAVE));
      return v && typeof v.a === "number" ? v : null;
    } catch { return null; }
  }
  function persist() {
    if (!S.started) return;
    const act = D.acts[S.a], beat = act.beats[S.b];
    let pos;
    if (S.phase === "script") pos = { a: S.a, b: S.b, q: 0, line: S.line, phase: "script" };
    else if (S.phase === "q") pos = { a: S.a, b: S.b, q: S.q, line: 0, phase: "q" };
    else if (S.phase === "answer") {
      pos = S.q + 1 < beat.checks.length
        ? { a: S.a, b: S.b, q: S.q + 1, line: 0, phase: "q" }
        : { a: S.a, b: S.b, q: 0, line: 0, phase: "beatDone" };
    } else pos = { a: S.a, b: S.b, q: 0, line: 0, phase: S.phase };
    try {
      localStorage.setItem(SAVE, JSON.stringify({
        ...pos,
        medals: S.medals, totalFirst: S.totalFirst, totalDone: S.totalDone,
        actFirst: S.actFirst, actTotal: S.actTotal, started: true
      }));
    } catch { /* 隐私模式 / file:// 写不了也不影响游玩 */ }
  }

  /* ---------------- audio ---------------- */
  let actx = null;
  function sfx(kind) {
    if (S.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime;
      const seq = kind === "ok" ? [523.25, 659.25]
        : kind === "bad" ? [233.08, 174.61]
        : kind === "medal" ? [523.25, 659.25, 783.99, 1046.5]
        : [392];
      seq.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        const t = t0 + i * (kind === "medal" ? 0.12 : 0.1);
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(kind === "bad" ? 0.16 : 0.24, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + 0.3);
      });
    } catch { /* 静音失败无所谓 */ }
  }

  /* ---------------- 场景 ---------------- */
  const THEMES = {
    dawn: {
      sky: [["0%", "#5f97cf"], ["52%", "#f4c39c"], ["100%", "#ffe9c0"]],
      orb: "#fff4cf", orbXY: [780, 150], orbR: 54, glow: "#ffcf8a",
      hills: ["#8ec96e", "#6aad55", "#4c8a44"], ground: "#559646",
      sea: null, trees: false, treeColor: "#3f7a3e",
      stars: false, rain: false, rainbow: false,
      clouds: true, birds: true, far: "#bfcbd9", tentColor: "#f0c078"
    },
    day: {
      sky: [["0%", "#2a90d4"], ["55%", "#79c4ea"], ["100%", "#e6f7ff"]],
      orb: "#fffbd6", orbXY: [830, 96], orbR: 46, glow: "#fff3b0",
      hills: ["#84cb6d", "#61b157", "#4a9147"], ground: "#3f8a40",
      sea: "#2fa8c9", trees: false, treeColor: "#2f7a3e",
      stars: false, rain: false, rainbow: false,
      clouds: true, birds: true, far: "#a9cfe2", tentColor: "#f0c078"
    },
    dusk: {
      sky: [["0%", "#2b2a5c"], ["42%", "#b8625c"], ["74%", "#ff9b69"], ["100%", "#ffd3a6"]],
      orb: "#ffb877", orbXY: [770, 268], orbR: 62, glow: "#ff8a4a",
      hills: ["#6a583c", "#4e402f", "#332a1f"], ground: "#3b3123",
      sea: null, trees: true, treeColor: "#2a2318",
      stars: false, rain: false, rainbow: false,
      clouds: false, birds: false, far: "#9c7466", tentColor: "#d9a466"
    },
    night: {
      sky: [["0%", "#060b1b"], ["55%", "#172441"], ["100%", "#323f6b"]],
      orb: "#e8efff", orbXY: [800, 118], orbR: 40, glow: "#9fb6ff",
      hills: ["#17253c", "#101a2c", "#0a1120"], ground: "#0c1523",
      sea: null, trees: true, treeColor: "#101a28",
      stars: true, rain: true, rainbow: false,
      clouds: false, birds: false, far: "#223258", tentColor: "#b98a54"
    },
    after: {
      sky: [["0%", "#7ec1da"], ["50%", "#c8ebe4"], ["100%", "#f3fbf6"]],
      orb: "#fff6d8", orbXY: [760, 136], orbR: 50, glow: "#ffeab0",
      hills: ["#84cb6d", "#61b157", "#4a9147"], ground: "#4b8f47",
      sea: null, trees: false, treeColor: "#3f7a3e",
      stars: false, rain: false, rainbow: true,
      clouds: true, birds: true, far: "#a8d6da", tentColor: "#f0c078"
    }
  };

  function setScene(key) {
    if (themeKey === key) return;
    themeKey = key;
    sceneEl.dataset.theme = key;
    sceneEl.innerHTML = sceneSVG(key);
  }

  /* 环境插画：五个场景各画一张，比纯色渐变更像“地方” */
  const ENV = {
    dawn: (T) => `
      <g class="env">
        <g class="school">
          <rect x="-30" y="288" width="330" height="198" rx="10" fill="#e7dbca"/>
          <rect x="-30" y="272" width="330" height="20" rx="8" fill="#c8b79a"/>
          <rect x="24" y="318" width="46" height="36" rx="5" fill="#a9c4d6"/>
          <rect x="88" y="318" width="46" height="36" rx="5" fill="#a9c4d6"/>
          <rect x="152" y="318" width="46" height="36" rx="5" fill="#a9c4d6"/>
          <rect x="216" y="318" width="46" height="36" rx="5" fill="#a9c4d6"/>
          <rect x="88" y="404" width="48" height="82" rx="5" fill="#8a6a4a"/>
          <path d="M-30 288 H300" stroke="#b8a88a" stroke-width="4"/>
          <rect x="246" y="240" width="4" height="96" fill="#a89a80"/>
          <path d="M250 246 q26 13 0 30Z" fill="#e8734a" opacity=".85"/>
        </g>
        <g class="fence" stroke="#b49a72" stroke-width="3" opacity=".9">
          <path d="M300 486 H1000"/>
          ${Array.from({ length: 12 }, (_, i) => `<path d="M${310 + i * 60} 466 V496"/>`).join("")}
        </g>
        <path d="M0 556 Q 320 526 700 544 L1000 552 L1000 620 L0 620Z" fill="#cdbb9c" opacity=".5"/>
        <path d="M0 588 Q 320 558 700 574 L1000 580" stroke="#fff8ea" stroke-width="3" stroke-dasharray="16 20" opacity=".55"/>
        <g class="gate">
          <rect x="338" y="430" width="16" height="78" rx="3" fill="#7d8f7c"/>
          <rect x="470" y="430" width="16" height="78" rx="3" fill="#7d8f7c"/>
          <rect x="324" y="408" width="176" height="30" rx="9" fill="#7d8f7c"/>
          <rect x="338" y="416" width="148" height="14" rx="4" fill="#f4ecd8"/>
        </g>
        <g class="round-trees">
          <rect x="586" y="470" width="10" height="62" fill="#7a5434"/>
          <circle cx="591" cy="438" r="38" fill="#5fa64e"/>
          <rect x="656" y="482" width="9" height="50" fill="#7a5434"/>
          <circle cx="660" cy="452" r="30" fill="#6cb757"/>
        </g>
      </g>`,

    day: (T) => `
      <g class="env">
        <rect x="0" y="402" width="1000" height="218" fill="${T.sea}"/>
        <rect x="0" y="402" width="1000" height="20" fill="#6fd0e6" opacity=".55"/>
        <g stroke="#ffffff" opacity=".26">
          <path d="M0 432 q50 -6 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0"/>
          <path d="M0 456 q50 7 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0"/>
          <path d="M0 486 q60 -6 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0"/>
        </g>
        <g class="boats">
          <g transform="translate(180 416)">
            <path d="M0 26 L50 26 L38 40 L8 40 Z" fill="#f4efe2"/>
            <path d="M24 26 L24 2 L44 20 Z" fill="#ffffff"/>
          </g>
          <g transform="translate(318 434)">
            <path d="M0 18 L36 18 L28 28 L6 28Z" fill="#e9e2d2"/>
            <path d="M16 18 L16 0 L32 14Z" fill="#ffffff"/>
          </g>
        </g>
        <g transform="translate(700 204)"><g class="kite">
          <path d="M0 0 L24 20 L0 44 L-24 20 Z" fill="#ff8a5c"/>
          <path d="M0 0 V44" stroke="#e06b3c" stroke-width="1.5"/>
          <path d="M0 44 Q 12 64 -4 84" stroke="#d9c7a8" stroke-width="1.4" fill="none"/>
        </g></g>
        <path d="M724 208 Q 772 320 806 470" stroke="#efe6d2" stroke-width="1.2" fill="none" opacity=".7"/>
        <g class="rocks">
          <path d="M842 492 q20 -24 42 0 q12 14 -6 15 H848 q-16 -2 -6 -15Z" fill="#b9a58a"/>
        </g>
        <path d="M0 470 Q 250 458 520 468 T 1000 462 L1000 620 L0 620Z" fill="#e8dcc2"/>
      </g>`,

    dusk: (T) => {
      const trees = [40, 120, 196, 292, 380, 470, 566, 660, 748, 842, 930].map((x, i) => {
        const h = 92 + (i * 37) % 46, rx = 22 + (i % 3) * 9, ry = 28 + (i % 4) * 7;
        return `<rect x="${x - 3.5}" y="${560 - h}" width="7" height="${h}" fill="#241d14"/>
          <ellipse cx="${x}" cy="${560 - h}" rx="${rx}" ry="${ry}" fill="#2a2318"/>`;
      }).join("");
      const leaves = Array.from({ length: 10 }, (_, i) => {
        const x = 60 + i * 92, y = 210 + (i * 47) % 240;
        return `<ellipse class="leaf" cx="${x}" cy="${y}" rx="6" ry="3" fill="#ff9a4a" opacity=".8" style="animation-delay:${(i % 5) * 1.3}s"/>`;
      }).join("");
      return `<g class="env">
        ${trees}
        <path d="M430 620 L516 468 L566 468 L500 620Z" fill="#8a6a4a" opacity=".3"/>
        <g class="signpost">
          <rect x="618" y="430" width="9" height="76" fill="#7a5434"/>
          <path d="M556 414 h76 l16 12 -16 12 h-76Z" fill="#f1e2c2" stroke="#c9ad84" stroke-width="2"/>
          <path d="M644 448 h70 l16 12 -16 12 h-70Z" fill="#f1e2c2" stroke="#c9ad84" stroke-width="2"/>
          <path d="M572 426 H648 M660 460 H700" stroke="#a98b66" stroke-width="2"/>
        </g>
        ${leaves}
      </g>`;
    },

    night: (T) => {
      const lights = Array.from({ length: 9 }, (_, i) => {
        const x = 130 + i * 92, y = 296 + Math.sin((i / 8) * Math.PI) * 40;
        return `<circle class="light-dot" cx="${x}" cy="${y}" r="4" fill="#ffd98a" opacity=".9" style="animation-delay:${i * 0.32}s"/>`;
      }).join("");
      return `<g class="env">
        <ellipse cx="300" cy="502" rx="72" ry="26" fill="#ffcf8a" opacity=".16"/>
        <ellipse cx="700" cy="510" rx="58" ry="22" fill="#ffcf8a" opacity=".13"/>
        <path d="M120 296 Q 500 344 880 296" stroke="#454a72" stroke-width="2" fill="none"/>
        ${lights}
        <g class="puddles">
          <ellipse class="puddle" cx="424" cy="538" rx="58" ry="10" fill="#7fa6e8" opacity=".42"/>
          <ellipse cx="424" cy="536" rx="34" ry="4" fill="#cfe4ff" opacity=".22"/>
          <ellipse class="puddle" cx="612" cy="554" rx="42" ry="8" fill="#7fa6e8" opacity=".36"/>
          <ellipse cx="612" cy="552" rx="24" ry="3" fill="#cfe4ff" opacity=".18"/>
        </g>
      </g>`;
    },

    after: (T) => `
      <g class="env">
        <ellipse cx="300" cy="470" rx="270" ry="18" fill="#ffffff" opacity=".16"/>
        <ellipse cx="770" cy="486" rx="230" ry="15" fill="#ffffff" opacity=".13"/>
        <g class="puddles">
          <ellipse class="puddle" cx="356" cy="548" rx="72" ry="11" fill="#a9d7de" opacity=".55"/>
          <ellipse cx="356" cy="548" rx="46" ry="6" fill="#ffd9b0" opacity=".3"/>
          <ellipse class="puddle" cx="662" cy="566" rx="54" ry="9" fill="#a9d7de" opacity=".45"/>
          <ellipse cx="662" cy="566" rx="30" ry="5" fill="#cfe8ff" opacity=".35"/>
        </g>
        <path d="M0 556 Q 300 540 620 554 L1000 560 L1000 620 L0 620Z" fill="#6fae5e" opacity=".45"/>
      </g>`
  };

  function sceneSVG(key) {
    const T = THEMES[key];
    const stops = T.sky.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
    const stars = T.stars ? Array.from({ length: 34 }, (_, i) => {
      const x = (i * 137) % 970 + 12, y = (i * 83) % 250 + 12;
      const r = ((i * 7) % 3) * 0.5 + 0.6;
      return `<circle class="star" cx="${x}" cy="${y}" r="${r}" fill="#e9f0ff"
        opacity="${0.35 + (i % 5) / 12}" style="animation-delay:${(i % 9) * 0.35}s"/>`;
    }).join("") : "";
    const rain = T.rain ? Array.from({ length: 24 }, (_, i) => {
      const x = (i * 97) % 1000, y = -20 - (i % 6) * 34;
      return `<line class="rain" x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 46}"
        stroke="#cfe4ff" stroke-width="1.1" opacity=".4" style="animation-delay:${(i % 5) * 0.14}s"/>`;
    }).join("") : "";
    const clouds = T.clouds ? [[180, 120, 1], [420, 88, .8], [660, 158, .65]].map(([x, y, s], i) =>
      `<g class="cloud" style="animation-delay:${i * .8}s" opacity="${.5 + s * .3}">
        <ellipse cx="${x}" cy="${y}" rx="${90 * s}" ry="${26 * s}" fill="#fff"/>
        <ellipse cx="${x + 46 * s}" cy="${y + 8 * s}" rx="${64 * s}" ry="${20 * s}" fill="#fff"/>
        <ellipse cx="${x - 40 * s}" cy="${y + 10 * s}" rx="${54 * s}" ry="${18 * s}" fill="#fff"/>
      </g>`).join("") : "";
    const birds = T.birds ? `<g class="birds" opacity=".8">
      <path d="M236 196 q8 -7 16 0 q8 -7 16 0" stroke="#22303f" stroke-width="2" fill="none"/>
      <path d="M292 214 q6 -5 12 0 q6 -5 12 0" stroke="#22303f" stroke-width="1.6" fill="none"/>
    </g>` : "";
    const far = `<g class="far" opacity=".62">
      <path d="M0 505 L105 386 L182 462 L282 352 L398 476 L512 396 L632 492 L762 372 L884 486 L1000 418 L1000 620 L0 620 Z" fill="${T.far}"/>
      <path d="M0 548 L150 474 L262 528 L392 452 L548 534 L694 472 L846 534 L1000 470 L1000 620 L0 620 Z" fill="${T.far}" opacity=".72"/>
    </g>`;
    const rainbow = T.rainbow ? `<g class="rainbow" opacity=".75">
      <path d="M40 620 A460 460 0 0 1 960 620" stroke="#ff6b6b" stroke-width="11" fill="none"/>
      <path d="M70 620 A430 430 0 0 1 930 620" stroke="#ffbe4d" stroke-width="10" fill="none"/>
      <path d="M100 620 A400 400 0 0 1 900 620" stroke="#5fd08b" stroke-width="10" fill="none"/>
      <path d="M130 620 A370 370 0 0 1 870 620" stroke="#5f9ff0" stroke-width="9" fill="none"/>
    </g>` : "";

    const meadow = `<g class="meadow" opacity=".85">
      ${Array.from({ length: 15 }, (_, i) => {
        const x = 18 + i * 70, h = 9 + (i % 4) * 5;
        return `<path d="M${x} 566 l5 -${h} l5 ${h}Z" fill="${T.hills[2]}" opacity=".62"/>`;
      }).join("")}
      <ellipse cx="118" cy="560" rx="54" ry="16" fill="${T.hills[1]}" opacity=".5"/>
      <ellipse cx="432" cy="568" rx="42" ry="13" fill="${T.hills[1]}" opacity=".42"/>
      <ellipse cx="704" cy="562" rx="60" ry="17" fill="${T.hills[1]}" opacity=".46"/>
    </g>`;

    const tent = `<g class="prop" data-prop="tent">
      <path d="M862 505 L927 385 L992 505 Z" fill="${T.tentColor}"/>
      <path d="M927 385 L992 505 L958 505 Z" fill="#b57b3e" opacity=".5"/>
      <path d="M916 505 L927 465 L938 505 Z" fill="#2a2015" opacity=".72"/>
    </g>`;
    const tentDown = `<g class="prop" data-prop="tentDown">
      <path d="M856 512 L998 512 L958 476 L900 492 Z" fill="${T.tentColor}" opacity=".92"/>
      <path d="M856 512 L998 512" stroke="#8a6435" stroke-width="3"/>
      <path d="M884 500 L918 484" stroke="#8a6435" stroke-width="2" opacity=".6"/>
    </g>`;
    const bus = `<g class="prop" data-prop="bus">
      <rect x="866" y="322" width="128" height="116" rx="16" fill="#e8d26a"/>
      <rect x="878" y="336" width="30" height="26" rx="5" fill="#cfe8f2"/>
      <rect x="914" y="336" width="30" height="26" rx="5" fill="#cfe8f2"/>
      <rect x="950" y="336" width="30" height="26" rx="5" fill="#cfe8f2"/>
      <rect x="872" y="382" width="116" height="8" rx="4" fill="#c9a83f" opacity=".7"/>
      <circle cx="892" cy="438" r="17" fill="#2c333c"/><circle cx="972" cy="438" r="17" fill="#2c333c"/>
      <circle cx="892" cy="438" r="6.5" fill="#8a9099"/><circle cx="972" cy="438" r="6.5" fill="#8a9099"/>
    </g>`;
    const crates = `<g class="prop" data-prop="crates">
      <rect x="882" y="438" width="64" height="64" rx="6" fill="#c99a5e" stroke="#a9763f" stroke-width="2"/>
      <rect x="922" y="470" width="66" height="42" rx="6" fill="#d8ab6c" stroke="#b07c42" stroke-width="2"/>
      <path d="M882 470 H946 M882 500 H946 M922 490 H988" stroke="#a9763f" stroke-width="2" opacity=".8"/>
    </g>`;
    const sign = `<g class="prop" data-prop="sign">
      <rect x="932" y="390" width="8" height="114" fill="#8a5a36"/>
      <rect x="880" y="352" width="108" height="54" rx="8" fill="#f1e2c2" stroke="#c9ad84" stroke-width="2"/>
      <path d="M896 372 H968 M896 386 H950" stroke="#a98b66" stroke-width="2"/>
    </g>`;
    const bags = `<g class="prop" data-prop="bags">
      <rect x="872" y="446" width="46" height="54" rx="12" fill="#4f86c6"/>
      <rect x="920" y="456" width="40" height="44" rx="10" fill="#c9688f"/>
      <rect x="962" y="446" width="30" height="54" rx="10" fill="#3f8f83"/>
    </g>`;
    const fire = `<g class="prop" data-prop="fire">
      <circle class="fire-glow" cx="80" cy="505" r="100" fill="url(#glowG)"/>
      <path class="flame" d="M80 472 q14 18 0 34 q-14 -16 0 -34" fill="#ffb03a"/>
      <path class="flame f2" d="M62 488 q10 12 0 22 q-10 -10 0 -22" fill="#ff7a2f"/>
      <rect x="58" y="506" width="44" height="5" rx="2" fill="#4a3a28"/>
    </g>`;

    return `<svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>
        <radialGradient id="glowG">
          <stop offset="0%" stop-color="${T.glow}" stop-opacity=".85"/>
          <stop offset="100%" stop-color="${T.glow}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1000" height="620" fill="url(#skyG)"/>
      ${stars}${clouds}${birds}
      <circle class="orb-glow" cx="${T.orbXY[0]}" cy="${T.orbXY[1]}" r="${T.orbR * 3.4}" fill="url(#glowG)"/>
      <circle class="orb" cx="${T.orbXY[0]}" cy="${T.orbXY[1]}" r="${T.orbR}" fill="${T.orb}"/>
      ${rainbow}
      ${far}
      <ellipse cx="210" cy="700" rx="560" ry="238" fill="${T.hills[0]}"/>
      <ellipse cx="820" cy="720" rx="600" ry="250" fill="${T.hills[1]}"/>
      <rect y="560" width="1000" height="60" fill="${T.ground}"/>
      ${ENV[key](T)}
      ${meadow}
      ${tent}${tentDown}${bus}${crates}${sign}${bags}${fire}
      ${rain}
      <rect y="596" width="1000" height="24" fill="${T.hills[2]}" opacity=".55"/>
    </svg>`;
  }

  /* ---------------- 角色 ---------------- */
  const CHAR = {
    mia:     { skin: "#f2c8a0", jacket: "#e28a3f", hair: "#6d4527" },
    leo:     { skin: "#efc096", jacket: "#4f86c6", hair: "#33291f" },
    ben:     { skin: "#eec49b", jacket: "#7a6bb5", hair: "#24211f" },
    emma:    { skin: "#f6d3b3", jacket: "#c9688f", hair: "#d8a852" },
    teacher: { skin: "#efc9a4", jacket: "#4f7a5e", hair: "#9aa0a6" },
    you:     { skin: "#eec39a", jacket: "#3f8f83", hair: "#2c3439" }
  };

  const MOUTHS = `
    <g class="mouths">
      <path class="m m-neutral" d="M55 85 q5 4 10 0" stroke="#2b2320" stroke-width="1.6" fill="none"/>
      <path class="m m-happy" d="M52 82 q8 8 16 0" stroke="#2b2320" stroke-width="1.8" fill="none"/>
      <path class="m m-sad" d="M53 89 q7 -6 14 0" stroke="#2b2320" stroke-width="1.6" fill="none"/>
      <path class="m m-annoyed" d="M53 86 h14" stroke="#2b2320" stroke-width="1.8" fill="none"/>
      <path class="m m-worried" d="M54 87 q3 -3 6 0 t6 0" stroke="#2b2320" stroke-width="1.6" fill="none"/>
      <circle class="m m-shocked" cx="60" cy="86" r="4.8" fill="#2b2320"/>
    </g>`;

  function charSVG(id) {
    const c = CHAR[id];
    const shadow = `<ellipse class="shadow" cx="60" cy="242" rx="30" ry="6" fill="rgba(10,20,15,.22)"/>`;
    const legs = `<g class="legs">
      <rect x="43" y="176" width="13" height="54" rx="6" fill="#39414a"/>
      <rect x="64" y="176" width="13" height="54" rx="6" fill="#39414a"/>
      <rect x="39" y="222" width="21" height="10" rx="5" fill="#242a31"/>
      <rect x="60" y="222" width="21" height="10" rx="5" fill="#242a31"/>
    </g>`;
    const arms = `<rect class="arm arm-l" x="17" y="112" width="14" height="58" rx="7" fill="${c.jacket}"/>
      <rect class="arm arm-r" x="89" y="112" width="14" height="58" rx="7" fill="${c.jacket}"/>`;
    const body = `<rect x="27" y="98" width="66" height="88" rx="23" fill="${c.jacket}"/>`;
    const head = `<circle cx="60" cy="76" r="27" fill="${c.skin}"/>`;
    const eyes = `<circle cx="50" cy="74" r="2.3" fill="#2b2320"/><circle cx="70" cy="74" r="2.3" fill="#2b2320"/>`;

    const hair = {
      mia: `<path d="M33 76 q0 -33 27 -33 q27 0 27 33 q-8 -15 -27 -15 q-19 0 -27 15Z" fill="${c.hair}"/>
            <circle cx="60" cy="42" r="11" fill="${c.hair}"/>`,
      leo: `<path d="M33 72 q3 -30 27 -30 q24 0 27 30Z" fill="#3f74b0"/>
            <rect x="26" y="64" width="20" height="8" rx="4" fill="#3f74b0"/>`,
      ben: `<path d="M30 86 q-2 -42 30 -42 q32 0 30 42 q-6 -18 -30 -18 q-24 0 -30 18Z" fill="#6a5aa6"/>
            <path d="M52 104 q0 12 -3 20 M68 104 q0 12 3 20" stroke="#efe6ff" stroke-width="2" fill="none"/>`,
      emma: `<rect x="30" y="58" width="11" height="72" rx="5" fill="${c.hair}"/>
             <rect x="79" y="58" width="11" height="72" rx="5" fill="${c.hair}"/>
             <path d="M33 74 q0 -30 27 -30 q27 0 27 30 q-8 -14 -27 -14 q-19 0 -27 14Z" fill="${c.hair}"/>`,
      teacher: `<path d="M34 74 q2 -28 26 -28 q24 0 26 28 q-8 -12 -26 -12 q-18 0 -26 12Z" fill="${c.hair}"/>`,
      you: `<path d="M31 84 q-2 -40 29 -40 q31 0 29 40 q-5 -16 -29 -16 q-24 0 -29 16Z" fill="#2f7268"/>`
    }[id];

    const extra = {
      mia: `<g><rect x="85" y="126" width="27" height="36" rx="4" fill="#f3e7cd" stroke="#c9b58d" stroke-width="1.5"/>
            <path d="M92 138 H106 M92 145 H104 M92 152 H106" stroke="#b9a887" stroke-width="1.5"/></g>`,
      leo: `<rect x="90" y="140" width="15" height="32" rx="6" fill="#8fd0e8" opacity=".95"/>`,
      ben: `<g><rect x="30" y="112" width="60" height="10" fill="#6a5aa6" opacity=".35"/>
            <path d="M44 122 q16 8 32 0" stroke="#5b4b95" stroke-width="3" fill="none"/></g>`,
      emma: `<g><rect x="82" y="132" width="32" height="12" rx="6" fill="#e9dcc2" stroke="#c9b58d" stroke-width="1.5"/>
             <circle cx="40" cy="88" r="3.4" fill="#e58f9f" opacity=".55"/><circle cx="80" cy="88" r="3.4" fill="#e58f9f" opacity=".55"/></g>`,
      teacher: `<g><path d="M44 104 L54 128 L66 128 L76 104" stroke="#d94f3d" stroke-width="3" fill="none"/>
               <rect x="52" y="124" width="16" height="13" rx="2" fill="#fff"/></g>`,
      you: `<g><rect x="34" y="120" width="52" height="56" rx="12" fill="#b9763e"/>
           <rect x="42" y="132" width="36" height="10" rx="4" fill="#8a5526" opacity=".8"/></g>`
    }[id];

    const isYou = id === "you";
    return `<svg viewBox="0 0 120 250" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">
      ${shadow}${legs}${arms}${body}${extra}${head}${hair}${isYou ? "" : eyes + MOUTHS}
    </svg>`;
  }

  /* ---------------- 演出脚本（act = 手势，mood = 表情）---------------- */
  const STAGING = {
    title: { cast: [], props: ["tent"], cam: { s: 1, x: 0 } },

    e1b1: { cast: ["mia", "leo", "ben"], props: ["bus", "bags"], cam: { s: 1.02, x: 0 }, script: [
      { who: "mia", act: "hold", mood: "neutral", text: "名单上四个人。包都在这儿？" },
      { who: "leo", act: "shrug", mood: "sad", text: "我的包……可能装得有点多。" },
      { who: "ben", act: "point", mood: "annoyed", text: "那不是包，那是行李箱。" },
      { who: "mia", act: "point", mood: "neutral", text: "上车前核对一遍，别丢东西。" }
    ]},
    e1b2: { cast: ["emma", "ben", "mia"], props: ["bus"], cam: { s: 1.06, x: -30 }, script: [
      { who: "emma", act: "wave", mood: "happy", text: "Hi! I'm Emma. I'm the exchange student." },
      { who: "ben", act: "look", mood: "annoyed", text: "她会中文吗？" },
      { who: "mia", act: "point", mood: "neutral", text: "营地规矩：English only。" },
      { who: "leo", act: "shrug", mood: "sad", text: "那我完了。" }
    ]},
    e1b3: { cast: ["teacher", "mia", "leo"], props: ["bus", "sign"], cam: { s: 1.1, x: 40 }, script: [
      { who: "teacher", act: "point", mood: "neutral", text: "车在大树后面。两分钟后关车门。" },
      { who: "ben", act: "shock", mood: "shocked", text: "两分钟？" },
      { who: "mia", act: "point", mood: "neutral", text: "跑。" }
    ]},

    e2b1: { cast: ["leo", "ben", "mia"], props: ["tentDown"], cam: { s: 1.04, x: 0 }, script: [
      { who: "leo", act: "point", mood: "happy", text: "海！我先下去了！" },
      { who: "ben", act: "shrug", mood: "annoyed", text: "帐篷谁搭？" },
      { who: "mia", act: "point", mood: "neutral", text: "你。" },
      { who: "ben", act: "shrug", mood: "sad", text: "……" }
    ]},
    e2b2: { cast: ["mia", "emma", "ben"], props: ["tentDown", "crates"], cam: { s: 1.06, x: 20 }, script: [
      { who: "mia", act: "hold", mood: "worried", text: "帐篷只有一顶，人四个。" },
      { who: "emma", act: "point", mood: "happy", text: "隔壁班好像多带了一顶。" },
      { who: "ben", act: "cover", mood: "annoyed", text: "我不去借。" },
      { who: "leo", act: "step", mood: "happy", text: "我去。" }
    ]},
    e2b3: { cast: ["ben", "teacher", "emma"], props: ["tent", "crates"], cam: { s: 1.05, x: -20 }, script: [
      { who: "teacher", act: "point", mood: "neutral", text: "借东西要开口，记得说英语。" },
      { who: "ben", act: "shrug", mood: "sad", text: "我尽量。" },
      { who: "mia", act: "nod", mood: "happy", text: "Ben，你可以的。" }
    ]},

    e3b1: { cast: ["teacher", "mia", "leo"], props: ["sign", "tentDown"], cam: { s: 1.05, x: 0 }, script: [
      { who: "teacher", act: "point", mood: "neutral", text: "时刻表：17:40，山脚。错过就走回去。" },
      { who: "mia", act: "hold", mood: "happy", text: "记在手背上。" },
      { who: "leo", act: "nod", mood: "happy", text: "5 点 40。记住了。" }
    ]},
    e3b2: { cast: ["mia", "ben", "leo"], props: ["tent", "crates"], cam: { s: 1.04, x: -10 }, script: [
      { who: "mia", act: "point", mood: "neutral", text: "天黑前必须搭好。Mia 清单，Leo 扛水，Ben 帐篷。" },
      { who: "ben", act: "shrug", mood: "annoyed", text: "为什么又是我？" },
      { who: "mia", act: "point", mood: "happy", text: "因为你搭得最快。" },
      { who: "ben", act: "shrug", mood: "happy", text: "……这句我爱听。" }
    ]},
    e3b3: { cast: ["leo", "ben", "mia"], props: ["tent", "fire"], cam: { s: 1.06, x: 10 }, script: [
      { who: "leo", act: "point", mood: "worried", text: "两条路。近的那条黑，远的那条亮。" },
      { who: "ben", act: "point", mood: "neutral", text: "近的。" },
      { who: "mia", act: "hold", mood: "worried", text: "近的在水边，湿。" },
      { who: "ben", act: "shrug", mood: "sad", text: "……远的。" }
    ]},

    e4b1: { cast: ["mia", "leo", "ben"], props: ["tent", "fire"], cam: { s: 1.08, x: -20 }, script: [
      { who: "mia", act: "hold", mood: "worried", text: "手电不亮了。" },
      { who: "leo", act: "cover", mood: "sad", text: "不是我拿的。" },
      { who: "ben", act: "point", mood: "annoyed", text: "每次都是你。" },
      { who: "mia", act: "point", mood: "neutral", text: "先找电池。" }
    ]},
    e4b2: { cast: ["teacher", "mia", "ben"], props: ["tent", "fire"], cam: { s: 1.07, x: 30 }, script: [
      { who: "teacher", act: "point", mood: "neutral", text: "点名。" },
      { who: "mia", act: "hold", mood: "neutral", text: "Mia，Leo，Emma……" },
      { who: "teacher", act: "look", mood: "worried", text: "Ben 呢？" },
      { who: "leo", act: "point", mood: "worried", text: "刚才还在火边。" }
    ]},
    e4b3: { cast: ["ben", "mia", "leo"], props: ["tent", "fire"], cam: { s: 1.1, x: 0 }, script: [
      { who: "ben", act: "step", mood: "sad", text: "我回来了。别看我。" },
      { who: "mia", act: "point", mood: "worried", text: "你去哪儿了？" },
      { who: "ben", act: "shrug", mood: "sad", text: "找信号，给我妈发消息。" },
      { who: "leo", act: "shock", mood: "shocked", text: "……你带手机了？" }
    ]},

    e5b1: { cast: ["mia", "ben", "leo"], props: ["bags"], cam: { s: 1.03, x: 0 }, script: [
      { who: "mia", act: "hold", mood: "happy", text: "东西收好，一个都别少。" },
      { who: "ben", act: "point", mood: "happy", text: "昨晚谁说再也不来了？" },
      { who: "leo", act: "shake", mood: "sad", text: "我没说。" },
      { who: "ben", act: "point", mood: "happy", text: "你说了三遍。" }
    ]},
    e5b2: { cast: ["emma", "ben", "teacher"], props: ["bus", "bags"], cam: { s: 1.05, x: -20 }, script: [
      { who: "emma", act: "wave", mood: "happy", text: "Thank you for everything." },
      { who: "ben", act: "nod", mood: "happy", text: "下次我带两顶帐篷。" },
      { who: "mia", act: "point", mood: "happy", text: "记住你说的。" }
    ]},
    e5b3: { cast: ["teacher", "ben", "mia"], props: ["bus"], cam: { s: 1, x: 0 }, script: [
      { who: "teacher", act: "point", mood: "neutral", text: "雨停了。看那边。" },
      { who: "ben", act: "shrug", mood: "neutral", text: "……还行吧。" },
      { who: "mia", act: "point", mood: "annoyed", text: "Ben。" },
      { who: "ben", act: "nod", mood: "happy", text: "好吧。很漂亮。" }
    ]}
  };

  /* ---------------- 舞台 ---------------- */
  let stageBeat = null;
  let stageVisible = false;
  let stageAnchor = 0;
  let anchorBeat = null;
  const ACT_CLASSES = ["point", "hold", "shrug", "cover", "wave", "shake", "nod", "step", "look", "shock"].map((a) => "act-" + a);
  const MOOD_CLASSES = ["neutral", "happy", "sad", "annoyed", "worried", "shocked"].map((m) => "mood-" + m);

  function applyStaging(beatId) {
    const cfg = STAGING[beatId] || {};
    const svg = sceneEl.querySelector("svg");
    if (svg) {
      const cam = cfg.cam || { s: 1, x: 0 };
      svg.style.transform = `translate(${cam.x || 0}px, ${cam.y || 0}px) scale(${cam.s || 1})`;
    }
    sceneEl.querySelectorAll("[data-prop]").forEach((el) => {
      el.classList.toggle("on", (cfg.props || []).includes(el.dataset.prop));
    });
  }

  function layoutStage(beatId, speaker) {
    const cfg = STAGING[beatId] || {};
    const cast = cfg.cast || [];
    if (stageBeat !== beatId) {
      stageBeat = beatId;
      const xs = cast.length === 1 ? [50] : cast.length === 2 ? [36, 64] : [26, 52, 78];
      stageEl.innerHTML =
        cast.map((id, i) => `<div class="char mood-neutral" data-id="${id}" style="left:${xs[i]}%">
          <span class="nametag">${D.cast[id].name}</span>${charSVG(id)}
        </div>`).join("") +
        `<div class="char player mood-neutral" data-id="you" style="left:7%">
          <span class="nametag">你</span>${charSVG("you")}
        </div>`;
    }
    stageEl.querySelectorAll(".char").forEach((el) => {
      const isSpeaker = speaker && el.dataset.id === speaker;
      el.classList.toggle("speaking", !!isSpeaker);
      el.classList.toggle("dim", !!speaker && !isSpeaker && speaker !== "narrator");
    });
  }

  function applyLine(who, act, mood) {
    stageEl.querySelectorAll(".char").forEach((el) => {
      el.classList.remove(...ACT_CLASSES, ...MOOD_CLASSES);
      el.classList.add("mood-neutral");
    });
    const el = who && stageEl.querySelector(`.char[data-id="${who}"]`);
    if (!el) return;
    el.classList.remove("mood-neutral");
    if (act && act !== "none") {
      void el.offsetWidth;
      el.classList.add("act-" + act);
    }
    if (mood) el.classList.add("mood-" + mood);
  }

  function placeStage() {
    if (!stageVisible) return;
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    if (mobile || !stageAnchor) {
      stageAnchor = mobile
        ? panel.offsetHeight + 14
        : Math.round(Math.min(190, Math.max(150, window.innerHeight * 0.2)));
    }
    stageEl.style.bottom = `${stageAnchor}px`;
    requestAnimationFrame(placeBubble);
    setTimeout(placeBubble, 280);
  }

  function showStage(beatId, speaker) {
    if (anchorBeat !== beatId) { anchorBeat = beatId; stageAnchor = 0; }
    stageVisible = true;
    stageEl.dataset.theme = act().theme;
    stageEl.hidden = false;
    layoutStage(beatId, speaker);
    placeStage();
    requestAnimationFrame(placeStage);
  }

  function hideStage() {
    stageVisible = false;
    stageEl.hidden = true;
  }

  function reactChars(kind, who) {
    const nodes = stageEl.querySelectorAll(".char");
    nodes.forEach((el) => {
      if (kind === "good") el.classList.add("bounce");
      else if (el.dataset.id === who || who === "you") el.classList.add("shake");
    });
    setTimeout(() => nodes.forEach((el) => el.classList.remove("bounce", "shake")), 620);
  }

  /* ---------------- 对话气泡 ---------------- */
  function currentSpeaker() {
    if (S.phase === "script") {
      const l = scriptLines()[S.line];
      return l && l.who !== "narrator" ? l.who : null;
    }
    if (S.phase === "q" || S.phase === "answer") return check() ? check().who : null;
    return null;
  }

  function say(who, html) {
    const cast = D.cast[who] || D.cast.you;
    bubbleEl.hidden = false;
    bubbleEl.dataset.who = who;
    bubbleEl.innerHTML = `<span class="bubble-name">${cast.name}</span><p class="bubble-line">${html}</p>`;
    requestAnimationFrame(placeBubble);
  }

  function clearSay() {
    bubbleEl.hidden = true;
  }

  function placeBubble() {
    if (bubbleEl.hidden) return;
    const who = currentSpeaker();
    let el = who ? stageEl.querySelector(`.char[data-id="${who}"]`) : null;
    if (who === "you") el = stageEl.querySelector(".char.player") || el;
    const vw = window.innerWidth, vh = window.innerHeight;
    let cx = vw / 2, headY = vh - panel.offsetHeight - 60;
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 4) { cx = r.left + r.width / 2; headY = r.top + r.height * 0.20; }
    }
    const w = bubbleEl.offsetWidth || 280;
    const half = w / 2;
    const left = Math.max(half + 12, Math.min(cx, vw - half - 12));
    bubbleEl.style.left = `${left}px`;
    bubbleEl.style.bottom = `${vh - headY + 74}px`;
    const tail = Math.max(22, Math.min(w - 22, cx - (left - half)));
    bubbleEl.style.setProperty("--tail", `${tail}px`);
  }

  /* ---------------- helpers ---------------- */
  const act = () => D.acts[S.a];
  const beat = () => act().beats[S.b];
  const check = () => beat().checks[S.q];
  const ratio = (f, t) => (t ? f / t : 0);
  const tierOf = (f, t) => (ratio(f, t) >= 0.9 ? "gold" : ratio(f, t) >= 0.7 ? "silver" : "bronze");
  const TIER_CN = { gold: "金", silver: "银", bronze: "铜" };

  function scriptLines() {
    const cfg = STAGING[beat().id] || {};
    return [{ who: "narrator", text: beat().enter }].concat(cfg.script || []);
  }

  function toastMsg(text) {
    toast.textContent = text;
    toast.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove("on"), 1500);
  }

  function praise() {
    const list = S.combo === 3 ? D.praise.combo3 : S.combo === 5 ? D.praise.combo5 : S.combo === 8 ? D.praise.combo8 : null;
    if (list) toastMsg(list[Math.floor(Math.random() * list.length)]);
  }

  /* ---------------- 打字机 ---------------- */
  const typer = { timer: null, full: "", done: true };
  function clearTyper() {
    if (typer.timer) clearInterval(typer.timer);
    typer.timer = null; typer.done = true;
  }
  function startType(el, text) {
    clearTyper();
    typer.full = text; typer.done = false; el.textContent = "";
    let i = 0;
    typer.timer = setInterval(() => {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(typer.timer); typer.timer = null; typer.done = true; }
    }, 24);
  }
  function finishType() {
    if (typer.done) return false;
    clearInterval(typer.timer); typer.timer = null; typer.done = true;
    const el = bubbleEl.querySelector(".bubble-line") || narrEl.querySelector("p");
    if (el) el.textContent = typer.full;
    return true;
  }

  /* ---------------- 渲染 ---------------- */
  function stagingId() {
    if (S.phase === "title" || S.phase === "end") return "title";
    if (S.phase === "act") return act().beats[0].id;
    return beat().id;
  }

  function render() {
    const a = act();
    clearTyper();
    clearSay();
    setScene(S.phase === "title" ? "dawn" : S.phase === "end" ? "after" : a.theme);
    applyStaging(stagingId());

    if (S.phase === "title") { hud.hidden = true; hideStage(); return renderTitle(); }
    if (S.phase === "end") { hud.hidden = true; hideStage(); return renderEnding(); }
    hud.hidden = false;

    switch (S.phase) {
      case "act":       return renderActCard();
      case "script":    return renderScript();
      case "q":         return beat().checks.length ? renderQuestion() : renderBeatDone();
      case "answer":    return renderAnswer();
      case "beatDone":  return renderBeatDone();
      case "actDone":   return renderActDone();
      default:          return renderActCard();
    }
  }

  function renderHud() {
    const a = act(), b = beat();
    const shown = S.phase === "q" || S.phase === "answer" ? S.q + 1 : b.checks.length;
    const pct = b.checks.length ? Math.round((shown / b.checks.length) * 100) : 100;
    hud.innerHTML = `
      <div class="hud-l">
        <span class="chip">第 ${S.a + 1} 幕</span>
        <b>${a.title}</b>
        <span class="clock">${a.clock}</span>
      </div>
      <div class="hud-r">
        <span class="beatname">${b.title}</span>
        <span class="count">${S.phase === "script" ? "对话" : b.checks.length ? `${shown} / ${b.checks.length}` : "尾声"}</span>
        <button class="mute" data-action="mute" title="声音">${S.muted ? "🔇" : "🔊"}</button>
      </div>
      <div class="bar"><i style="width:${pct}%"></i></div>`;
  }

  function renderTitle() {
    panel.className = "panel center";
    panel.innerHTML = `
      <div class="overlay title-screen">
        <div class="card title-card">
          <p class="kicker">英语社团 · 两天一夜</p>
          <h1>Camp <em>48</em></h1>
          <p class="cn">四十八小时</p>
          <p class="tagline">四十八小时，把英语说出来。</p>
          <p class="lead">一条规矩：尽量说英语。<br>五个地方，十五场戏，一百句话。</p>
          <ul class="cast-line">
            <li><b>Mia</b> 清单女孩</li><li><b>Leo</b> 总丢东西</li>
            <li><b>Ben</b> 嘴最毒</li><li><b>Emma</b> 交换生</li>
          </ul>
          <button class="go" data-action="start">开始四十八小时 →</button>
          ${saved ? `<button class="ghost" data-action="resume">继续上次 · 第 ${saved.a + 1} 幕 ${D.acts[saved.a].title}</button>` : ""}
        </div>
      </div>`;
  }

  function renderActCard() {
    const a = act();
    renderHud();
    panel.className = "panel center";
    panel.innerHTML = `
      <div class="overlay">
        <div class="card act-card" data-theme="${a.theme}">
          <p class="kicker">第 ${S.a + 1} 幕 · ${a.clock}</p>
          <h2>${a.title}</h2>
          <p class="place">${a.place}</p>
          <p class="enter">${a.enter}</p>
          <p class="goal"><span>目标</span>${a.goal}</p>
          <button class="go" data-action="to-beat">进入这一站 →</button>
        </div>
      </div>`;
  }

  function renderScript() {
    const lines = scriptLines();
    const line = lines[Math.min(S.line, lines.length - 1)] || lines[0];
    const last = S.line >= lines.length - 1;
    renderHud();
    panel.className = "panel";

    if (line.who === "narrator") {
      showStage(beat().id, "narrator");
      panel.innerHTML = `
        <div class="sheet narr-sheet">
          <span class="narr-label">旁白</span>
          <p class="narr-text" id="dtext"></p>
          <div class="foot"><button class="go" data-action="line">${last ? "开始这一段 →" : "继续 →"}</button></div>
        </div>`;
      startType(document.getElementById("dtext"), line.text);
    } else {
      showStage(beat().id, line.who);
      applyLine(line.who, line.act, line.mood);
      say(line.who, line.text);
      startType(bubbleEl.querySelector(".bubble-line"), line.text);
      panel.innerHTML = `
        <div class="sheet bar-sheet">
          <span class="bar-hint">对白 ${S.line + 1} / ${lines.length}</span>
          <button class="go" data-action="line">${last ? "开始这一段 →" : "继续 →"}</button>
        </div>`;
    }
    requestAnimationFrame(placeStage);
  }

  function lineHTML(c, revealed) {
    const word = revealed ? c.opts[c.ans] : "";
    const cls = revealed ? "blank good" : "blank";
    return `${c.pre}<span class="${cls}">${word}</span>${c.post}`;
  }

  function renderQuestion() {
    const b = beat(), c = check();
    renderHud();
    panel.className = "panel";
    showStage(b.id, c.who);
    applyLine(c.who, "hold", "neutral");
    say(c.who, lineHTML(c, false));
    panel.innerHTML = `
      <div class="sheet quiz">
        <div class="opts">
          ${c.opts.map((o, i) => `<button class="opt" data-action="pick" data-i="${i}">
            <span class="key">${i + 1}</span><span class="word">${o}</span>
          </button>`).join("")}
        </div>
        <div class="foot"><span class="tip">补完这句话 · 键盘 1–4</span></div>
      </div>`;
    requestAnimationFrame(placeStage);
  }

  function renderAnswer() {
    const b = beat(), c = check();
    renderHud();
    panel.className = "panel";
    showStage(b.id, c.who);
    applyLine(c.who, S.ok ? "nod" : "shake", S.ok ? "happy" : "sad");
    say(c.who, lineHTML(c, true));
    const opts = c.opts.map((o, i) => {
      let cls = "opt";
      if (i === c.ans) cls += " good";
      else if (i === S.pick) cls += " bad";
      return `<button class="${cls}" disabled data-i="${i}">
        <span class="key">${i + 1}</span><span class="word">${o}</span>
        ${i === c.ans ? '<span class="mark">✓</span>' : i === S.pick ? '<span class="mark">✕</span>' : ""}
      </button>`;
    }).join("");
    const feedback = S.ok
      ? `<p class="react good">${c.ok}</p>`
      : `<p class="react bad">${c.no}</p>
         <p class="rule">应该是 <b>${c.opts[c.ans]}</b> · ${D.rules[c.p]}</p>`;
    panel.innerHTML = `
      <div class="sheet quiz">
        <div class="opts">${opts}</div>
        <div class="feedback">${feedback}</div>
        <div class="foot"><button class="go" data-action="next">${S.ok ? "继续 →" : "再说一遍 →"}</button></div>
      </div>`;
    reactChars(S.ok ? "good" : "bad", c.who);
    requestAnimationFrame(placeStage);
  }

  function renderBeatDone() {
    const b = beat();
    renderHud();
    panel.className = "panel center";
    const last = S.b === act().beats.length - 1;
    panel.innerHTML = `
      <div class="overlay">
        <div class="card beat-card done">
          <p class="kicker">${act().title} · ${b.title}</p>
          <p class="done-line">${b.done}</p>
          <button class="go" data-action="next-beat">${last ? "走向下一幕 →" : "继续 →"}</button>
        </div>
      </div>`;
  }

  function renderActDone() {
    const a = act();
    const t = tierOf(S.actFirst, S.actTotal);
    if (!S.medals[a.id] || MEDAL_ORDER[t] > MEDAL_ORDER[S.medals[a.id]]) S.medals[a.id] = t;
    renderHud();
    panel.className = "panel center";
    panel.innerHTML = `
      <div class="overlay">
        <div class="card medal-card">
          <p class="kicker">第 ${S.a + 1} 幕 · 完成</p>
          <h2>${a.title}</h2>
          <div class="medal ${t}"><span>${TIER_CN[t]}</span></div>
          <p class="honor">${a.medal[t]}</p>
          <p class="mstat">首次答对 ${S.actFirst} / ${S.actTotal}</p>
          <p class="hook">${a.hook}</p>
          <button class="go" data-action="next-act">${S.a + 1 < D.acts.length ? "下一幕 →" : "结束四十八小时 →"}</button>
        </div>
      </div>`;
    sfx("medal");
  }

  function renderEnding() {
    const r = ratio(S.totalFirst, S.totalDone);
    const title = r >= 0.9 ? "虹桥缔造者" : r >= 0.75 ? "四十八小时的领队" : r >= 0.6 ? "说出口的人" : "赶上车的人";
    panel.className = "panel center";
    const medals = D.acts.map((a) => {
      const m = S.medals[a.id];
      return `<li><span class="mini ${m || "none"}">${m ? TIER_CN[m] : "—"}</span>${a.title}<em>${m ? a.medal[m] : "未完成"}</em></li>`;
    }).join("");
    panel.innerHTML = `
      <div class="overlay">
        <div class="card end-card">
          <p class="kicker">06:20 · 返程</p>
          <h2>车门关上，彩虹还在。</h2>
          <p class="honor big">${title}</p>
          <p class="mstat">首次答对 ${S.totalFirst} / ${S.totalDone} · ${Math.round(r * 100)}%</p>
          <ul class="medal-list">${medals}</ul>
          <button class="go" data-action="restart">再来一次 ↺</button>
        </div>
      </div>`;
  }

  /* ---------------- 流程 ---------------- */
  function startFresh() {
    const keep = S.muted;
    S = fresh();
    S.muted = keep;
    S.started = true;
    S.phase = "act";
    stageAnchor = 0; anchorBeat = null;
    saved = null;
    try { localStorage.removeItem(SAVE); } catch {}
    persist(); render();
  }

  function resumeSaved() {
    if (!saved) return startFresh();
    S = fresh();
    S.started = true;
    S.a = Math.min(saved.a, D.acts.length - 1);
    S.b = Math.min(saved.b, act().beats.length - 1);
    S.q = Math.min(saved.q || 0, Math.max(0, beat().checks.length - 1));
    S.line = saved.line || 0;
    S.medals = saved.medals || {};
    S.totalFirst = saved.totalFirst || 0;
    S.totalDone = saved.totalDone || 0;
    S.actFirst = saved.actFirst || 0;
    S.actTotal = saved.actTotal || 0;
    let phase = saved.phase || "q";
    if (phase === "answer" || phase === "beat") phase = "q";
    if (phase === "script" && !scriptLines().length) phase = "q";
    S.phase = phase;
    render();
  }

  function pick(i) {
    if (S.phase !== "q") return;
    const c = check();
    S.pick = i;
    S.ok = i === c.ans;
    S.actTotal += 1; S.totalDone += 1;
    if (S.ok) { S.actFirst += 1; S.totalFirst += 1; S.combo += 1; praise(); }
    else S.combo = 0;
    S.phase = "answer";
    sfx(S.ok ? "ok" : "bad");
    persist(); render();
  }

  function next() {
    const b = beat();
    if (S.q + 1 < b.checks.length) { S.q += 1; S.phase = "q"; }
    else { S.phase = "beatDone"; S.q = 0; }
    persist(); render();
  }

  function nextLine() {
    if (finishType()) return;
    const lines = scriptLines();
    if (S.line + 1 < lines.length) { S.line += 1; persist(); render(); }
    else {
      S.line = 0; S.q = 0;
      S.phase = beat().checks.length ? "q" : "beatDone";
      persist(); render();
    }
  }

  function nextBeat() {
    const a = act();
    stageAnchor = 0; anchorBeat = null;
    if (S.b + 1 < a.beats.length) { S.b += 1; S.q = 0; S.line = 0; S.phase = "script"; }
    else S.phase = "actDone";
    persist(); render();
  }

  function nextAct() {
    if (S.a + 1 < D.acts.length) {
      S.a += 1; S.b = 0; S.q = 0; S.line = 0;
      stageAnchor = 0; anchorBeat = null;
      S.actFirst = 0; S.actTotal = 0;
      S.phase = "act";
    } else S.phase = "end";
    persist(); render();
  }

  /* ---------------- 事件 ---------------- */
  panel.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (action === "pick") return pick(Number(el.dataset.i));
    if (action === "start") return startFresh();
    if (action === "resume") return resumeSaved();
    if (action === "to-beat") { S.line = 0; S.phase = "script"; persist(); return render(); }
    if (action === "line") return nextLine();
    if (action === "next") return next();
    if (action === "next-beat") return nextBeat();
    if (action === "next-act") return nextAct();
    if (action === "restart") {
      S = fresh(); S.started = false; saved = null;
      try { localStorage.removeItem(SAVE); } catch {}
      return render();
    }
  });

  hud.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (el && el.dataset.action === "mute") { S.muted = !S.muted; renderHud(); }
  });

  document.addEventListener("keydown", (e) => {
    if (S.phase === "q") {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) { e.preventDefault(); pick(n - 1); }
      const k = "abcd".indexOf(String(e.key).toLowerCase());
      if (k >= 0) { e.preventDefault(); pick(k); }
    } else if (e.key === "Enter" || e.key === " ") {
      const go = panel.querySelector('[data-action="line"], [data-action="next"], [data-action="next-beat"], [data-action="next-act"], [data-action="to-beat"], [data-action="start"]');
      if (go && !go.disabled) { e.preventDefault(); go.click(); }
    }
  });

  window.addEventListener("resize", () => { placeStage(); placeBubble(); });

  /* ---------------- boot ---------------- */
  render();
})();
