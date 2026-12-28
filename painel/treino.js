// ---------- Treino guiado (28/12/2026): séries, etapas com comando por voz, metrônomo, reação, parada automática, sinais e histórico ----------
// Tudo fica guardado neste aparelho (localStorage "atica_treino_v1"). Usa o mesmo padrão de som e microfone do Cronômetro IPSC.
const TG_K = "atica_treino_v1";
const TG_CMDS = [["", "Sem comando"], ["Saque", "Saque"], ["Engajar", "Engajar"], ["Fogo", "Fogo"], ["Recarga", "Recarga"], ["Transição", "Transição"], ["Alvo 1", "Alvo 1"], ["Alvo 2", "Alvo 2"], ["Alvo 3", "Alvo 3"], ["Esquerda", "Esquerda"], ["Direita", "Direita"], ["Cobrir", "Cobrir"], ["*", "Sorteado (reação)"]];
const TG_CAPT = { seco: "A seco", estande: "Estande", manual: "Manual" };
const TG_PADRAO = [
  { id: "reacao", nome: "Reação", desc: "Comando sorteado a cada série, no visor e na voz. Treina leitura e decisão.", tipo: "ambos", captacao: "seco", series: 5, descanso: 5, inicio: "aleatoria", espera: 3, dmin: 1.5, dmax: 4, etapas: [{ dur: 4, cmd: "*" }], sorteio: "Alvo 1, Alvo 2, Alvo 3", bpm: 0, parar: 0, silencio: 0, extra: 0 },
  { id: "cadencia", nome: "Cadência", desc: "Metrônomo no ritmo escolhido. Mede o quanto seus tiros ficam na batida.", tipo: "estande", captacao: "estande", series: 3, descanso: 8, inicio: "fixa", espera: 3, dmin: 1.5, dmax: 4, etapas: [{ dur: 10, cmd: "" }], sorteio: "", bpm: 60, parar: 0, silencio: 0, extra: 0 },
  { id: "multipar", nome: "Multi-par", desc: "Etapas em sequência, cada uma com seu tempo e comando: saque, transição e recarga.", tipo: "ambos", captacao: "seco", series: 3, descanso: 5, inicio: "fixa", espera: 4, dmin: 1.5, dmax: 4, etapas: [{ dur: 4, cmd: "Saque" }, { dur: 3, cmd: "Transição" }, { dur: 2, cmd: "Recarga" }], sorteio: "", bpm: 0, parar: 0, silencio: 0, extra: 0 },
  { id: "seco", nome: "Tiro a seco", desc: "Séries curtas com par time, para treinar em casa com a arma descarregada.", tipo: "seco", captacao: "seco", series: 5, descanso: 4, inicio: "aleatoria", espera: 3, dmin: 1.5, dmax: 3.5, etapas: [{ dur: 3, cmd: "" }], sorteio: "", bpm: 0, parar: 0, silencio: 0, extra: 0 },
  { id: "saque", nome: "Tempo de saque", desc: "Do coldre ao primeiro tiro, com partida em tempo aleatório.", tipo: "ambos", captacao: "seco", series: 4, descanso: 5, inicio: "aleatoria", espera: 3, dmin: 1.5, dmax: 4, etapas: [{ dur: 5, cmd: "Saque" }], sorteio: "", bpm: 0, parar: 1, silencio: 0, extra: 0 },
  { id: "recarga", nome: "Carga e recarga", desc: "Fogo, recarga e fogo de novo, com o tempo de cada parte.", tipo: "ambos", captacao: "seco", series: 3, descanso: 6, inicio: "fixa", espera: 4, dmin: 1.5, dmax: 4, etapas: [{ dur: 3, cmd: "Fogo" }, { dur: 4, cmd: "Recarga" }, { dur: 3, cmd: "Fogo" }], sorteio: "", bpm: 0, parar: 0, silencio: 0, extra: 0 },
  { id: "estande", nome: "No estande", desc: "Uma série sem limite de tempo. Encerra sozinho 5 s depois do último tiro.", tipo: "estande", captacao: "estande", series: 1, descanso: 5, inicio: "aleatoria", espera: 3, dmin: 1.5, dmax: 4, etapas: [{ dur: 0, cmd: "" }], sorteio: "", bpm: 0, parar: 0, silencio: 5, extra: 0 },
  { id: "livre", nome: "Treino livre", desc: "Uma série sem limite: você encerra quando quiser.", tipo: "ambos", captacao: "manual", series: 1, descanso: 5, inicio: "fixa", espera: 3, dmin: 1.5, dmax: 4, etapas: [{ dur: 0, cmd: "" }], sorteio: "", bpm: 0, parar: 0, silencio: 0, extra: 0 },
];
const TG_SINAIS = { contagem: 5, bip: "curto", som: "estande", volume: 90, regressiva: false, visual: true, vibrar: false, voz: true, anunciar: true, comentar: true, sens: 5 };
const TG_SEQ = { mista: [{ dur: 3, cmd: "Saque" }, { dur: 2, cmd: "Engajar" }, { dur: 3, cmd: "Recarga" }, { dur: 2, cmd: "Transição" }], recarga: [{ dur: 3, cmd: "Fogo" }, { dur: 4, cmd: "Recarga" }, { dur: 3, cmd: "Fogo" }] };
const TG_LIM = { series: [1, 30], descanso: [0, 120], espera: [0, 30], dmin: [0.5, 15], dmax: [0.5, 20], dur: [0, 120], bpm: [0, 240], parar: [0, 50], silencio: [0, 30], extra: [0, 10], etapas: 10 };

function tgLer() {
  const d = maisLer(TG_K, null) || {};
  d.sinais = Object.assign({}, TG_SINAIS, d.sinais || {});
  d.meus = Array.isArray(d.meus) ? d.meus : []; d.fav = Array.isArray(d.fav) ? d.fav : []; d.sessoes = Array.isArray(d.sessoes) ? d.sessoes : []; d.ajustes = d.ajustes || {};
  return d;
}
function tgGravar(d) {
  for (let n = d.sessoes.length; n >= 0; n = n > 20 ? n - 20 : n - 1) { const x = Object.assign({}, d, { sessoes: d.sessoes.slice(0, n) }); if (maisGravar(TG_K, x)) return true; }
  return false;
}
const tgNum = (v, [a, b], pad) => { const n = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : pad; };
const tgSeg = (t) => t === null || t === undefined || !Number.isFinite(t) ? "—" : (Math.round(t * 100) / 100).toFixed(2).replace(".", ",");
const tgFalaNum = (t) => { const s = (Math.round(t * 100) / 100).toFixed(2).split("."); return s[1] === "00" ? s[0] : s[0] + " vírgula " + s[1].replace(/^0/, "zero "); };
// Treino normalizado: aceita dados antigos ou editados à mão sem quebrar a sessão
function tgNormal(t) {
  const p = TG_PADRAO.find((x) => x.id === t.base) || TG_PADRAO.find((x) => x.id === t.id) || TG_PADRAO[0], n = Object.assign({}, p, t);
  ["series", "descanso", "espera", "dmin", "dmax", "bpm", "parar", "silencio", "extra"].forEach((k) => n[k] = tgNum(n[k], TG_LIM[k], p[k]));
  n.series = Math.round(n.series); n.parar = Math.round(n.parar); if (n.dmax < n.dmin) n.dmax = n.dmin;
  n.etapas = (Array.isArray(n.etapas) && n.etapas.length ? n.etapas : p.etapas).slice(0, TG_LIM.etapas).map((e) => ({ dur: tgNum(e && e.dur, TG_LIM.dur, 3), cmd: TG_CMDS.some((c) => c[0] === (e && e.cmd)) ? e.cmd : "" }));
  if (!TG_CAPT[n.captacao]) n.captacao = "seco"; if (!["aleatoria", "fixa"].includes(n.inicio)) n.inicio = "fixa";
  n.sorteio = String(n.sorteio || "").slice(0, 120); n.nome = String(n.nome || "Treino").slice(0, 40); n.desc = String(n.desc || "").slice(0, 160);
  return n;
}
function tgTodos(d) { return [...TG_PADRAO.map((p) => tgNormal(Object.assign({}, p, d.ajustes[p.id] || {}, { id: p.id, padrao: true }))), ...d.meus.map((m) => tgNormal(Object.assign({}, m, { meu: true })))]; }
function tgResumo(t) {
  const dur = t.etapas.reduce((a, e) => a + e.dur, 0), sem = t.etapas.some((e) => !e.dur);
  return `${t.series} série${t.series > 1 ? "s" : ""} · ${t.etapas.length > 1 ? t.etapas.length + " etapas" : sem ? "sem limite" : tgSeg(dur).replace(",00", "") + " s"}${t.bpm ? " · " + t.bpm + " BPM" : ""}`;
}
function tgSorteios(t) { const l = String(t.sorteio || "").split(/[,;\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 12); return l.length ? l : ["Alvo 1", "Alvo 2", "Alvo 3"]; }

// ---------- som, voz e sinais ----------
// O microfone ouve os próprios bipes com algum atraso (caixa de som, Bluetooth, processamento). O app mede esse atraso
// no bip de início (autocalibração) e corrige o tempo de cada marca; os sons do próprio app nunca contam como marca.
function tgSom(eu, quando, dur, tipo, primeiro) {
  const S = eu.sinais, vol = Math.max(0, Math.min(1, S.volume / 100)), ctx = eu.ctx; if (!ctx) return;
  const F = { estande: [2400, "square"], suave: [1760, "sine"], grave: [1100, "square"] }[S.som] || [2400, "square"];
  const def = { inicio: [F[0], F[1], vol], fim: [F[0] * 0.66, F[1], vol], conta: [1000, "sine", vol * 0.6], batida: [780, "triangle", vol * 0.55] }[tipo] || [F[0], F[1], vol];
  if (vol > 0) { try { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = def[1]; o.frequency.value = def[0]; g.gain.setValueAtTime(def[2], quando); g.gain.setValueAtTime(0, quando + dur); o.connect(g); g.connect(ctx.destination); o.start(quando); o.stop(quando + dur + 0.02); if (eu.agendados && quando > ctx.currentTime + 0.05) { eu.agendados.push([quando, o]); if (eu.agendados.length > 60) eu.agendados.splice(0, 30); } } catch (e) {} }
  if (tipo === "batida") { eu.batidas.push(quando); if (eu.batidas.length > 300) eu.batidas.splice(0, 100); }
  else if (tipo === "conta" && eu.contas) { eu.contas.push(quando); if (eu.contas.length > 60) eu.contas.splice(0, 30); } // contagem: não cala o microfone, só pede som mais forte
  else if (eu.bips && !primeiro && (tipo === "inicio" || tipo === "fim")) { eu.bips.push([quando, quando + dur]); if (eu.bips.length > 60) eu.bips.splice(0, 30); } // troca de etapa e fim: só disparo mais forte que o bip conta
  else { const x = tgCalar(eu, quando - 0.06, quando + dur + 0.08); if (primeiro) x.aprender = true; }
  if (tipo === "inicio" && eu.cal) eu.cal.push(quando);
}
function tgCalar(eu, de, ate) { const x = [de, ate]; eu.calar.push(x); if (eu.calar.length > 400) eu.calar.splice(0, 200); return x; }
// Voz em português: navegador (Chrome, Safari, iPhone). No app Android a voz nativa ainda é em inglês: ali só os comandos são falados.
function tgFalar(eu, texto, essencial) {
  if (!eu.sinais.voz || !texto) return Promise.resolve("desligada");
  const web = !!(window.speechSynthesis && window.SpeechSynthesisUtterance), nat = !web && NATIVO && NATIVO.falar;
  if (!web && !(nat && (essencial || NATIVO.falarPt))) return Promise.resolve("sem");
  const est = Math.min(1.8, 0.35 + texto.length * 0.06), agora = eu.ctx ? eu.ctx.currentTime : 0;
  const jan = eu.voz = [agora, agora + est + 0.15]; // durante a fala: no seco não conta marca; no estande só disparo forte
  return new Promise((ok) => {
    let foi = false; const fim = (r) => { if (!foi) { foi = true; if (r === "ok" || r === "app") { try { jan[1] = Math.min(jan[1], eu.ctx.currentTime + 0.12); } catch (e) {} } else if (r !== "tempo") jan[1] = jan[0]; /* a fala falhou: não houve som */ ok(r); } };
    setTimeout(() => fim("tempo"), est * 1000 + 900);
    try {
      if (web) {
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(texto); u.lang = "pt-BR"; u.rate = 1.1; u.volume = Math.max(0.2, eu.sinais.volume / 100);
        const vz = speechSynthesis.getVoices().find((v) => /^pt(-|_)BR/i.test(v.lang)) || speechSynthesis.getVoices().find((v) => /^pt/i.test(v.lang)); if (vz) u.voice = vz;
        u.onend = () => fim("ok"); u.onerror = () => fim("erro"); speechSynthesis.speak(u); return;
      }
      NATIVO.falar(texto, "pt-BR").then(() => fim("app"), () => fim("erro"));
    } catch (e) { fim("erro"); }
  });
}
function tgSinalVisual(eu, cor) {
  if (eu.sinais.vibrar && navigator.vibrate) { try { navigator.vibrate(cor === "fim" ? [120, 80, 120] : 90); } catch (e) {} }
  if (!eu.sinais.visual) return; const f = document.querySelector("#tg-flash"); if (!f) return;
  f.className = ""; void f.offsetWidth; f.className = "tg-flash-" + cor;
}

// ---------- motor da sessão (máquina de estados num relógio de 25 ms, tempos pelo relógio do áudio) ----------
let TG = { fase: "idle" };
const tgAtivo = () => ["contagem", "anuncio", "espera", "comando", "etapa", "extra", "descanso"].includes(TG.fase);
function tgSoltar(eu) {
  clearInterval(eu.relogio); cancelAnimationFrame(eu.raf);
  try { if (eu.proc) eu.proc.onaudioprocess = null; } catch (e) {}
  try { if (eu.stream) eu.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
  try { if (eu.ctx) eu.ctx.close(); } catch (e) {}
  try { if (eu.trava) eu.trava.release(); } catch (e) {}
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
}
function tgLimiar(eu) {
  const s = eu.sinais.sens;
  if (eu.t.captacao === "estande") return Math.max(0.05, 0.95 - (s - 1) * 0.1);
  return Math.min(0.6, Math.max(0.02, eu.ruido * Math.max(1.4, 6 - s * 0.45)));
}
const tgMediana = (a) => { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
async function tgIniciar(t) {
  if (tgAtivo() || TG.fase === "prep") return; // toque duplo
  const d = tgLer(), eu = TG = { fase: "prep", t, sinais: d.sinais, series: [], calar: [], batidas: [], contas: [], contaPico: 0, bips: [], bipPico: 0, cal: [], offs: [], agendados: [], desvio: 0, ruido: 0.01, nivel: 0, batPico: 0, marcasTot: 0 };
  eu.ctx = ipscDestravarSom(); // dentro do toque: no celular o som criado depois fica mudo
  if (eu.sinais.voz && window.speechSynthesis) { try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(" ")); } catch (e) {} }
  if (!eu.ctx) { TG = { fase: "idle", erro: "Este aparelho não tem saída de som para os bipes." }; render(); return; }
  render();
  if (t.captacao !== "manual") {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("sem");
      eu.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (TG !== eu) { eu.stream.getTracks().forEach((x) => x.stop()); return; }
      try { await eu.ctx.resume(); } catch (e) {}
      const src = eu.ctx.createMediaStreamSource(eu.stream), proc = eu.proc = eu.ctx.createScriptProcessor(512, 1, 1), mudo = eu.ctx.createGain(); mudo.gain.value = 0;
      src.connect(proc); proc.connect(mudo); mudo.connect(eu.ctx.destination);
      const n = 0; // o relógio de cada bloco vem do próprio evento (playbackTime): não acumula desvio se o aparelho engasgar
      proc.onaudioprocess = (ev) => {
        const b = ev.inputBuffer.getChannelData(0), sr = eu.ctx.sampleRate; let pico = 0;
        const base = (Number.isFinite(ev.playbackTime) && ev.playbackTime > 0 ? ev.playbackTime : eu.ctx.currentTime) - b.length / sr;
        const ouvir = (eu.fase === "etapa" || eu.fase === "extra") && eu.serie && !eu.serie.fim, lim = tgLimiar(eu), eco = eu.t.captacao === "estande" ? 0.08 : 0.15, calLim = Math.max(0.05, eu.ruido * 5);
        for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); if (v > pico) pico = v;
          if (eu.cal.length && v >= calLim) { const bruto = base + (n + i) / sr, k = eu.cal.findIndex((q) => bruto >= q - 0.15 && bruto <= q + 0.3);
            if (k >= 0) { eu.offs.push(bruto - eu.cal[k]); eu.cal.splice(k, 1); if (eu.offs.length > 9) eu.offs.shift(); eu.desvio = tgMediana(eu.offs); } }
          if (ouvir && v >= lim) tgDetectar(eu, base + (n + i) / sr - eu.desvio, v, lim, eco); }
        const ini = base - eu.desvio, fimB = ini + b.length / sr; eu.nivel = Math.max(pico, eu.nivel * 0.85);
        if (eu.calar.some((x) => x.aprender && ini <= x[1] && fimB >= x[0])) eu.bipPico = Math.max(eu.bipPico, pico); // bip de partida: aprende o volume do bip
        if (eu.cal.length) eu.cal = eu.cal.filter((q) => q + 0.3 > ini + eu.desvio);
        if (!ouvir) { // fora da série: aprende o volume da batida do metrônomo (contagem na espera) e o ruído do ambiente
          if (eu.batidas.some((x) => ini <= x + 0.12 && fimB >= x - 0.06)) eu.batPico = Math.max(eu.batPico, pico);
          else if (eu.contas.some((x) => ini <= x + 0.13 && fimB >= x - 0.06)) eu.contaPico = Math.max(eu.contaPico, pico);
          else if (!eu.calar.some(([a, z]) => ini <= z && fimB >= a) && !eu.bips.some(([a, z]) => ini <= z + 0.1 && fimB >= a - 0.05) && !(eu.voz && ini <= eu.voz[1] && fimB >= eu.voz[0])) eu.ruido = Math.max(0.004, Math.max(pico, eu.ruido * 0.97));
        }
      };
      eu.ouvindo = true;
    } catch (e) {
      usoReg("erro", "microfone do treino guiado", (e && (e.name || e.message)) || "negado");
      if (TG !== eu) return; eu.semMic = true; eu.t = Object.assign({}, eu.t, { captacao: "manual" });
    }
  }
  try { eu.trava = await navigator.wakeLock.request("screen"); } catch (e) {}
  if (TG !== eu) return;
  render();
  const agora = eu.ctx.currentTime, cont = Number(eu.sinais.contagem) || 0;
  if (cont > 0) { eu.fase = "contagem"; eu.ate = agora + cont; for (let i = 1; i <= Math.min(cont, 3); i++) tgSom(eu, agora + cont - i, 0.06, "conta"); }
  else tgProximaSerie(eu);
  eu.relogio = setInterval(() => tgPasso(eu), 25); tgTela(eu);
}
function tgDetectar(eu, quando, v, lim, eco) {
  if (eu.calar.some(([a, b]) => quando >= a && quando <= b)) return;
  if (eu.voz && quando >= eu.voz[0] && quando <= eu.voz[1] && (eu.t.captacao !== "estande" || v < Math.max(lim, 0.85))) return;
  if (eu.batidas.some((b) => quando >= b - 0.06 && quando <= b + 0.12) && v < Math.max(lim, eu.batPico * 1.5)) return; // som da própria batida do metrônomo
  if (eu.bips.some(([a, z]) => quando >= a - 0.04 && quando <= z + 0.07) && v < (eu.bipPico ? Math.max(lim, eu.bipPico * 1.3) : 9)) return; // bip de troca de etapa ou de fim
  if (eu.contas.some((b) => quando >= b - 0.06 && quando <= b + 0.13) && (!eu.contaPico || v < Math.max(lim, eu.contaPico * 1.5))) return; // toque da contagem regressiva
  tgMarcar(eu, quando, eco);
}
function tgMarcar(eu, quando, eco) {
  const s = eu.serie; if (!s || s.fim || !s.t0s || !s.t0s.length) return;
  if (eu.limite && quando > eu.limite && !(eu.t.extra && quando <= eu.limite + eu.t.extra)) return; // depois do tempo, sem tempo extra
  let e = 0; for (let k = 0; k < s.t0s.length; k++) if (quando >= s.t0s[k]) e = k;
  const t = quando - s.t0, te = quando - s.t0s[e], ult = s.marcas[s.marcas.length - 1];
  if (t < 0.12 || (ult && t - ult.t < (eco || 0.05))) return;
  s.marcas.push({ t: Math.round(t * 1000) / 1000, e, te: Math.round(te * 1000) / 1000, f: eu.limite && quando > eu.limite ? 1 : 0 });
  eu.marcasTot++; eu.ultimaMarca = quando;
}
function tgProximaSerie(eu) {
  const n = eu.series.length + 1;
  eu.serie = { n, marcas: [], cmds: [], t0: null, t0s: [], fim: "" }; eu.etapa = -1; eu.limite = null; eu.cmd = "";
  eu.fase = "anuncio"; tgTela(eu);
  const fala = eu.sinais.voz ? tgFalar(eu, eu.t.series > 1 ? `Série ${n} de ${eu.t.series}` : "Prepare-se") : Promise.resolve();
  fala.then(() => { if (TG !== eu || eu.fase !== "anuncio") return; const espera = eu.t.inicio === "aleatoria" ? eu.t.dmin + Math.random() * (eu.t.dmax - eu.t.dmin) : eu.t.espera; eu.fase = "espera"; eu.ate = eu.ctx.currentTime + Math.max(0.6, espera); if (eu.t.bpm) eu.prox = eu.ctx.currentTime + 0.1; tgTela(eu); });
}
function tgCmd(eu, i) { let cmd = eu.t.etapas[i].cmd; if (cmd === "*") { const l = tgSorteios(eu.t); cmd = l[Math.floor(Math.random() * l.length)]; } return cmd || ""; }
// fim da espera: o comando da 1ª etapa é dito antes do bip (o tempo começa no bip); sem comando, bip direto
function tgAposEspera(eu) {
  const cmd = tgCmd(eu, 0);
  if (!cmd) return tgIniciarEtapa(eu, 0, null, "");
  eu.fase = "comando"; eu.cmd = cmd; eu.ate = eu.ctx.currentTime + 0.8; tgTela(eu); tgSinalVisual(eu, "comando");
  const fala = eu.sinais.voz ? tgFalar(eu, cmd, true) : Promise.resolve("desligada");
  fala.then(() => { if (TG !== eu || eu.fase !== "comando") return; eu.ate = Math.max(eu.ate - 0.5, eu.ctx.currentTime + 0.25); eu.pronto = true; });
}
function tgIniciarEtapa(eu, i, quando, cmdPronto) {
  const e = eu.t.etapas[i], ult = i === eu.t.etapas.length - 1; quando = quando || eu.ctx.currentTime + 0.05;
  eu.etapa = i; eu.etapaT0 = quando; eu.fase = "etapa"; eu.serie.t0s[i] = quando; eu.pronto = false; eu.fimTocado = false;
  if (i === 0) { eu.serie.t0 = quando; eu.prox = eu.t.bpm ? quando + 60 / eu.t.bpm : null; eu.ultimaMarca = null; }
  const dur = eu.sinais.bip === "longo" ? 0.3 : 0.1; tgSom(eu, quando, dur, "inicio", i === 0);
  const cmd = cmdPronto !== undefined ? cmdPronto : tgCmd(eu, i);
  eu.cmd = cmd; eu.serie.cmds[i] = cmd;
  if (e.dur >= 4 && eu.sinais.regressiva && !eu.t.bpm) for (let k = 1; k <= 3; k++) tgSom(eu, quando + e.dur - k, 0.05, "conta");
  eu.etapaFim = e.dur ? quando + e.dur : null; eu.ultimaEtapa = ult; eu.limite = ult && e.dur ? quando + e.dur : null;
  if (cmd && i > 0) setTimeout(() => { if (TG === eu && eu.etapa === i && tgAtivo()) tgFalar(eu, cmd, true); }, Math.max(0, (quando - eu.ctx.currentTime + dur) * 1000) + 40);
  setTimeout(() => { if (TG === eu) tgSinalVisual(eu, "inicio"); }, Math.max(0, (quando - eu.ctx.currentTime) * 1000)); tgTela(eu);
}
function tgEncerrarSerie(eu, motivo) {
  if (!eu.serie || eu.serie.fim) return;
  const agora = eu.ctx.currentTime, s = eu.serie; s.fim = motivo;
  (eu.agendados || []).forEach(([q, o]) => { if (q > agora + 0.02) try { o.stop(); } catch (e) {} }); eu.agendados = []; // série acabou antes: cala a contagem que estava marcada
  if (motivo !== "tempo") { const dur = eu.sinais.bip === "longo" ? 0.3 : 0.12; tgSom(eu, agora + 0.03, dur, "fim"); tgSom(eu, agora + 0.03 + dur + 0.1, dur, "fim"); }
  const fimReal = motivo === "tempo" && eu.limite ? eu.limite + (eu.t.extra || 0) : agora;
  s.dur = Math.round((Math.min(agora, fimReal) - s.t0) * 1000) / 1000;
  s.batidas = eu.t.bpm ? eu.batidas.filter((b) => b >= s.t0 && b <= fimReal).map((b) => Math.round((b - s.t0) * 1000) / 1000) : undefined;
  delete s.t0s; eu.series.push(s); eu.batidas = []; eu.limite = null; tgSinalVisual(eu, "fim");
  if (eu.series.length >= eu.t.series || eu.pararPedido) return tgConcluir(eu);
  eu.fase = "descanso"; eu.ate = agora + Math.max(1, eu.t.descanso) + (eu.sinais.anunciar && s.marcas.length ? 1.2 : 0); tgTela(eu);
  if (eu.sinais.anunciar && s.marcas.length) { const r = tgSerieInfo(s, eu.t); setTimeout(() => { if (TG === eu && eu.fase === "descanso") tgFalar(eu, `${s.marcas.length} ${s.marcas.length > 1 ? "marcas" : "marca"}. Primeira em ${tgFalaNum(r.primeiro)}${s.marcas.length > 1 ? ". Total " + tgFalaNum(r.tempo) : ""}`); }, 500); }
}
const TG_FOLGA = 0.2; // o som chega ao app com atraso: espera um pouco antes de fechar a série para não perder o último tiro
function tgPasso(eu) {
  if (TG !== eu || !tgAtivo()) return clearInterval(eu.relogio);
  if (!document.querySelector("#tg-caixa")) { tgParar(true); return; } // saiu da tela: guarda o que já foi feito
  const agora = eu.ctx.currentTime;
  if (eu.fase === "contagem" && agora >= eu.ate) tgProximaSerie(eu);
  else if (eu.fase === "espera" && agora >= eu.ate) tgAposEspera(eu);
  else if (eu.fase === "espera" && eu.t.bpm) { while (eu.prox && eu.prox < agora + 0.12 && eu.prox < eu.ate - 0.1) { tgSom(eu, eu.prox, 0.03, "batida"); eu.prox += 60 / eu.t.bpm; } } // contagem no ritmo
  else if (eu.fase === "comando" && eu.pronto && agora >= eu.ate) tgIniciarEtapa(eu, 0, null, eu.cmd);
  else if (eu.fase === "comando" && !eu.pronto && agora >= eu.ate + 2.5) eu.pronto = true; // a voz não respondeu
  else if (eu.fase === "descanso" && agora >= eu.ate) tgProximaSerie(eu);
  else if (eu.fase === "etapa" || eu.fase === "extra") {
    const s = eu.serie, t = eu.t;
    if (t.bpm && eu.fase === "etapa") while (eu.prox && eu.prox < agora + 0.12 && (!eu.limite || eu.prox < eu.limite - 0.05)) { tgSom(eu, eu.prox, 0.03, "batida"); eu.prox += 60 / t.bpm; }
    if (t.parar && s.marcas.length >= t.parar) return tgEncerrarSerie(eu, "marcas");
    if (t.silencio && eu.ultimaMarca && agora - eu.ultimaMarca >= t.silencio) return tgEncerrarSerie(eu, "silencio");
    if (agora - s.t0 > 600) return tgEncerrarSerie(eu, "limite"); // segurança: 10 min por série
    if (eu.fase === "extra") { if (agora >= eu.limite + t.extra + TG_FOLGA) tgEncerrarSerie(eu, "tempo"); return; }
    if (eu.etapaFim && !eu.ultimaEtapa && agora >= eu.etapaFim - 0.06) return tgIniciarEtapa(eu, eu.etapa + 1, eu.etapaFim); // emenda exata entre etapas
    if (eu.etapaFim && eu.ultimaEtapa && !eu.fimTocado && agora >= eu.etapaFim - 0.1) { eu.fimTocado = true; const dur = eu.sinais.bip === "longo" ? 0.3 : 0.12; tgSom(eu, eu.etapaFim, dur, "fim"); tgSom(eu, eu.etapaFim + dur + 0.1, dur, "fim"); }
    if (eu.etapaFim && eu.ultimaEtapa && agora >= eu.etapaFim) { if (t.extra) { eu.fase = "extra"; tgTela(eu); } else if (agora >= eu.etapaFim + TG_FOLGA) tgEncerrarSerie(eu, "tempo"); }
  }
}
function tgParar(salvar) {
  const eu = TG; if (!tgAtivo() && eu.fase !== "prep") return;
  if ((eu.fase === "etapa" || eu.fase === "extra") && eu.serie && eu.serie.marcas.length) { eu.pararPedido = true; tgEncerrarSerie(eu, "botao"); return; }
  if (salvar && eu.series && eu.series.length) return tgConcluir(eu);
  tgSoltar(eu); TG = { fase: "idle", aviso: eu.series && eu.series.length ? "" : "Sessão interrompida." }; render();
}
function tgConcluir(eu) {
  const d = tgLer(), ses = { id: "g" + Date.now().toString(36), data: new Date().toISOString(), treino: { id: eu.t.id, nome: eu.t.nome, base: eu.t.base || (eu.t.padrao ? eu.t.id : "") }, captacao: eu.t.captacao, semMic: !!eu.semMic, bpm: eu.t.bpm || 0, etapas: eu.t.etapas, series: eu.series.map((s) => ({ marcas: s.marcas, cmds: s.cmds, dur: s.dur, fim: s.fim, batidas: s.batidas })) };
  const R = tgAnalise(ses);
  if (eu.sinais.comentar && eu.series.length > 1 && R.melhor) setTimeout(() => tgFalar(eu, `Treino concluído. Melhor série: ${R.melhor.n}, com ${tgFalaNum(R.melhor.v)}. Pior: ${R.pior.n}, com ${tgFalaNum(R.pior.v)}.`).then(() => tgSoltar(eu)), 900);
  else if (eu.sinais.voz && eu.series.length) setTimeout(() => tgFalar(eu, "Treino concluído").then(() => tgSoltar(eu)), 900);
  else setTimeout(() => tgSoltar(eu), 1500);
  clearInterval(eu.relogio); eu.fase = "fim";
  d.sessoes.unshift(ses); d.sessoes = d.sessoes.slice(0, 120); const ok = tgGravar(d);
  TG = { fase: "resultado", id: ses.id, novo: true, erro: ok ? "" : "Não foi possível guardar neste aparelho (memória cheia)." , ses: ok ? null : ses }; render();
}
// ---------- análise ----------
function tgSerieInfo(s, t) {
  const m = s.marcas, dentro = m.filter((x) => !x.f), r = { marcas: m.length, primeiro: m.length ? m[0].te : null, tempo: m.length ? m[m.length - 1].t : null, splits: m.slice(1).map((x, i) => x.t - m[i].t), fora: m.length - dentro.length };
  r.etapas = (t.etapas || []).map((e, i) => { const me = m.filter((x) => x.e === i); return { cmd: (s.cmds || [])[i] || e.cmd, n: me.length, primeiro: me.length ? me[0].te : null }; });
  if (s.batidas && s.batidas.length && m.length) { const dv = m.map((x) => Math.min(...s.batidas.map((b) => Math.abs(b - x.t)))); r.ritmo = dv.reduce((a, b) => a + b, 0) / dv.length; }
  return r;
}
function tgAnalise(ses) {
  const info = ses.series.map((s) => tgSerieInfo(s, ses));
  const umTiro = info.every((r) => r.marcas <= 1), chave = umTiro ? "primeiro" : "tempo";
  const val = info.map((r, i) => ({ n: i + 1, v: r[chave], m: r.marcas })).filter((x) => x.v !== null);
  let melhor = null, pior = null;
  if (val.length > 1) {
    const maxM = Math.max(...val.map((x) => x.m)), cheias = val.filter((x) => x.m === maxM), base = cheias.length > 1 ? cheias : val;
    melhor = base.reduce((a, b) => (b.v < a.v ? b : a)); pior = val.reduce((a, b) => (b.m < a.m || (b.m === a.m && b.v > a.v) ? b : a));
    if (melhor.n === pior.n) pior = null;
    if (!pior) { melhor = null; }
  }
  const prims = info.map((r) => r.primeiro).filter((x) => x !== null), media = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const rit = info.map((r) => r.ritmo).filter((x) => x !== undefined);
  return { info, chave, melhor, pior, media1: media(prims), melhor1: prims.length ? Math.min(...prims) : null, marcas: info.reduce((a, r) => a + r.marcas, 0), ritmo: media(rit), dp: prims.length > 2 ? Math.sqrt(media(prims.map((p) => (p - media(prims)) ** 2))) : null };
}
function tgTexto(ses) {
  const R = tgAnalise(ses), L = [`Treino guiado · ${ses.treino.nome} · ${new Date(ses.data).toLocaleDateString("pt-BR")} ${new Date(ses.data).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`];
  L.push(`${ses.series.length} série(s) · ${R.marcas} marca(s) · ${TG_CAPT[ses.captacao] || ""}${ses.bpm ? " · " + ses.bpm + " BPM" : ""}`);
  R.info.forEach((r, i) => L.push(`Série ${i + 1}: ${r.marcas ? r.marcas + " marca(s), 1ª em " + tgSeg(r.primeiro) + " s" + (r.marcas > 1 ? ", total " + tgSeg(r.tempo) + " s" : "") : "sem marcas"}${(ses.series[i].cmds || []).filter(Boolean).length ? " · " + ses.series[i].cmds.filter(Boolean).join(" › ") : ""}`));
  if (R.melhor) L.push(`Melhor série: ${R.melhor.n} (${tgSeg(R.melhor.v)} s)`);
  if (R.ritmo !== null && R.ritmo !== undefined) L.push(`Ritmo: desvio médio de ${tgSeg(R.ritmo)} s da batida`);
  return L.join("\n") + "\nRegistrado no Ática.";
}

// ---------- telas ----------
let TGV = { filtro: "todos", editar: null, msg: "", ver: null, sinais: false, mic: null };
function tgTela(eu) {
  const c = document.querySelector("#tg-caixa"); if (!c) return;
  const q = (x) => c.querySelector(x), t = eu.t, s = eu.serie;
  c.dataset.fase = eu.fase;
  const rot = { prep: "Preparando", contagem: "Comece em", anuncio: "Prepare-se", espera: "Atenção", comando: "Comando", etapa: "Valendo", extra: "Tempo extra", descanso: "Descanso" }[eu.fase] || "";
  q("#tg-fase").textContent = rot;
  q("#tg-serie").textContent = s ? `Série ${s.n} de ${t.series}` : `${t.series} série(s)`;
  q("#tg-etapa").textContent = eu.fase === "etapa" || eu.fase === "extra" ? (t.etapas.length > 1 ? `Etapa ${eu.etapa + 1} de ${t.etapas.length}` : "") : eu.fase === "descanso" && s ? tgResumoSerie(eu.series[eu.series.length - 1], t) : "";
  q("#tg-cmd").textContent = (eu.fase === "etapa" || eu.fase === "extra" || eu.fase === "comando") && eu.cmd ? eu.cmd : "";
  const prox = q("#tg-prox"); if (prox) prox.style.display = eu.fase === "etapa" && !eu.etapaFim && !eu.ultimaEtapa ? "" : "none";
  const enc = q("#tg-enc"); if (enc) enc.style.display = eu.fase === "etapa" || eu.fase === "extra" ? "" : "none";
  if (!eu.raf) { const loop = () => { if (TG !== eu || !tgAtivo()) { eu.raf = 0; return; } tgRelogio(eu); eu.raf = requestAnimationFrame(loop); }; eu.raf = requestAnimationFrame(loop); }
}
function tgResumoSerie(s, t) { if (!s) return ""; const r = tgSerieInfo(s, t); return r.marcas ? `Última série: ${r.marcas} marca(s) · 1ª em ${tgSeg(r.primeiro)} s${r.marcas > 1 ? " · total " + tgSeg(r.tempo) + " s" : ""}` : "Última série sem marcas"; }
function tgRelogio(eu) {
  const el = document.querySelector("#tg-tempo"); if (!el || !eu.ctx) return;
  const agora = eu.ctx.currentTime, s = eu.serie;
  if (eu.fase === "contagem" || eu.fase === "descanso" || eu.fase === "espera" || eu.fase === "comando" || eu.fase === "anuncio") el.textContent = eu.fase === "espera" || eu.fase === "comando" || eu.fase === "anuncio" ? "…" : Math.max(0, Math.ceil(eu.ate - agora));
  else if ((eu.fase === "etapa" || eu.fase === "extra") && s && s.t0) {
    const te = agora - eu.etapaT0; el.textContent = tgSeg(Math.max(0, eu.etapaFim ? Math.min(te, eu.etapaFim - eu.etapaT0) : te));
    const b = document.querySelector("#tg-barra i"); if (b) b.style.width = eu.etapaFim ? Math.min(100, (te / (eu.etapaFim - eu.etapaT0)) * 100) + "%" : "0%";
    const m = s.marcas, n = document.querySelector("#tg-n"); if (n) n.textContent = m.length;
    const u = document.querySelector("#tg-ult"); if (u) u.textContent = m.length ? tgSeg(m[m.length - 1].t) : "—";
    const sp = document.querySelector("#tg-split"); if (sp) sp.textContent = m.length > 1 ? tgSeg(m[m.length - 1].t - m[m.length - 2].t) : "—";
  } else el.textContent = "0,00";
  const nv = document.querySelector("#tg-nivel i"); if (nv && eu.ouvindo) { const lim = tgLimiar(eu); nv.style.width = Math.min(100, (eu.nivel / Math.max(lim, 0.01)) * 60) + "%"; nv.style.background = eu.nivel >= lim ? "var(--vermelho)" : "var(--verde)"; }
}
function tgCss() {
  if (document.querySelector("#tg-css")) return;
  const st = document.createElement("style"); st.id = "tg-css";
  st.textContent = `.tg-hero{border:1px solid var(--line);padding:18px;background:linear-gradient(135deg,rgba(226,182,87,.12),transparent 60%),var(--card)}
.tg-hero h3{font:700 26px/1.1 'Chakra Petch';margin:6px 0;letter-spacing:.02em;text-transform:uppercase}
.tg-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:10px;margin-top:12px}
.tg-card{position:relative;text-align:left;background:var(--card);border:1px solid var(--line);padding:14px 12px 12px;min-height:108px;color:var(--txt);display:flex;flex-direction:column;justify-content:flex-end;gap:4px;cursor:pointer}
.tg-card b{font:700 17px 'Chakra Petch'}.tg-card .pequeno{color:var(--sub)}.tg-card .tg-tag{position:absolute;left:12px;top:12px;font:600 10px 'Chakra Petch';letter-spacing:.12em;text-transform:uppercase;color:var(--ouro)}
.tg-estrela{position:absolute;right:6px;top:6px;background:none;border:0;color:var(--sub);font-size:22px;min-width:44px;min-height:44px;cursor:pointer}.tg-estrela.on{color:var(--ouro)}
.tg-seg{display:flex;border:1px solid var(--line);margin-top:8px}.tg-seg button{flex:1;min-height:46px;background:var(--bg);border:0;color:var(--sub);font:600 13px 'Chakra Petch';letter-spacing:.06em;text-transform:uppercase}.tg-seg button.on{background:rgba(226,182,87,.12);color:var(--ouro)}
.tg-etapa{display:grid;grid-template-columns:1fr 1.4fr auto;gap:8px;align-items:end;margin-top:10px}.tg-etapa label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--sub)}
.tg-etapa input,.tg-etapa select{background:var(--bg);border:1px solid var(--line);color:var(--txt);padding:12px 10px;font:inherit;min-height:48px;width:100%}
.tg-etapa .tg-rm{min-height:48px;min-width:48px;background:var(--bg);border:1px solid var(--line);color:var(--sub);font-size:18px}
.tg-linha2{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.tg-linha2 .btn{flex:1;min-width:140px}
#tg-caixa{text-align:center}#tg-caixa[data-fase="etapa"]{border-color:var(--verde)}#tg-caixa[data-fase="espera"],#tg-caixa[data-fase="anuncio"],#tg-caixa[data-fase="comando"]{border-color:var(--amarelo)}#tg-caixa[data-fase="extra"]{border-color:var(--vermelho)}
#tg-cmd{font:700 34px/1.1 'Chakra Petch';color:var(--ouro);min-height:38px;text-transform:uppercase;letter-spacing:.04em}
#tg-barra{height:6px;background:var(--card2);margin:8px 0}#tg-barra i{display:block;height:100%;width:0;background:var(--verde)}
#tg-nivel{height:6px;background:var(--card2);margin-top:10px}#tg-nivel i{display:block;height:100%;width:0;background:var(--verde);transition:width .08s}
.tg-marcar{width:100%;min-height:96px;font-size:24px;margin-top:12px}
#tg-flash{position:fixed;inset:0;pointer-events:none;z-index:9999;opacity:0}
.tg-flash-comando{animation:tgFlash .45s ease-out;background:rgba(226,182,87,.3)}.tg-flash-inicio{animation:tgFlash .45s ease-out;background:rgba(46,204,113,.35)}.tg-flash-fim{animation:tgFlash .6s ease-out;background:rgba(231,76,60,.35)}
@keyframes tgFlash{from{opacity:1}to{opacity:0}}
.tg-tab{width:100%;border-collapse:collapse;margin-top:10px;font-size:14px}.tg-tab th,.tg-tab td{padding:9px 6px;border-bottom:1px solid var(--line);text-align:left;font-variant-numeric:tabular-nums}.tg-tab th{font:600 10px 'Chakra Petch';letter-spacing:.12em;text-transform:uppercase;color:var(--sub)}
.tg-tab tr.tg-melhor td{color:var(--verde)}.tg-tab tr.tg-pior td{color:var(--vermelho)}
.tg-det{margin-top:12px;border-top:1px solid var(--line);padding-top:6px}.tg-det summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}
@media (max-width:420px){.tg-etapa{grid-template-columns:1fr 1fr auto}.ip-tempo{font-size:56px}}`;
  document.head.appendChild(st);
}
function renderTreino(c) {
  tgCss();
  if (tgAtivo() || TG.fase === "prep") return tgTelaRodando(c);
  if (TG.fase === "resultado" || TGV.ver) return tgTelaResultado(c);
  if (TGV.editar) return tgTelaEditar(c);
  return tgTelaInicio(c);
}
function tgTelaInicio(c) {
  const d = tgLer(), todos = tgTodos(d), q = (x) => c.querySelector(x), F = TGV.filtro;
  const lista = todos.filter((t) => F === "todos" || (F === "favoritos" && d.fav.includes(t.id)) || (F === "meus" && t.meu) || (F === "seco" && t.tipo !== "estande") || (F === "estande" && t.tipo !== "seco"));
  const dest = todos.find((t) => t.id === (d.ultimo || "seco")) || todos[0];
  const ult = d.sessoes.slice(0, 12), totS = d.sessoes.reduce((a, s) => a + s.series.length, 0);
  const rec = {}; d.sessoes.forEach((s) => { const R = tgAnalise(s), k = s.treino.nome; if (R.melhor1 !== null && (!rec[k] || R.melhor1 < rec[k].v)) rec[k] = { v: R.melhor1, data: s.data }; });
  c.innerHTML = maisTopo("Treino guiado <span class=\"etiqueta at\">beta</span>", "Séries com tempo, comandos por voz, ritmo e parada automática.") +
    `${TG.erro || TG.aviso ? `<div class="aviso ${TG.erro ? "critico" : "info"}"><span class="pequeno">${esc(TG.erro || TG.aviso)}</span></div>` : ""}
    <div class="tg-hero"><div class="rotulo">${d.ultimo ? "Continuar de onde parou" : "Sugestão para começar"}</div><h3>${esc(dest.nome)}</h3><div class="pequeno">${esc(tgResumo(dest))} · ${TG_CAPT[dest.captacao]}</div>
      <div class="tg-linha2"><button class="btn" id="tg-hero-ir">Configurar e iniciar</button></div></div>
    <div class="card" style="margin-top:14px"><div class="rotulo">Modos de treino</div>
      <div class="chips" style="margin-top:10px">${[["todos", "Todos"], ["favoritos", "Favoritos"], ["meus", "Meus"], ["seco", "A seco"], ["estande", "Estande"]].map(([k, l]) => `<button class="chip${F === k ? " ativo" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
      ${lista.length ? `<div class="tg-grade">${lista.map((t) => `<div class="tg-card" role="button" tabindex="0" data-t="${esc(t.id)}"><span class="tg-tag">${t.meu ? "Meu treino" : t.tipo === "seco" ? "A seco" : t.tipo === "estande" ? "Estande" : "Seco ou estande"}</span><button class="tg-estrela${d.fav.includes(t.id) ? " on" : ""}" data-fav="${esc(t.id)}" aria-label="Favorito">${d.fav.includes(t.id) ? "★" : "☆"}</button><b>${esc(t.nome)}</b><span class="pequeno">${esc(tgResumo(t))}</span></div>`).join("")}</div>` : `<div class="vazio">${F === "favoritos" ? "Toque na estrela de um treino para marcar como favorito." : F === "meus" ? "Você ainda não salvou um treino seu. Abra um modo, ajuste e toque em “Salvar como novo treino”." : "Nenhum treino neste filtro."}</div>`}
      <button class="btn sec" id="tg-criar" style="margin-top:12px;width:100%">+ Criar treino do zero</button></div>
    <div class="card" style="margin-top:14px"><div class="rotulo">Histórico</div>
      <div class="dados-caca"><div><span>Sessões</span><b>${d.sessoes.length}</b></div><div><span>Séries</span><b>${totS}</b></div></div>
      ${Object.keys(rec).length ? `<h3 class="sec-tit" style="margin-top:14px">Recordes de primeiro tiro</h3><div class="lista">${Object.entries(rec).slice(0, 8).map(([k, r]) => `<div class="linha"><div><div class="t">${esc(k)}</div><div class="pequeno">${br(r.data)}</div></div><b>${tgSeg(r.v)} s</b></div>`).join("")}</div>` : ""}
      ${ult.length ? `<h3 class="sec-tit" style="margin-top:14px">Últimas sessões</h3><div class="lista">${ult.map((s) => { const R = tgAnalise(s); return `<button class="linha" data-ver="${s.id}" style="width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;cursor:pointer"><div><div class="t">${esc(s.treino.nome)}</div><div class="pequeno">${new Date(s.data).toLocaleDateString("pt-BR")} · ${s.series.length} série(s) · ${R.marcas} marca(s)</div></div><span class="pequeno">${R.melhor1 !== null ? "1º " + tgSeg(R.melhor1) + " s" : "—"} ›</span></button>`; }).join("")}</div>` : `<div class="vazio" style="margin-top:10px">Ao encerrar uma sessão, ela aparece aqui com o tempo de cada marca.</div>`}</div>
    <p class="pequeno" style="margin-top:14px">Os treinos e o histórico ficam guardados neste aparelho. Para tiro real, só em estande e com as regras do clube.</p>`;
  c.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { TGV.filtro = b.dataset.f; render(); });
  const abrir = (id) => { const t = tgTodos(tgLer()).find((x) => x.id === id); if (t) { TGV.editar = JSON.parse(JSON.stringify(t)); TGV.msg = ""; TG = { fase: "idle" }; render(); window.scrollTo(0, 0); } };
  c.querySelectorAll(".tg-card").forEach((b) => { b.onclick = (ev) => { if (ev.target.closest("[data-fav]")) return; abrir(b.dataset.t); }; b.onkeydown = (ev) => { if (ev.key === "Enter") abrir(b.dataset.t); }; });
  c.querySelectorAll("[data-fav]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); const d2 = tgLer(), id = b.dataset.fav; d2.fav = d2.fav.includes(id) ? d2.fav.filter((x) => x !== id) : [...d2.fav, id]; tgGravar(d2); render(); });
  c.querySelectorAll("[data-ver]").forEach((b) => b.onclick = () => { TGV.ver = b.dataset.ver; TG = { fase: "idle" }; render(); window.scrollTo(0, 0); });
  q("#tg-hero-ir").onclick = () => abrir(dest.id);
  q("#tg-criar").onclick = () => { TGV.editar = tgNormal({ id: "", base: "livre", nome: "Meu treino", desc: "", tipo: "ambos", captacao: "seco", series: 3, descanso: 5, inicio: "fixa", espera: 3, etapas: [{ dur: 3, cmd: "" }], meu: true, novo: true }); TGV.msg = ""; TG = { fase: "idle" }; render(); window.scrollTo(0, 0); };
}
function tgCampo(rot, id, v, lim, passo, ajuda) { return `<label>${rot}<input id="${id}" type="number" inputmode="decimal" min="${lim[0]}" max="${lim[1]}" step="${passo}" value="${v}">${ajuda ? `<span class="pequeno">${ajuda}</span>` : ""}</label>`; }
function tgTelaEditar(c) {
  const t = TGV.editar, d = tgLer(), S = d.sinais, q = (x) => c.querySelector(x), seco = t.captacao === "seco";
  const durTot = t.etapas.reduce((a, e) => a + e.dur, 0), temSorteio = t.etapas.some((e) => e.cmd === "*");
  c.innerHTML = `<button class="voltar-hub" id="tg-voltar">‹ Treino guiado</button>` + maisTopo(esc(t.nome) + (t.meu ? ' <span class="etiqueta ok">meu</span>' : ""), esc(t.desc || "Ajuste e toque em Iniciar.")) +
    `<div class="card"><div class="rotulo">Cronômetro</div>
      <div class="tg-seg" id="tg-capt">${Object.entries(TG_CAPT).map(([k, l]) => `<button data-c="${k}" class="${t.captacao === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <p class="pequeno" style="margin:8px 0 0">${t.captacao === "seco" ? "Ouve o clique do gatilho pelo microfone. Arma descarregada." : t.captacao === "estande" ? "Ouve os disparos no estande pelo microfone." : "Sem microfone: toque em Marcar a cada evento."}</p>
      <div class="caca-campos">${t.meu ? `<label>Nome do treino<input id="tg-nome" maxlength="40" value="${esc(t.nome)}"></label>` : ""}
        ${tgCampo("Séries", "tg-series", t.series, TG_LIM.series, 1)}${tgCampo("Descanso entre séries (s)", "tg-desc", t.descanso, TG_LIM.descanso, 1)}
        <label>Início da série<select id="tg-inicio"><option value="aleatoria"${t.inicio === "aleatoria" ? " selected" : ""}>Espera aleatória</option><option value="fixa"${t.inicio === "fixa" ? " selected" : ""}>Espera fixa</option></select></label>
        ${t.inicio === "fixa" ? tgCampo("Espera antes do bip (s)", "tg-espera", t.espera, TG_LIM.espera, 0.5) : tgCampo("Espera mínima (s)", "tg-dmin", t.dmin, TG_LIM.dmin, 0.5) + tgCampo("Espera máxima (s)", "tg-dmax", t.dmax, TG_LIM.dmax, 0.5)}</div></div>
    <div class="card" style="margin-top:14px"><div class="rotulo">Etapas da série</div>
      <p class="pequeno" style="margin:6px 0 0">Cada etapa começa com um bip e, se quiser, um comando falado. Tempo 0 = sem limite (encerra pelo botão, pelo silêncio ou pelo número de marcas).</p>
      <div id="tg-etapas">${t.etapas.map((e, i) => `<div class="tg-etapa"><label>Etapa ${i + 1} (s)<input type="number" inputmode="decimal" min="0" max="120" step="0.5" data-dur="${i}" value="${e.dur}"></label><label>Comando<select data-cmd="${i}">${TG_CMDS.map(([k, l]) => `<option value="${esc(k)}"${k === e.cmd ? " selected" : ""}>${l}</option>`).join("")}</select></label><button class="tg-rm" data-rm="${i}" aria-label="Remover etapa"${t.etapas.length < 2 ? " disabled" : ""}>×</button></div>`).join("")}</div>
      ${temSorteio ? `<div class="caca-campos"><label>Comandos sorteados (separe por vírgula)<input id="tg-sorteio" maxlength="120" value="${esc(t.sorteio || "Alvo 1, Alvo 2, Alvo 3")}"></label></div>` : ""}
      <div class="tg-linha2"><button class="btn sec" id="tg-add"${t.etapas.length >= TG_LIM.etapas ? " disabled" : ""}>+ Adicionar etapa</button><button class="btn sec" data-seq="mista">Sequência mista</button><button class="btn sec" data-seq="recarga">Carga e recarga</button></div>
      <p class="pequeno" style="margin:8px 0 0">${t.etapas.length} etapa(s) · ${t.etapas.some((e) => !e.dur) ? "sem limite" : tgSeg(durTot) + " s por série"}</p></div>
    <div class="card" style="margin-top:14px"><div class="rotulo">Ritmo e parada automática</div>
      <div class="caca-campos">${tgCampo("Ritmo (BPM)", "tg-bpm", t.bpm, TG_LIM.bpm, 5, "Metrônomo durante a série. 0 desliga.")}${tgCampo("Parar após N marcas", "tg-parar", t.parar, TG_LIM.parar, 1)}
        ${tgCampo("Encerrar por silêncio (s)", "tg-sil", t.silencio, TG_LIM.silencio, 0.5, "Conta depois da primeira marca.")}${tgCampo("Tempo extra (s)", "tg-extra", t.extra, TG_LIM.extra, 0.5, "Registra marcas depois do limite, como fora do tempo.")}</div>
      <p class="pequeno" style="margin:8px 0 0">Use zero para desativar.</p></div>
    ${t.captacao !== "manual" ? `<div class="card" style="margin-top:14px"><div class="rotulo">Microfone</div>
      <div class="caca-campos"><label><span>Sensibilidade: <b id="tg-sens-v">${S.sens}</b> de 10</span><input id="tg-sens" type="range" min="1" max="10" step="1" value="${S.sens}"></label></div>
      <div id="tg-nivel" style="margin-top:12px"><i></i></div><div class="pequeno" id="tg-mic-msg" style="margin-top:6px">${TGV.mic ? "Faça o barulho do treino: a barra fica vermelha quando conta como marca." : "Teste antes: veja se o clique ou o disparo passa do limite."}</div>
      <button class="btn sec" id="tg-mic" style="margin-top:10px;width:100%">${TGV.mic ? "Parar teste" : "Testar microfone"}</button></div>` : ""}
    <details class="card tg-det" style="margin-top:14px"${TGV.sinais ? " open" : ""} id="tg-sinais"><summary>Sinais e voz <span class="pequeno" style="margin-left:8px">(valem para todos os treinos)</span></summary>
      <div class="caca-campos"><label>Contagem antes do treino<select id="tg-cont">${[0, 3, 5, 10].map((n) => `<option value="${n}"${+S.contagem === n ? " selected" : ""}>${n ? n + " segundos" : "Sem contagem"}</option>`).join("")}</select></label>
        <label>Bip de início e fim<select id="tg-bip"><option value="curto"${S.bip === "curto" ? " selected" : ""}>Curto · 0,10 s (resposta mais rápida)</option><option value="longo"${S.bip === "longo" ? " selected" : ""}>Longo · 0,30 s (timer de estande)</option></select></label>
        <label>Som do bip<select id="tg-som"><option value="estande"${S.som === "estande" ? " selected" : ""}>Estande</option><option value="suave"${S.som === "suave" ? " selected" : ""}>Suave</option><option value="grave"${S.som === "grave" ? " selected" : ""}>Grave</option></select></label>
        <label><span>Volume: <b id="tg-vol-v">${S.volume}%</b></span><input id="tg-vol" type="range" min="0" max="100" step="5" value="${S.volume}"></label></div>
      ${[["voz", "Guia por voz", "Anuncia a série e fala o comando de cada etapa."], ["anunciar", "Anunciar tempos", "No descanso, para não atrapalhar a escuta."], ["comentar", "Comentar melhor e pior", "No fim do treino."], ["regressiva", "Contagem regressiva", "Toques nos 3 segundos finais da etapa. No seco, um clique bem em cima do toque pode não ser contado."], ["visual", "Aviso visual", "A tela pisca na mudança de etapa."], ["vibrar", "Vibração", "Celular vibra no início e no fim (Android)."]].map(([k, l, a]) => `<label class="caca-check"><input type="checkbox" data-s="${k}"${S[k] ? " checked" : ""}> <span><b>${l}</b><br><span class="pequeno">${a}</span></span></label>`).join("")}
      <button class="btn sec" id="tg-testar" style="margin-top:12px;width:100%">Testar sinais</button></details>
    ${seco ? `<div class="aviso critico" style="margin-top:14px"><b>Segurança primeiro</b><span class="pequeno">Arma descarregada e conferida duas vezes, sem munição no ambiente, apontada para uma direção segura.</span></div>` : ""}
    <div class="card" style="margin-top:14px">${seco ? `<label class="caca-check" style="margin-top:0"><input type="checkbox" id="tg-ok"> Conferi: a arma está descarregada e não há munição no ambiente.</label>` : ""}
      <button class="btn ip-parar" id="tg-ini">Iniciar treino</button><div class="msg ${TGV.msg && TGV.msg[0] === "!" ? "erro" : "ok"}" id="tg-msg">${esc(TGV.msg.replace(/^!/, ""))}</div>
      <div class="tg-linha2"><button class="btn sec" id="tg-salvar-novo">Salvar como novo treino</button>${t.meu && !t.novo ? `<button class="btn sec" id="tg-salvar">Salvar alterações</button><button class="btn sec" id="tg-excluir">Excluir</button>` : ""}${t.padrao ? `<button class="btn sec" id="tg-padrao">Restaurar padrão</button>` : ""}</div></div>`;
  const ler = () => {
    const n = Object.assign({}, t), v = (id, k, lim) => { const el = q("#" + id); if (el) n[k] = tgNum(el.value, lim, t[k]); };
    v("tg-series", "series", TG_LIM.series); n.series = Math.round(n.series); v("tg-desc", "descanso", TG_LIM.descanso); v("tg-espera", "espera", TG_LIM.espera); v("tg-dmin", "dmin", TG_LIM.dmin); v("tg-dmax", "dmax", TG_LIM.dmax);
    v("tg-bpm", "bpm", TG_LIM.bpm); v("tg-parar", "parar", TG_LIM.parar); n.parar = Math.round(n.parar); v("tg-sil", "silencio", TG_LIM.silencio); v("tg-extra", "extra", TG_LIM.extra);
    if (q("#tg-inicio")) n.inicio = q("#tg-inicio").value; if (n.dmax < n.dmin) n.dmax = n.dmin;
    if (q("#tg-nome")) n.nome = q("#tg-nome").value.trim().slice(0, 40) || "Meu treino";
    if (q("#tg-sorteio")) n.sorteio = q("#tg-sorteio").value.slice(0, 120);
    n.etapas = t.etapas.map((e, i) => ({ dur: tgNum((q(`[data-dur="${i}"]`) || {}).value, TG_LIM.dur, e.dur), cmd: (q(`[data-cmd="${i}"]`) || {}).value ?? e.cmd }));
    return n;
  };
  const lerSinais = () => { const d2 = tgLer(); const s = d2.sinais; if (q("#tg-cont")) { s.contagem = +q("#tg-cont").value; s.bip = q("#tg-bip").value; s.som = q("#tg-som").value; s.volume = +q("#tg-vol").value; } if (q("#tg-sens")) s.sens = +q("#tg-sens").value; c.querySelectorAll("[data-s]").forEach((b) => s[b.dataset.s] = b.checked); tgGravar(d2); return s; };
  const refaz = () => { TGV.editar = ler(); TGV.sinais = q("#tg-sinais").open; lerSinais(); render(); };
  q("#tg-voltar").onclick = () => { tgMicParar(); TGV.editar = null; TGV.msg = ""; render(); };
  c.querySelectorAll("#tg-capt button").forEach((b) => b.onclick = () => { tgMicParar(); TGV.editar = Object.assign(ler(), { captacao: b.dataset.c }); TGV.sinais = q("#tg-sinais").open; render(); });
  q("#tg-inicio").onchange = refaz;
  c.querySelectorAll("[data-cmd]").forEach((s) => s.onchange = () => { if (s.value === "*" || t.etapas.some((e) => e.cmd === "*")) refaz(); });
  c.querySelectorAll("[data-dur]").forEach((i) => i.onchange = () => { TGV.editar = ler(); });
  c.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => { const n = ler(); n.etapas.splice(+b.dataset.rm, 1); TGV.editar = n; TGV.sinais = q("#tg-sinais").open; render(); });
  q("#tg-add").onclick = () => { const n = ler(); if (n.etapas.length < TG_LIM.etapas) n.etapas.push({ dur: 3, cmd: "" }); TGV.editar = n; TGV.sinais = q("#tg-sinais").open; render(); };
  c.querySelectorAll("[data-seq]").forEach((b) => b.onclick = () => { const n = ler(); n.etapas = JSON.parse(JSON.stringify(TG_SEQ[b.dataset.seq])); TGV.editar = n; TGV.sinais = q("#tg-sinais").open; render(); });
  q("#tg-sinais").ontoggle = () => { TGV.sinais = q("#tg-sinais").open; };
  ["#tg-cont", "#tg-bip", "#tg-som"].forEach((s) => { const el = q(s); if (el) el.onchange = lerSinais; });
  c.querySelectorAll("[data-s]").forEach((b) => b.onchange = lerSinais);
  if (q("#tg-vol")) q("#tg-vol").oninput = () => { q("#tg-vol-v").textContent = q("#tg-vol").value + "%"; lerSinais(); };
  if (q("#tg-sens")) q("#tg-sens").oninput = () => { q("#tg-sens-v").textContent = q("#tg-sens").value; lerSinais(); if (TGV.mic) TGV.mic.sens = +q("#tg-sens").value; };
  if (q("#tg-mic")) q("#tg-mic").onclick = () => { if (TGV.mic) { tgMicParar(); render(); } else tgMicTestar(c, ler()); };
  q("#tg-testar").onclick = () => { const s = lerSinais(), eu = { ctx: ipscDestravarSom(), sinais: s, calar: [], batidas: [] }; if (!eu.ctx) return; const t0 = eu.ctx.currentTime + 0.1, dur = s.bip === "longo" ? 0.3 : 0.1; tgSom(eu, t0, dur, "inicio"); [1, 2, 3].forEach((k) => tgSom(eu, t0 + 0.4 + k * 0.5, 0.05, "conta")); tgSom(eu, t0 + 2.4, dur, "fim"); tgSom(eu, t0 + 2.5 + dur, dur, "fim"); setTimeout(() => tgFalar(eu, "Saque", true), 3200); setTimeout(() => { try { eu.ctx.close(); } catch (e) {} }, 6000); };
  q("#tg-ini").onclick = () => {
    const m = q("#tg-msg"); if (seco && !q("#tg-ok").checked) { m.className = "msg erro"; m.textContent = "Marque a conferência de segurança para começar."; return; }
    tgMicParar(); const n = tgNormal(ler()); lerSinais(); const d2 = tgLer(); d2.ultimo = n.id || d2.ultimo; if (n.padrao) d2.ajustes[n.id] = { captacao: n.captacao, series: n.series, descanso: n.descanso, inicio: n.inicio, espera: n.espera, dmin: n.dmin, dmax: n.dmax, etapas: n.etapas, sorteio: n.sorteio, bpm: n.bpm, parar: n.parar, silencio: n.silencio, extra: n.extra };
    tgGravar(d2); TGV.editar = n; TGV.msg = ""; usoReg("tela", "treino guiado", n.base || n.id); tgIniciar(n); window.scrollTo(0, 0);
  };
  const salvarMeu = (novo) => { const n = tgNormal(ler()), d2 = tgLer(); if (novo) { if (d2.meus.length >= 40) { TGV.msg = "!Você já tem 40 treinos salvos. Exclua algum para salvar outro."; render(); return; } n.id = "m" + Date.now().toString(36); n.base = n.base || (t.padrao ? t.id : "livre"); if (!t.meu) n.nome = (t.nome + " (meu)").slice(0, 40); delete n.padrao; n.meu = true; delete n.novo; d2.meus.unshift(n); } else { const i = d2.meus.findIndex((x) => x.id === n.id); if (i >= 0) d2.meus[i] = n; }
    tgGravar(d2); TGV.editar = Object.assign({}, n, { meu: true }); TGV.msg = novo ? "Treino salvo em “Meus”." : "Alterações salvas."; render(); };
  q("#tg-salvar-novo").onclick = () => salvarMeu(true);
  if (q("#tg-salvar")) q("#tg-salvar").onclick = () => salvarMeu(false);
  if (q("#tg-excluir")) q("#tg-excluir").onclick = async () => { const ok = NATIVO && NATIVO.confirmar ? await NATIVO.confirmar("Excluir o treino “" + t.nome + "”?\n\nO histórico das sessões continua guardado.", "Excluir", "Cancelar") : confirm("Excluir o treino “" + t.nome + "”? O histórico das sessões continua guardado."); if (!ok) return; const d2 = tgLer(); d2.meus = d2.meus.filter((x) => x.id !== t.id); d2.fav = d2.fav.filter((x) => x !== t.id); tgGravar(d2); TGV.editar = null; TGV.msg = ""; render(); };
  if (q("#tg-padrao")) q("#tg-padrao").onclick = () => { const d2 = tgLer(); delete d2.ajustes[t.id]; tgGravar(d2); TGV.editar = tgNormal(Object.assign({}, TG_PADRAO.find((p) => p.id === t.id), { padrao: true })); TGV.msg = "Padrão restaurado."; render(); };
}
// teste do microfone na tela de configuração (mesma régua do treino)
async function tgMicTestar(c, t) {
  const s = tgLer().sinais, eu = TGV.mic = { t, sinais: s, sens: s.sens, ruido: 0.01, nivel: 0, cont: 0 };
  render();
  try {
    eu.ctx = ipscDestravarSom(); if (!eu.ctx) throw new Error("som");
    eu.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (TGV.mic !== eu) { eu.stream.getTracks().forEach((x) => x.stop()); return; }
    const src = eu.ctx.createMediaStreamSource(eu.stream), proc = eu.proc = eu.ctx.createScriptProcessor(512, 1, 1), mudo = eu.ctx.createGain(); mudo.gain.value = 0; src.connect(proc); proc.connect(mudo); mudo.connect(eu.ctx.destination);
    let ult = 0; proc.onaudioprocess = (ev) => { const b = ev.inputBuffer.getChannelData(0); let p = 0; for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); if (v > p) p = v; } eu.nivel = Math.max(p, eu.nivel * 0.85); eu.sinais.sens = eu.sens; const lim = tgLimiar(eu); if (p >= lim && eu.ctx.currentTime - ult > 0.15) { ult = eu.ctx.currentTime; eu.cont++; } else if (p < lim) eu.ruido = Math.max(0.004, Math.max(p, eu.ruido * 0.97)); };
    const loop = () => { if (TGV.mic !== eu) return; const nv = document.querySelector("#tg-nivel i"), m = document.querySelector("#tg-mic-msg"); if (!nv) { tgMicParar(); return; } const lim = tgLimiar(eu); nv.style.width = Math.min(100, (eu.nivel / Math.max(lim, 0.01)) * 60) + "%"; nv.style.background = eu.nivel >= lim ? "var(--vermelho)" : "var(--verde)"; if (m) m.textContent = `Marcas no teste: ${eu.cont}. A barra fica vermelha quando o som conta como marca.`; eu.raf = requestAnimationFrame(loop); };
    loop();
  } catch (e) { tgMicParar(); const m = c.querySelector("#tg-mic-msg"); if (m) { m.className = "pequeno cr"; m.textContent = "Microfone não liberado. Libere o microfone nas permissões do navegador ou do app, ou use o modo Manual."; } }
}
function tgMicParar() { const eu = TGV.mic; if (!eu) return; TGV.mic = null; cancelAnimationFrame(eu.raf); try { if (eu.proc) eu.proc.onaudioprocess = null; } catch (e) {} try { if (eu.stream) eu.stream.getTracks().forEach((x) => x.stop()); } catch (e) {} try { if (eu.ctx) eu.ctx.close(); } catch (e) {} }
function tgTelaRodando(c) {
  const eu = TG, t = eu.t, q = (x) => c.querySelector(x);
  c.innerHTML = maisTopo(esc(t.nome), esc(tgResumo(t)) + " · " + TG_CAPT[t.captacao]) +
    `<div id="tg-flash"></div><div class="card" id="tg-caixa" data-fase="${eu.fase}"><div class="rotulo" id="tg-fase">${eu.fase === "prep" ? "Preparando" : ""}</div><div class="pequeno" id="tg-serie"></div>
      <div id="tg-cmd"></div><div class="ip-tempo" id="tg-tempo">0,00</div><div id="tg-barra"><i></i></div><div class="pequeno" id="tg-etapa"></div>
      <div class="dados-caca"><div><span>Marcas</span><b id="tg-n">0</b></div><div><span>Última</span><b id="tg-ult">—</b></div><div><span>Intervalo</span><b id="tg-split">—</b></div></div>
      ${eu.ouvindo ? `<div id="tg-nivel"><i></i></div>` : ""}${eu.semMic ? `<p class="pequeno at" style="margin:8px 0 0">Microfone não liberado: siga no modo Manual, tocando em Marcar.</p>` : ""}
      ${t.captacao === "manual" ? `<button class="btn tg-marcar" id="tg-marcar">Marcar</button>` : ""}
      <div class="tg-linha2"><button class="btn sec" id="tg-prox" style="display:none">Próxima etapa</button><button class="btn sec" id="tg-enc" style="display:none">Encerrar série</button></div>
      <button class="btn ip-parar" id="tg-parar" style="background:var(--card2);color:var(--txt);border:1px solid var(--line)">Parar treino</button></div>
    <p class="pequeno" style="margin-top:12px">Deixe o celular perto e a tela ligada. Os bipes e a voz não contam como marca.</p>`;
  if (q("#tg-marcar")) q("#tg-marcar").onpointerdown = (ev) => { ev.preventDefault(); if (eu.ctx) tgMarcar(eu, eu.ctx.currentTime, 0.05); };
  q("#tg-prox").onclick = () => { if (eu.fase === "etapa" && !eu.ultimaEtapa) tgIniciarEtapa(eu, eu.etapa + 1); };
  q("#tg-enc").onclick = () => { if (eu.fase === "etapa" || eu.fase === "extra") tgEncerrarSerie(eu, "botao"); };
  q("#tg-parar").onclick = () => tgParar(true);
  if (eu.fase !== "prep") { cancelAnimationFrame(eu.raf); eu.raf = 0; tgTela(eu); }
}
function tgTelaResultado(c) {
  const d = tgLer(), id = TG.fase === "resultado" ? TG.id : TGV.ver, ses = (TG.fase === "resultado" && TG.ses) || d.sessoes.find((s) => s.id === id), q = (x) => c.querySelector(x);
  const voltar = () => { TG = { fase: "idle" }; TGV.ver = null; render(); };
  if (!ses) { TG = { fase: "idle" }; TGV.ver = null; return tgTelaInicio(c); }
  const R = tgAnalise(ses), multi = ses.etapas.length > 1;
  c.innerHTML = `<button class="voltar-hub" id="tg-voltar">‹ Treino guiado</button>` + maisTopo(esc(ses.treino.nome), new Date(ses.data).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " · " + (TG_CAPT[ses.captacao] || "")) +
    `${TG.erro ? `<div class="aviso critico"><span class="pequeno">${esc(TG.erro)}</span></div>` : TG.novo ? `<div class="aviso ok"><b>Sessão guardada</b><span class="pequeno">Está no histórico do Treino guiado.</span></div>` : ""}
    ${ses.semMic ? `<div class="aviso info"><span class="pequeno">Esta sessão foi feita sem microfone (marcas por toque).</span></div>` : ""}
    <div class="card"><div class="rotulo">Resumo</div>
      <div class="dados-caca"><div><span>Séries</span><b>${ses.series.length}</b></div><div><span>Marcas</span><b>${R.marcas}</b></div><div><span>Melhor 1ª marca</span><b>${tgSeg(R.melhor1)}${R.melhor1 !== null ? " s" : ""}</b></div><div><span>Média 1ª marca</span><b>${tgSeg(R.media1)}${R.media1 !== null ? " s" : ""}</b>${R.dp !== null ? `<em>variação ±${tgSeg(R.dp)} s</em>` : ""}</div>${R.ritmo !== null && R.ritmo !== undefined ? `<div><span>Ritmo</span><b>±${tgSeg(R.ritmo)} s</b><em>desvio médio da batida</em></div>` : ""}</div>
      ${R.melhor ? `<p style="margin:12px 0 0">Melhor série: <b class="ok">${R.melhor.n}</b> (${tgSeg(R.melhor.v)} s) · pior: <b class="cr">${R.pior.n}</b> (${tgSeg(R.pior.v)} s)${R.chave === "tempo" ? " — pelo tempo total, com o maior número de marcas" : " — pela primeira marca"}.</p>` : ""}
      ${!R.marcas ? `<p class="pequeno at" style="margin:12px 0 0">Nenhuma marca registrada. ${ses.captacao === "manual" ? "No modo Manual, toque em Marcar a cada evento." : "Aumente a sensibilidade, aproxime o celular ou teste o microfone antes."}</p>` : ""}</div>
    <div class="card" style="margin-top:14px"><div class="rotulo">Séries</div>
      <table class="tg-tab"><thead><tr><th>#</th><th>Marcas</th><th>1ª</th><th>Total</th><th>Fim</th></tr></thead><tbody>${R.info.map((r, i) => `<tr class="${R.melhor && R.melhor.n === i + 1 ? "tg-melhor" : R.pior && R.pior.n === i + 1 ? "tg-pior" : ""}"><td>${i + 1}</td><td>${r.marcas}${r.fora ? ` <span class="pequeno at">(${r.fora} fora)</span>` : ""}</td><td>${tgSeg(r.primeiro)}</td><td>${tgSeg(r.tempo)}</td><td class="pequeno">${{ tempo: "tempo", marcas: "nº de marcas", silencio: "silêncio", botao: "botão", limite: "limite" }[ses.series[i].fim] || ""}</td></tr>`).join("")}</tbody></table>
      ${R.info.map((r, i) => r.marcas > 1 || multi || (ses.series[i].cmds || []).some(Boolean) ? `<details class="tg-det"><summary>Série ${i + 1}: detalhes</summary>
        ${multi || (ses.series[i].cmds || []).some(Boolean) ? `<div class="lista">${r.etapas.map((e, k) => `<div class="linha"><div><div class="t">Etapa ${k + 1}${e.cmd ? " · " + esc(e.cmd) : ""}</div><div class="pequeno">${e.n} marca(s)</div></div><b>${e.primeiro !== null ? tgSeg(e.primeiro) + " s" : "—"}</b></div>`).join("")}</div>` : ""}
        ${r.marcas > 1 ? `<p class="pequeno" style="margin:8px 0 0">Marcas: ${ses.series[i].marcas.map((m) => tgSeg(m.t) + (m.f ? "*" : "")).join(" · ")}<br>Intervalos: ${r.splits.map(tgSeg).join(" · ")}${r.fora ? "<br>* fora do tempo" : ""}</p>` : ""}</details>` : "").join("")}</div>
    <div class="tg-linha2" style="margin-top:14px"><button class="btn" id="tg-repetir">Repetir treino</button><button class="btn sec" id="tg-comp">Compartilhar</button>${TG.fase !== "resultado" ? `<button class="btn sec" id="tg-apagar">Excluir sessão</button>` : ""}</div><div class="msg" id="tg-msg2"></div>`;
  q("#tg-voltar").onclick = voltar;
  q("#tg-repetir").onclick = () => { const t = tgTodos(tgLer()).find((x) => x.id === ses.treino.id); TG = { fase: "idle" }; TGV.ver = null; TGV.editar = t ? JSON.parse(JSON.stringify(t)) : null; render(); window.scrollTo(0, 0); };
  q("#tg-comp").onclick = async () => { const tx = tgTexto(ses), m = q("#tg-msg2"); try { if (navigator.share) { await navigator.share({ text: tx }); return; } } catch (e) { if (e && e.name === "AbortError") return; } try { await navigator.clipboard.writeText(tx); m.className = "msg ok"; m.textContent = "Resumo copiado. Cole no WhatsApp."; } catch (e) { m.className = "msg erro"; m.textContent = "Não foi possível copiar neste aparelho."; } };
  if (q("#tg-apagar")) q("#tg-apagar").onclick = async () => { const ok = NATIVO && NATIVO.confirmar ? await NATIVO.confirmar("Excluir esta sessão do histórico?", "Excluir", "Cancelar") : confirm("Excluir esta sessão do histórico?"); if (!ok) return; const d2 = tgLer(); d2.sessoes = d2.sessoes.filter((s) => s.id !== ses.id); tgGravar(d2); voltar(); };
  if (TG.fase === "resultado") TG.novo = false;
}

// ---------- ligação com o painel ----------
(function tgLigar() {
  try {
    if (typeof HUBS === "undefined" || !HUBS.caderneta) return;
    ICON.treino = '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2.5h6M5 6l-1.5-1.5M19 6l1.5-1.5"/><path d="M8 20l-2 2M16 20l2 2"/>';
    const it = HUBS.caderneta.itens, i = it.findIndex((x) => x[0] === "seco");
    if (!it.some((x) => x[0] === "treino")) it.splice(i >= 0 ? i : it.length, 0, ["treino", "Treino guiado", "Séries, etapas com comando por voz, ritmo, reação e parada automática.", "treino"]);
    // rota da tela (sem mexer no index): Caderneta › Treino guiado
    const rt = renderTela; renderTela = function (c, a, primeiro, docs) {
      if (tela === "caderneta" && subTela === "treino") { try { usoTela(); } catch (e) {} renderTreino(c); c.insertAdjacentHTML("afterbegin", `<button class="voltar-hub">‹ ${HUBS.caderneta.titulo}</button>`); c.querySelector(".voltar-hub").onclick = () => irPara(tela, ""); return; }
      return rt.apply(this, arguments);
    };
    const conta = hubConta; hubConta = function (k) { if (k === "treino") { try { return tgLer().sessoes.length; } catch (e) { return 0; } } return conta(k); };
    window.__TG = { estado: () => TG, ler: tgLer, analise: tgAnalise, normal: tgNormal, padrao: TG_PADRAO };
  } catch (e) {}
})();
