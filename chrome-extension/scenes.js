"use strict";
(() => {
  // hooks/scene.ts
  var MIN_FLIES = 6;
  var MAX_FLIES = 140;
  function phaseOf(fill) {
    if (fill < 0.3) return "dusk";
    if (fill < 0.7) return "twilight";
    if (fill < 0.85) return "night";
    return "sync";
  }
  function fliesFor(fill) {
    return Math.round(MIN_FLIES + (MAX_FLIES - MIN_FLIES) * Math.pow(clamp(fill), 1.15));
  }
  var W = 1600;
  var H = 1e3;
  function clamp(n, lo = 0, hi = 1) {
    return Math.min(hi, Math.max(lo, n));
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function mix(a, b, t) {
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const x = p(a);
    const y = p(b);
    return "#" + x.map((v, i) => Math.round(v + ((y[i] ?? v) - v) * clamp(t)).toString(16).padStart(2, "0")).join("");
  }
  var r1 = (n) => Math.round(n * 10) / 10;
  var FLIES = (() => {
    const rand = rng(7);
    return Array.from({ length: MAX_FLIES }, () => ({
      x: r1(rand() * W),
      y: r1(H * 0.4 + rand() * H * 0.56),
      r: r1(13 + rand() * 12),
      drift: Math.floor(rand() * 6),
      blink: Math.floor(rand() * 6)
    }));
  })();
  var STARS = (() => {
    const rand = rng(11);
    return Array.from({ length: 80 }, () => ({
      x: r1(rand() * W),
      y: r1(rand() * H * 0.5),
      r: r1(0.6 + rand() * 1.4),
      tw: Math.floor(rand() * 3)
    }));
  })();
  function hill(base, a1, f1, a2, f2, shift) {
    let d = `M0 ${H}`;
    for (let x = 0; x <= W; x += 40) {
      d += `L${x} ${r1(base - Math.sin((x + shift) / f1) * a1 - Math.sin((x + shift) / f2) * a2)}`;
    }
    return d + `L${W} ${H}Z`;
  }
  var HILL_FAR = hill(H * 0.72, 30, 210, 10, 70, 0);
  var HILL_NEAR = hill(H * 0.84, 22, 150, 8, 55, 400);
  var GRASS = (() => {
    const rand = rng(23);
    const out = ["", "", ""];
    for (let x = -10, i = 0; x < W + 10; x += 7, i++) {
      const h = 30 + rand() * 70;
      const lean = (rand() - 0.5) * 16;
      out[i % 3] += `M${x} ${H + 2}Q${r1(x + lean * 0.3)} ${r1(H - h * 0.55)} ${r1(x + lean)} ${r1(H - h)}`;
    }
    return out;
  })();
  var FLOWERS = (() => {
    const rand = rng(31);
    return Array.from({ length: 26 }, () => ({ x: r1(rand() * W), y: r1(H - 14 - rand() * 50), r: r1(1.6 + rand() * 1.6) }));
  })();
  var STYLE = `
.d0{animation:d0 19s ease-in-out infinite alternate}
.d1{animation:d1 23s ease-in-out infinite alternate}
.d2{animation:d2 17s ease-in-out infinite alternate}
.d3{animation:d3 27s ease-in-out infinite alternate}
.d4{animation:d4 21s ease-in-out infinite alternate}
.d5{animation:d5 25s ease-in-out infinite alternate}
@keyframes d0{to{transform:translate(60px,-34px)}}
@keyframes d1{to{transform:translate(-48px,-22px)}}
@keyframes d2{to{transform:translate(34px,28px)}}
@keyframes d3{to{transform:translate(-70px,18px)}}
@keyframes d4{to{transform:translate(22px,-46px)}}
@keyframes d5{to{transform:translate(-30px,40px)}}
.b0{animation:bl 2.8s ease-in-out infinite}
.b1{animation:bl 3.6s ease-in-out -1.2s infinite}
.b2{animation:bl 4.4s ease-in-out -2.6s infinite}
.b3{animation:bl 3.1s ease-in-out -0.7s infinite}
.b4{animation:bl 5.2s ease-in-out -3.9s infinite}
.b5{animation:bl 4s ease-in-out -1.9s infinite}
.sy .fl{animation:sy 3.4s ease-in-out infinite}
@keyframes bl{0%,100%{opacity:.25}55%{opacity:.3}70%{opacity:1}85%{opacity:.45}}
@keyframes sy{0%,100%{opacity:.3}50%{opacity:1}}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.35}}
.g{transform-origin:50% 100%}
.g0{animation:sw 7s ease-in-out infinite alternate}
.g1{animation:sw 9s ease-in-out -3s infinite alternate}
.g2{animation:sw 8s ease-in-out -5s infinite alternate}
@keyframes sw{from{transform:skewX(-2.2deg)}to{transform:skewX(2.2deg)}}
`;
  function buildScene(fillIn) {
    const fill = clamp(fillIn);
    const phase = phaseOf(fill);
    const night = clamp((fill - 0.3) / 0.7);
    const moon = clamp((fill - 0.6) / 0.25);
    const sun = clamp(1 - fill / 0.45);
    const skyTop = mix("#3b2f5c", "#0b0e22", fill);
    const skyMid = mix("#8a5d7a", "#18203d", fill);
    const skyLow = mix("#d39479", "#1f2a46", fill);
    const hillFar = mix("#4c4560", "#131a2c", fill);
    const hillNear = mix("#33402f", "#0e1610", fill);
    const grass = mix("#26331f", "#08100a", fill);
    const flower = mix("#f3e3c8", "#9aa3c4", fill);
    const count = fliesFor(fill);
    const flies = FLIES.slice(0, count).map((f) => `<g class="d${f.drift}"><circle class="fl b${f.blink}" cx="${f.x}" cy="${f.y}" r="${f.r}" opacity=".7"/></g>`).join("");
    const stars = night > 0 ? `<g fill="#fff8e7" opacity="${r1(night)}">` + STARS.map((s) => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join("") + "</g>" : "";
    const moonY = r1(330 - moon * 160);
    const moonSvg = moon > 0 ? `<g opacity="${r1(moon)}"><circle cx="1290" cy="${moonY}" r="150" fill="url(#mg)"/><circle cx="1290" cy="${moonY}" r="40" fill="#fff4d6"/><circle cx="1306" cy="${r1(moonY - 8)}" r="36" fill="${skyTop}" opacity=".9"/></g>` : "";
    const sunSvg = sun > 0 ? `<ellipse cx="380" cy="${H * 0.72}" rx="620" ry="260" fill="url(#sg)" opacity="${r1(sun)}"/>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><style>${STYLE}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient><radialGradient id="fg"><stop offset="0" stop-color="#fff6c2"/><stop offset=".14" stop-color="#ffe08a" stop-opacity=".95"/><stop offset=".38" stop-color="#f5c46b" stop-opacity=".38"/><stop offset="1" stop-color="#f5c46b" stop-opacity="0"/></radialGradient><radialGradient id="mg"><stop offset="0" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient><radialGradient id="sg"><stop offset="0" stop-color="#ffc58f" stop-opacity=".75"/><stop offset="1" stop-color="#ffc58f" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/>` + sunSvg + stars + moonSvg + `<path d="${HILL_FAR}" fill="${hillFar}"/><path d="${HILL_NEAR}" fill="${hillNear}"/><g fill="url(#fg)"${phase === "sync" ? ' class="sy"' : ""}>${flies}</g><g fill="none" stroke="${grass}" stroke-width="2.4" stroke-linecap="round">` + GRASS.map((d, i) => `<path class="g g${i}" d="${d}"/>`).join("") + `</g><g fill="${flower}" opacity=".75">` + FLOWERS.map((f) => `<circle cx="${f.x}" cy="${f.y}" r="${f.r}"/>`).join("") + "</g></svg>";
  }

  // hooks/christmas.ts
  var W2 = 1600;
  var H2 = 1e3;
  var MAX_BULBS = 60;
  function bulbsFor(fill) {
    return Math.round(6 + (MAX_BULBS - 6) * Math.pow(clamp(fill), 1.1));
  }
  function flakesFor(fill) {
    return Math.round(24 + 116 * Math.pow(clamp(fill), 1.1));
  }
  var TX = 250;
  var TOP = 470;
  var BASE = 862;
  var halfWidth = (y) => (y - TOP) * 150 / (BASE - TOP);
  var TREE = `M${TX} ${TOP}L${TX + 92} 600L${TX - 92} 600ZM${TX} 540L${TX + 122} 720L${TX - 122} 720ZM${TX} 640L${TX + 150} ${BASE}L${TX - 150} ${BASE}Z`;
  var STAR = (() => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 === 0 ? 24 : 10;
      pts.push(`${r1(TX + Math.cos(a) * rad)} ${r1(TOP - 6 + Math.sin(a) * rad)}`);
    }
    return `M${pts.join("L")}Z`;
  })();
  var COLORS = ["r", "g", "b", "y"];
  var BULBS = (() => {
    const out = [];
    for (const y of [565, 605, 645, 690, 735, 780, 822, 852]) {
      const w = halfWidth(y) - 14;
      const n = Math.max(2, Math.round(w * 2 / 30));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push({ x: r1(TX - w + t * w * 2), y: r1(y + Math.sin(t * Math.PI) * 9), c: COLORS[out.length % 4], tw: out.length % 6 });
      }
    }
    const rand = rng(41);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out.slice(0, MAX_BULBS);
  })();
  function pine(x, base, h) {
    const w = h * 0.34;
    return `M${r1(x)} ${r1(base - h)}L${r1(x + w * 0.7)} ${r1(base - h * 0.45)}L${r1(x - w * 0.7)} ${r1(base - h * 0.45)}ZM${r1(x)} ${r1(base - h * 0.7)}L${r1(x + w)} ${r1(base)}L${r1(x - w)} ${r1(base)}Z`;
  }
  var FAR_PINES = (() => {
    const rand = rng(53);
    let d = "";
    for (let i = 0; i < 22; i++) {
      const x = 420 + rand() * 1150;
      const base = H2 * 0.72 - Math.sin(x / 210) * 30 - Math.sin(x / 70) * 10 + 8;
      d += pine(x, base, 40 + rand() * 46);
    }
    return d;
  })();
  var HILL_FAR2 = hill(H2 * 0.72, 30, 210, 10, 70, 0);
  var HILL_NEAR2 = hill(H2 * 0.84, 22, 150, 8, 55, 400);
  var DRIFT = hill(H2 * 0.95, 10, 120, 5, 40, 900);
  var CX = 1360;
  var CY = r1(H2 * 0.84 - Math.sin((CX + 400) / 150) * 22 - Math.sin((CX + 400) / 55) * 8 + 10);
  var CABIN = `M${CX - 52} ${CY}V${CY - 62}H${CX + 52}V${CY}Z`;
  var ROOF = `M${CX - 66} ${CY - 60}L${CX} ${CY - 108}L${CX + 66} ${CY - 60}Z`;
  var ROOF_SNOW = `M${CX - 70} ${CY - 58}L${CX} ${CY - 112}L${CX + 70} ${CY - 58}L${CX + 62} ${CY - 54}L${CX} ${CY - 100}L${CX - 62} ${CY - 54}Z`;
  var LAYERS = [
    { share: 0.5, r: [1.2, 2.2], op: 0.55, cls: "f0" },
    { share: 0.3, r: [2.2, 3.4], op: 0.75, cls: "f1" },
    { share: 0.2, r: [3.4, 5], op: 0.9, cls: "f2" }
  ];
  var FLAKES = LAYERS.map((layer, li) => {
    const rand = rng(61 + li);
    return Array.from({ length: Math.ceil(140 * layer.share) }, () => ({
      x: r1(rand() * W2),
      y: r1(rand() * H2),
      r: r1(layer.r[0] + rand() * (layer.r[1] - layer.r[0])),
      sx: Math.floor(rand() * 3)
    }));
  });
  var STYLE2 = `
.f0{animation:fall 46s linear infinite}
.f1{animation:fall 32s linear infinite}
.f2{animation:fall 22s linear infinite}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(${H2}px)}}
.x0{animation:sx 7s ease-in-out infinite alternate}
.x1{animation:sx 9s ease-in-out -4s infinite alternate}
.x2{animation:sx 11s ease-in-out -7s infinite alternate}
@keyframes sx{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
.b0{animation:tk 3.2s ease-in-out infinite}
.b1{animation:tk 4.1s ease-in-out -1.4s infinite}
.b2{animation:tk 5s ease-in-out -2.7s infinite}
.b3{animation:tk 3.7s ease-in-out -0.8s infinite}
.b4{animation:tk 4.6s ease-in-out -3.3s infinite}
.b5{animation:tk 5.6s ease-in-out -2s infinite}
@keyframes tk{0%,100%{opacity:1}50%{opacity:.5}}
.sy .bu{animation:sy 3.4s ease-in-out infinite}
@keyframes sy{0%,100%{opacity:.45}50%{opacity:1}}
.st{animation:st 6s ease-in-out infinite}
@keyframes st{50%{opacity:.75}}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.35}}
.sm{animation:sm 14s ease-in-out infinite}
@keyframes sm{0%{opacity:0;transform:translate(0,0)}30%{opacity:.35}100%{opacity:0;transform:translate(36px,-120px)}}
`;
  var BULB_HUE = {
    r: ["#ffd1c8", "#ff4b3e"],
    g: ["#d8ffd0", "#3fcf6a"],
    b: ["#d4e6ff", "#4d8dff"],
    y: ["#fff4c8", "#ffc23d"]
  };
  var bulbGradients = COLORS.map(
    (c) => `<radialGradient id="l${c}"><stop offset="0" stop-color="${BULB_HUE[c][0]}"/><stop offset=".22" stop-color="${BULB_HUE[c][1]}"/><stop offset=".5" stop-color="${BULB_HUE[c][1]}" stop-opacity=".3"/><stop offset="1" stop-color="${BULB_HUE[c][1]}" stop-opacity="0"/></radialGradient>`
  ).join("");
  function buildChristmas(fillIn) {
    const fill = clamp(fillIn);
    const sync = phaseOf(fill) === "sync";
    const night = clamp((fill - 0.3) / 0.7);
    const moon = clamp((fill - 0.6) / 0.25);
    const glow = clamp(1 - fill / 0.45);
    const skyTop = mix("#2c3561", "#060a1c", fill);
    const skyMid = mix("#6b5b8a", "#121c3a", fill);
    const skyLow = mix("#e0a3a0", "#1c2b4c", fill);
    const hillFar = mix("#b8c3dc", "#2b3756", fill);
    const hillNear = mix("#dbe3f1", "#45537a", fill);
    const drift = mix("#eef3fa", "#5c6b93", fill);
    const pineFar = mix("#3f5a5a", "#0f1b22", fill);
    const treeGreen = mix("#24503a", "#123020", fill);
    const trunk = mix("#4a3224", "#24180f", fill);
    const cabin = mix("#6a4532", "#2a1c15", fill);
    const roof = mix("#3a2a24", "#1a130f", fill);
    const roofSnow = mix("#f4f7fc", "#7d8aad", fill);
    const lit = bulbsFor(fill);
    const bulbs = BULBS.map(
      (b, i) => i < lit ? `<circle class="bu b${b.tw}" cx="${b.x}" cy="${b.y}" r="15" fill="url(#l${b.c})"/>` : `<circle cx="${b.x}" cy="${b.y}" r="3.2" fill="#22352c"/>`
    ).join("");
    const total = flakesFor(fill);
    const snow = LAYERS.map((layer, li) => {
      const flakes = FLAKES[li].slice(0, Math.round(total * layer.share)).map((f) => `<circle class="x${f.sx}" cx="${f.x}" cy="${f.y}" r="${f.r}"/>`).join("");
      return `<g class="${layer.cls}" fill="#ffffff" opacity="${layer.op}"><g id="s${li}">${flakes}</g><use href="#s${li}" y="-${H2}"/></g>`;
    });
    const stars = night > 0 ? `<g fill="#fff8e7" opacity="${r1(night)}">` + STARS.map((s) => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join("") + "</g>" : "";
    const moonY = r1(330 - moon * 160);
    const moonSvg = moon > 0 ? `<g opacity="${r1(moon)}"><circle cx="1150" cy="${moonY}" r="150" fill="url(#mg)"/><circle cx="1150" cy="${moonY}" r="40" fill="#f6f4ea"/></g>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W2} ${H2}" preserveAspectRatio="xMidYMid slice"><style>${STYLE2}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient><radialGradient id="mg"><stop offset="0" stop-color="#eef2ff" stop-opacity=".5"/><stop offset="1" stop-color="#eef2ff" stop-opacity="0"/></radialGradient><radialGradient id="sg"><stop offset="0" stop-color="#ffc7b0" stop-opacity=".7"/><stop offset="1" stop-color="#ffc7b0" stop-opacity="0"/></radialGradient><radialGradient id="wg"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient><radialGradient id="ls"><stop offset="0" stop-color="#fff6c8"/><stop offset=".3" stop-color="#ffd25e" stop-opacity=".6"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></radialGradient>` + bulbGradients + `</defs><rect width="${W2}" height="${H2}" fill="url(#sky)"/>` + (glow > 0 ? `<ellipse cx="800" cy="${H2 * 0.72}" rx="760" ry="240" fill="url(#sg)" opacity="${r1(glow)}"/>` : "") + stars + moonSvg + `<path d="${HILL_FAR2}" fill="${hillFar}"/><path d="${FAR_PINES}" fill="${pineFar}"/>` + snow[0] + `<path d="${HILL_NEAR2}" fill="${hillNear}"/><rect x="${CX + 22}" y="${CY - 112}" width="14" height="34" fill="${roof}"/><circle class="sm" cx="${CX + 29}" cy="${CY - 120}" r="12" fill="#c9d2e6"/><path d="${CABIN}" fill="${cabin}"/><path d="${ROOF}" fill="${roof}"/><path d="${ROOF_SNOW}" fill="${roofSnow}"/><circle cx="${CX}" cy="${CY - 34}" r="70" fill="url(#wg)"/><rect x="${CX - 14}" y="${CY - 46}" width="28" height="22" rx="2" fill="#ffd48a"/><rect x="${TX - 14}" y="${BASE - 4}" width="28" height="40" fill="${trunk}"/><path d="${TREE}" fill="${treeGreen}"/><g${sync ? ' class="sy"' : ""}>${bulbs}</g><circle class="st" cx="${TX}" cy="${TOP - 6}" r="${r1(48 + fill * 30)}" fill="url(#ls)"/><path d="${STAR}" fill="#ffd86b"/>` + snow[1] + `<path d="${DRIFT}" fill="${drift}"/>` + snow[2] + "</svg>";
  }

  // hooks/diwali.ts
  var W3 = 1600;
  var H3 = 1e3;
  var MAX_DIYAS = 34;
  var MAX_LANTERNS = 14;
  function diyasFor(fill) {
    return Math.round(6 + (MAX_DIYAS - 6) * Math.pow(clamp(fill), 1.1));
  }
  function lanternsFor(fill) {
    return Math.round(2 + (MAX_LANTERNS - 2) * Math.pow(clamp(fill), 1.1));
  }
  var LEDGE = 852;
  var DIYAS = (() => {
    const step = (W3 - 80) / (MAX_DIYAS - 1);
    const list = Array.from({ length: MAX_DIYAS }, (_, i) => ({ x: r1(40 + i * step), k: i % 4 }));
    const rand = rng(97);
    const order = list.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { list, order };
  })();
  var BOWL = "M-14 0Q-12 12 0 13Q12 12 14 0Q8 3 0 3Q-8 3 -14 0ZM13 1L21 -3L14 4Z";
  var FLAME = "M0 -27Q7 -13 4 -5Q0 1 -4 -5Q-7 -13 0 -27Z";
  var TOWN = (() => {
    const rand = rng(101);
    let body = "";
    const lit = ["", ""];
    let x = -30;
    const roofs = [];
    while (x < W3 + 30) {
      const w = 120 + rand() * 120;
      const top = 500 + rand() * 150;
      body += `M${r1(x)} ${LEDGE}V${r1(top)}`;
      for (let px = x; px < x + w - 12; px += 24) body += `H${r1(px + 12)}v-8h12v8`;
      body += `H${r1(x + w)}V${LEDGE}Z`;
      if (rand() < 0.35) {
        const cx = x + w / 2;
        body += `M${r1(cx - 26)} ${r1(top - 8)}V${r1(top - 30)}H${r1(cx - 20)}V${r1(top - 8)}Z`;
        body += `M${r1(cx + 20)} ${r1(top - 8)}V${r1(top - 30)}H${r1(cx + 26)}V${r1(top - 8)}Z`;
        body += `M${r1(cx - 30)} ${r1(top - 30)}Q${r1(cx)} ${r1(top - 78)} ${r1(cx + 30)} ${r1(top - 30)}Z`;
      }
      for (let wy = top + 26; wy < LEDGE - 40; wy += 52) {
        for (let wx = x + 18; wx < x + w - 30; wx += 36) {
          if (rand() < 0.55) lit[rand() < 0.7 ? 0 : 1] += `M${r1(wx)} ${r1(wy + 8)}a7 7 0 0 1 14 0v16h-14Z`;
        }
      }
      roofs.push({ x, top, w });
      x += w + 4 + rand() * 16;
    }
    return { body, lit, roofs };
  })();
  var BULB_COLORS = ["#ffd36b", "#ff9f43", "#ff7ab8", "#fff1c9"];
  var STRINGS = (() => {
    const out = [];
    const roofs = TOWN.roofs;
    for (let i = 0; i + 1 < roofs.length; i += 1) {
      const a = roofs[i];
      const b = roofs[i + 1];
      const x1 = a.x + a.w * 0.3;
      const x2 = b.x + b.w * 0.7;
      const y1 = a.top + 6;
      const y2 = b.top + 6;
      const sag = 34 + i * 7 % 20;
      const n = Math.max(4, Math.round((x2 - x1) / 24));
      for (let k = 1; k < n; k++) {
        const t = k / n;
        out.push({
          x: r1(x1 + (x2 - x1) * t),
          y: r1(y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag),
          c: out.length % 4,
          tw: out.length % 3
        });
      }
    }
    return out;
  })();
  var GARLAND = (() => {
    let d = `M0 ${LEDGE + 4}`;
    for (let x = 0; x < W3; x += 80) d += `Q${x + 40} ${LEDGE + 34} ${x + 80} ${LEDGE + 4}`;
    return d;
  })();
  function rangoli(cx, cy, s) {
    let petals = "";
    for (let k = 0; k < 8; k++) {
      petals += `<path transform="rotate(${k * 45})" d="M0 -60Q22 -40 0 -18Q-22 -40 0 -60Z" fill="#e0449a"/>`;
      petals += `<path transform="rotate(${k * 45 + 22.5})" d="M0 -38Q12 -26 0 -14Q-12 -26 0 -38Z" fill="#ff9f43"/>`;
    }
    let dots = "";
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      dots += `<circle cx="${r1(Math.cos(a) * 74)}" cy="${r1(Math.sin(a) * 74)}" r="5"/>`;
    }
    return `<g transform="translate(${cx} ${cy}) scale(${s} ${r1(s * 0.32 * 100) / 100})" opacity=".9"><circle r="84" fill="none" stroke="#ffd36b" stroke-width="4"/><g fill="#3fc1b0">${dots}</g>${petals}<circle r="12" fill="#ffd36b"/><circle r="5" fill="#e0449a"/></g>`;
  }
  var LANTERNS = (() => {
    const rand = rng(109);
    return Array.from({ length: MAX_LANTERNS }, () => ({
      x: r1(140 + rand() * (W3 - 280)),
      y: r1(170 + rand() * 340),
      s: r1(0.8 + rand() * 0.5),
      a: Math.floor(rand() * 6)
    }));
  })();
  var STYLE3 = `
.fm{transform-box:fill-box;transform-origin:50% 100%}
.k0{animation:fk 2.4s ease-in-out infinite}
.k1{animation:fk 3.1s ease-in-out -1.2s infinite}
.k2{animation:fk 2.8s ease-in-out -0.5s infinite}
.k3{animation:fk 3.5s ease-in-out -2.1s infinite}
@keyframes fk{0%,100%{transform:scale(1,1)}35%{transform:scale(.9,1.08)}70%{transform:scale(1.05,.95)}}
.gl{animation:gl 3.6s ease-in-out infinite}
@keyframes gl{50%{opacity:.75}}
.sy .fm{animation:fk 3s ease-in-out infinite}
.sy .gl{animation:gl 3s ease-in-out infinite}
.w0{animation:tw 4.5s ease-in-out infinite}
.w1{animation:tw 5.5s ease-in-out -2s infinite}
.w2{animation:tw 6.5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.45}}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
.a0{animation:up 70s linear infinite}
.a1{animation:up 84s linear -30s infinite}
.a2{animation:up 62s linear -12s infinite}
.a3{animation:up 92s linear -55s infinite}
.a4{animation:up 76s linear -40s infinite}
.a5{animation:up 66s linear -22s infinite}
@keyframes up{0%{transform:translate(0,340px);opacity:0}10%{opacity:1}85%{opacity:.9}100%{transform:translate(40px,-640px);opacity:0}}
`;
  function buildDiwali(fillIn) {
    const fill = clamp(fillIn);
    const sync = phaseOf(fill) === "sync";
    const night = clamp((fill - 0.2) / 0.6);
    const dusk = clamp(1 - fill / 0.4);
    const skyTop = mix("#3a1f4f", "#0a0618", fill);
    const skyMid = mix("#7a3a62", "#1c0f2c", fill);
    const skyLow = mix("#e0875a", "#3a1a2a", fill);
    const town = mix("#2a1830", "#110a16", fill);
    const floor = mix("#4a2a2a", "#1e1216", fill);
    const ledge = mix("#5e3a30", "#2a1a1c", fill);
    const lit = new Set(DIYAS.order.slice(0, diyasFor(fill)));
    const diyas = DIYAS.list.map(
      (d, i) => lit.has(i) ? `<g transform="translate(${d.x} ${LEDGE - 8}) scale(1.5)"><circle class="gl" cy="-10" r="40" fill="url(#dg)"/><path class="fm k${d.k}" d="${FLAME}" fill="url(#fl)"/><path d="${BOWL}" fill="#b8643a"/></g>` : `<g transform="translate(${d.x} ${LEDGE - 8}) scale(1.5)"><path d="${BOWL}" fill="#6b3a2a"/></g>`
    ).join("");
    const lanterns = LANTERNS.slice(0, lanternsFor(fill)).map(
      (l) => `<g transform="translate(${l.x} ${l.y}) scale(${l.s})"><g class="a${l.a}"><circle r="46" fill="url(#lg)"/><path d="M-12 -18H12L16 14H-16Z" fill="url(#lb)"/></g></g>`
    ).join("");
    const strings = STRINGS.map((b) => `<circle class="w${b.tw}" cx="${b.x}" cy="${b.y}" r="3.6" fill="${BULB_COLORS[b.c]}"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W3} ${H3}" preserveAspectRatio="xMidYMid slice"><style>${STYLE3}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient><radialGradient id="dg"><stop offset="0" stop-color="#ffb347" stop-opacity=".6"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".6" stop-color="#ffc145"/><stop offset="1" stop-color="#ff7a2e"/></linearGradient><radialGradient id="lg"><stop offset="0" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><linearGradient id="lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff7a3d"/></linearGradient><radialGradient id="hz"><stop offset="0" stop-color="#ff9f43" stop-opacity=".35"/><stop offset="1" stop-color="#ff9f43" stop-opacity="0"/></radialGradient></defs><rect width="${W3}" height="${H3}" fill="url(#sky)"/><g fill="#fff8e7" opacity="${r1(night * 0.9)}">` + STARS.map((s) => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join("") + "</g>" + (dusk > 0 ? `<ellipse cx="800" cy="720" rx="800" ry="260" fill="url(#hz)" opacity="${r1(dusk)}"/>` : "") + lanterns + `<path d="${TOWN.body}" fill="${town}"/><path d="${TOWN.lit[0]}" fill="#ffb54d" opacity=".85"/><path d="${TOWN.lit[1]}" fill="#ff7ab8" opacity=".6"/>` + strings + // The courtyard: its floor, the rangoli, the ledge and the lamps on it.
    `<rect y="${LEDGE}" width="${W3}" height="${H3 - LEDGE}" fill="${floor}"/>` + rangoli(220, 936, 1.45) + rangoli(1380, 936, 1.45) + `<rect y="${LEDGE - 6}" width="${W3}" height="12" fill="${ledge}"/><path d="${GARLAND}" fill="none" stroke="#ff8c1a" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 8"/><path d="${GARLAND}" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 8" stroke-dashoffset="4.5" transform="translate(0 3)"/><g${sync ? ' class="sy"' : ""}>${diyas}</g></svg>`;
  }

  // hooks/newyear.ts
  var W4 = 1600;
  var H4 = 1e3;
  var MAX_BURSTS = 26;
  function burstsFor(fill) {
    return Math.round(3 + (MAX_BURSTS - 3) * Math.pow(clamp(fill), 1.1));
  }
  function clockFor(fill) {
    const minutes = Math.round(Math.min(120, 120 * clamp(fill) / 0.85));
    if (minutes >= 120) return "midnight";
    const h = 10 + Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}:${String(m).padStart(2, "0")} pm`;
  }
  var COLORS2 = ["#ffd66b", "#ff6fb5", "#6fd8ff", "#ffffff", "#ff8a5c", "#b48cff"];
  var BURSTS = (() => {
    const rand = rng(71);
    const out = Array.from({ length: MAX_BURSTS }, () => {
      const R = 70 + rand() * 80;
      const rays = 12 + Math.floor(rand() * 6);
      const tilt = rand() * Math.PI;
      let d = "";
      for (let i = 0; i < rays; i++) {
        const a = tilt + i * Math.PI * 2 / rays;
        const c = Math.cos(a);
        const s = Math.sin(a);
        d += `M${r1(c * R * 0.3)} ${r1(s * R * 0.3)}L${r1(c * R)} ${r1(s * R)}`;
      }
      let inner = "";
      for (let i = 0; i < rays; i++) {
        const a = tilt + (i + 0.5) * Math.PI * 2 / rays;
        inner += `M${r1(Math.cos(a) * R * 0.2)} ${r1(Math.sin(a) * R * 0.2)}L${r1(Math.cos(a) * R * 0.55)} ${r1(Math.sin(a) * R * 0.55)}`;
      }
      return {
        x: r1(90 + rand() * (W4 - 180)),
        y: r1(110 + rand() * 430),
        R: r1(R),
        d,
        inner,
        c: Math.floor(rand() * COLORS2.length),
        c2: Math.floor(rand() * COLORS2.length),
        n: Math.floor(rand() * 8)
      };
    });
    return out;
  })();
  var CITY = (() => {
    const rand = rng(83);
    let body = "";
    const lit = ["", "", ""];
    let x = -20;
    while (x < W4 + 20) {
      const w = 46 + rand() * 80;
      const mid = 1 - Math.abs(x + w / 2 - W4 / 2) / (W4 / 2);
      const h = 110 + rand() * 230 - mid * 70;
      const top = H4 - h;
      body += `M${r1(x)} ${H4}V${r1(top)}H${r1(x + w)}V${H4}Z`;
      if (rand() < 0.25) body += `M${r1(x + w / 2 - 1.5)} ${r1(top)}v-${r1(20 + rand() * 30)}h3V${r1(top)}Z`;
      for (let wy = top + 16; wy < H4 - 14; wy += 24) {
        for (let wx = x + 10; wx < x + w - 14; wx += 17) {
          if (rand() < 0.3) lit[Math.floor(rand() * 3)] += `M${r1(wx)} ${r1(wy)}h7v10h-7Z`;
        }
      }
      x += w + 2 + rand() * 8;
    }
    return { body, lit };
  })();
  function celebratedYear(ms) {
    const d = new Date(ms);
    return d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear();
  }
  var DIGITS = {
    "0": "M20 0C45 0 45 70 20 70C-5 70 -5 0 20 0Z",
    "1": "M8 14L24 0V70",
    "2": "M0 14Q0 0 20 0Q40 0 40 18Q40 30 0 70H40",
    "3": "M2 8Q20 -6 36 8Q42 28 16 34Q42 36 40 56Q30 76 0 62",
    "4": "M30 70V0L0 48H42",
    "5": "M38 0H4L2 32Q22 24 36 36Q44 52 30 66Q14 74 0 64",
    "6": "M36 4Q10 -4 4 30Q0 70 22 70Q40 70 40 50Q40 32 22 32Q6 32 2 46",
    "7": "M0 0H40L14 70",
    "8": "M20 34C-2 34 -2 0 20 0C42 0 42 34 20 34C-4 34 -4 70 20 70C44 70 44 34 20 34Z",
    "9": "M38 24Q38 0 20 0Q2 0 2 20Q2 38 20 38Q36 38 38 24Q40 60 10 70"
  };
  function yearMarks(year, stroke, width, opacity = 1) {
    const digits = String(year).split("").map((c, i) => `<path transform="translate(${i * 58} 0)" d="${DIGITS[c] ?? ""}"/>`).join("");
    return `<g fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round">${digits}</g>`;
  }
  var STYLE4 = `
.bk{transform-box:fill-box;transform-origin:center}
.n0{animation:bk 4.6s ease-out infinite}
.n1{animation:bk 5.4s ease-out -1.7s infinite}
.n2{animation:bk 6.2s ease-out -3.9s infinite}
.n3{animation:bk 4.9s ease-out -2.6s infinite}
.n4{animation:bk 5.8s ease-out -0.9s infinite}
.n5{animation:bk 6.8s ease-out -5.1s infinite}
.n6{animation:bk 5.1s ease-out -4.2s infinite}
.n7{animation:bk 6.5s ease-out -2.2s infinite}
@keyframes bk{0%{transform:scale(.15);opacity:0}6%{opacity:1}36%{transform:scale(1);opacity:.9}64%{transform:scale(1.06);opacity:0}100%{transform:scale(1.06);opacity:0}}
.sy .bk{animation:bk 4s ease-out infinite}
.sy .a .bk{animation-delay:-2s}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.35}}
.yr{animation:yr 5s ease-in-out infinite}
@keyframes yr{50%{opacity:.7}}
`;
  var glows = COLORS2.map(
    (c, i) => `<radialGradient id="g${i}"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
  ).join("");
  function buildNewYear(fillIn, year) {
    const fill = clamp(fillIn);
    const sync = phaseOf(fill) === "sync";
    const night = clamp(0.5 + fill * 0.5);
    const skyTop = mix("#1a2152", "#04061a", fill);
    const skyMid = mix("#2c2f6b", "#0b1033", fill);
    const skyLow = mix("#5a3f7d", "#1a1740", fill);
    const city = mix("#141631", "#07081a", fill);
    const n = burstsFor(fill);
    const bursts = BURSTS.slice(0, n).map(
      (b, i) => `<g transform="translate(${b.x} ${b.y})"${i % 2 ? ' class="a"' : ""}><g class="bk n${b.n}" opacity=".8"><circle r="${r1(b.R * 0.9)}" fill="url(#g${b.c})"/><path d="${b.d}" stroke="${COLORS2[b.c]}" stroke-width="3.4"/><path d="${b.inner}" stroke="${COLORS2[b.c2]}" stroke-width="2.2" opacity=".85"/></g></g>`
    ).join("");
    const yearSvg = sync ? `<g transform="translate(110 150)" class="yr">${yearMarks(year, "#ffd66b", 16, 0.25)}${yearMarks(year, "#fff2c4", 6)}</g>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W4} ${H4}" preserveAspectRatio="xMidYMid slice"><style>${STYLE4}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".65" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient><linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ad5" stop-opacity="0"/><stop offset="1" stop-color="#ff9ad5" stop-opacity=".16"/></linearGradient>` + glows + `</defs><rect width="${W4}" height="${H4}" fill="url(#sky)"/><g fill="#fff8e7" opacity="${r1(night)}">` + STARS.map((s) => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join("") + `</g><g fill="none" stroke-linecap="round"${sync ? ' class="sy"' : ""}>${bursts}</g>` + yearSvg + // City glow on the low sky, then the skyline and its windows.
    `<rect y="${H4 * 0.55}" width="${W4}" height="${H4 * 0.45}" fill="url(#haze)"/><path d="${CITY.body}" fill="${city}"/><path d="${CITY.lit[0]}" fill="#ffd98a" opacity=".85"/><path d="${CITY.lit[1]}" fill="#fff1c1" opacity=".7"/><path d="${CITY.lit[2]}" fill="#9fd3ff" opacity=".6"/></svg>`;
  }

  // chrome-extension/src/scenes-entry.ts
  globalThis.FireflyScenes = {
    buildScene,
    buildChristmas,
    buildNewYear,
    buildDiwali,
    fliesFor,
    bulbsFor,
    flakesFor,
    burstsFor,
    clockFor,
    celebratedYear,
    diyasFor,
    lanternsFor,
    phaseOf
  };
})();
