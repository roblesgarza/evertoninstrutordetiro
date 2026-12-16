
// ================= Documentos de todos (só Robles e Everton): carteira inteira, vencimentos e abertura com registro — 16/12/2026 =================
let DTX = { dados: null, carregando: false, erro: "", vista: "atirador", filtro: "todos", grupo: "", busca: "", aberto: null, msg: "", inativos: false };
const DTX_GR = [
  ["CR", "CR", ["CR"]],
  ["CRAF", "CRAFs", ["CRAF"]],
  ["GT", "Guias", ["GT"]],
  ["PSI", "Psicológico", ["EXAME_PSICOLOGICO"]],
  ["TEC", "Laudo de tiro", ["EXAME_TECNICO"]],
  ["ANT", "Antecedentes", ["ANTECEDENTES", "ANTEC_FEDERAL", "ANTEC_ESTADUAL", "ANTEC_MILITAR", "ANTEC_ELEITORAL"]],
  ["CACA", "Caça", ["CTF", "SIMAF", "CAR", "AUT_PROPRIEDADE"]],
  ["OUT", "Outros", null],
];
const DTX_ESSENCIAIS = ["CR", "PSI", "TEC"];
const DTX_NOMES = { CR: "CR", CRAF: "CRAF", GT: "Guia de trânsito", EXAME_PSICOLOGICO: "Laudo psicológico", EXAME_TECNICO: "Laudo de tiro", ANTECEDENTES: "Antecedentes", ANTEC_FEDERAL: "Antecedentes federal", ANTEC_ESTADUAL: "Antecedentes estadual", ANTEC_MILITAR: "Antecedentes militar", ANTEC_ELEITORAL: "Antecedentes eleitoral", CTF: "CTF Ibama", SIMAF: "SIMAF", CAR: "CAR", AUT_PROPRIEDADE: "Autorização de propriedade", AUTORIZACAO: "Autorização de aquisição", NOTA_FISCAL: "Nota fiscal", RESIDENCIA: "Comprovante de residência", IDENTIDADE: "Identidade", FILIACAO: "Filiação ao clube", OUTRO: "Outro" };
(function () {
  const css = `
.dtx-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}
.dtx-card{background:var(--card,#141418);border:1px solid var(--line);border-radius:8px;padding:12px 14px;text-align:left;cursor:pointer;color:inherit}
.dtx-card b{display:block;font:700 26px 'Chakra Petch';line-height:1.1}
.dtx-card.on{outline:2px solid var(--ouro)}
.dtx-card.v b{color:#e74c3c}.dtx-card.a b{color:#e67e22}.dtx-card.m b{color:var(--ouro)}.dtx-card.f b{color:#9aa0a6}
.dtx-barra{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.dtx-barra input,.dtx-barra select{min-width:180px}
.dtx-tab{width:100%;border-collapse:collapse;font-size:13px}
.dtx-tab th{position:sticky;top:0;background:var(--bg,#0A0A0C);text-align:left;font:600 11px 'Chakra Petch';letter-spacing:.05em;text-transform:uppercase;padding:8px 6px;border-bottom:1px solid var(--line)}
.dtx-tab td{padding:7px 6px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:middle}
.dtx-tab tr.lin{cursor:pointer}.dtx-tab tr.lin:hover td{background:rgba(255,255,255,.03)}
.dtx-c{display:inline-block;min-width:54px;padding:3px 8px;border-radius:4px;border:1px solid var(--line);font-size:12px;text-align:center;white-space:nowrap}
.dtx-c.vencido{border-color:#c0392b;color:#e74c3c;background:rgba(192,57,43,.12)}
.dtx-c.v30{border-color:#e67e22;color:#e67e22;background:rgba(230,126,34,.1)}
.dtx-c.v90{border-color:var(--ouro);color:var(--ouro)}
.dtx-c.ok{border-color:#2e8b57;color:#4cc38a}
.dtx-c.falta{border-style:dashed;color:#9aa0a6}
.dtx-c.vazio{border-color:transparent;color:#555}
.dtx-rolar{overflow:auto;max-height:70vh;border:1px solid var(--line);border-radius:8px}
.dtx-fundo{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:900;display:flex;justify-content:flex-end}
.dtx-gaveta{width:min(560px,100%);height:100%;overflow:auto;background:var(--bg,#0A0A0C);border-left:1px solid var(--line);padding:18px}
.dtx-doc{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:8px;padding:9px 12px;margin-top:6px}
.dtx-doc .i{flex:1;min-width:0}
.dtx-gt{font:600 12px 'Chakra Petch';letter-spacing:.05em;text-transform:uppercase;color:var(--ouro);margin:14px 0 2px}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
const dtxData = (d) => d ? new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString("pt-BR") : "";
function dtxSit(doc, hoje) {
  if (!doc.validade) return "sem";
  const dias = Math.round((new Date(String(doc.validade).slice(0, 10) + "T12:00:00") - new Date(hoje + "T12:00:00")) / 864e5);
  if (dias < 0) return "vencido"; if (dias <= 30) return "v30"; if (dias <= 90) return "v90"; return "ok";
}
const DTX_PESO = { vencido: 4, v30: 3, v90: 2, ok: 1, sem: 0 };
const DTX_ROT = { vencido: "Vencido", v30: "Vence em 30 dias", v90: "Vence em 90 dias", ok: "Em dia", sem: "Sem validade" };
function dtxGrupo(tipo) { for (const [k, , tipos] of DTX_GR) if (tipos && tipos.includes(tipo)) return k; return "OUT"; }
function dtxMontar() {
  const d = DTX.dados; if (!d) return null;
  const hoje = d.hoje;
  const ass = d.assinantes.filter((a) => DTX.inativos || a.status === "ativo");
  const porA = new Map(ass.map((a) => [a.id, { a, docs: [], g: {} }]));
  for (const doc of d.documentos) {
    const x = porA.get(doc.assinante_id); if (!x) continue;
    doc._sit = dtxSit(doc, hoje); doc._g = dtxGrupo(doc.tipo);
    x.docs.push(doc);
    const g = x.g[doc._g] || (x.g[doc._g] = { n: 0, pior: "sem", ruins: 0 });
    g.n++; if (DTX_PESO[doc._sit] > DTX_PESO[g.pior]) g.pior = doc._sit; if (doc._sit === "vencido" || doc._sit === "v30") g.ruins++;
  }
  const linhas = [...porA.values()];
  for (const l of linhas) { l.falta = DTX_ESSENCIAIS.filter((k) => !(l.g[k] && l.g[k].n)); l.pior = Object.values(l.g).reduce((p, g) => DTX_PESO[g.pior] > DTX_PESO[p] ? g.pior : p, "sem"); }
  const todosDocs = linhas.flatMap((l) => l.docs.map((doc) => ({ doc, l })));
  const cont = { vencido: todosDocs.filter((x) => x.doc._sit === "vencido").length, v30: todosDocs.filter((x) => x.doc._sit === "v30").length, v90: todosDocs.filter((x) => x.doc._sit === "v90").length, falta: linhas.filter((l) => l.falta.length).length };
  return { hoje, linhas, todosDocs, cont };
}
async function dtxCarregar() {
  DTX.carregando = true; let r = null; try { r = await api("adm_docs_todos"); } catch (e) {}
  DTX.carregando = false;
  if (r && r.ok) { DTX.dados = r; DTX.erro = ""; } else { DTX.erro = (r && r.erro) || "Não foi possível carregar."; }
  if (tela === "docstodos") render();
}
async function dtxAbrir(id) {
  const w = window.open("", "_blank"); let r = null;
  try { r = await api("adm_doc_link", { id }); } catch (e) {}
  if (r && r.ok) { if (w) w.location.href = r.url; else location.href = r.url; }
  else { if (w) w.close(); DTX.msg = (r && r.erro) || "Não foi possível abrir o arquivo."; render(); }
}
function dtxCsv(itens) {
  const q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  const cab = ["Atirador", "WhatsApp", "Despachante", "Documento", "Número", "Arma / descrição", "Validade", "Situação"];
  const linhas = itens.map(({ doc, l }) => [l.a.nome, l.a.whatsapp, l.a.despachante || "", DTX_NOMES[doc.tipo] || doc.tipo, doc.numero || "", doc.arma || doc.descricao || "", dtxData(doc.validade), DTX_ROT[doc._sit]].map(q).join(";"));
  const blob = new Blob(["﻿" + [cab.map(q).join(";"), ...linhas].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "atica-documentos-" + new Date().toISOString().slice(0, 10) + ".csv"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function dtxCelula(g, essencial) {
  if (!g || !g.n) return essencial ? `<span class="dtx-c falta">falta</span>` : `<span class="dtx-c vazio">—</span>`;
  const txt = g.n + (g.ruins ? " · " + g.ruins + "⚠" : "");
  return `<span class="dtx-c ${g.pior === "sem" ? "" : g.pior}" title="${esc(DTX_ROT[g.pior])}">${esc(txt)}</span>`;
}
function dtxRender(c) {
  if (!DTX.dados && !DTX.carregando && !DTX.erro) dtxCarregar();
  const m = dtxMontar();
  const cab = `<div class="cab-tela"><h2>Documentos de todos</h2><p class="pequeno">Visão da carteira inteira, só para a administração (Robles e Everton). Cada arquivo aberto fica registrado.</p></div>`;
  if (!m) { c.innerHTML = cab + (DTX.erro ? `<div class="aviso critico"><span class="pequeno">${esc(DTX.erro)}</span></div>` : `<div class="vazio">Carregando documentos…</div>`); return; }
  const busca = DTX.busca.trim().toLowerCase();
  const casaBusca = (l) => !busca || String(l.a.nome || "").toLowerCase().includes(busca) || String(l.a.whatsapp || "").includes(busca) || String(l.a.despachante || "").toLowerCase().includes(busca);
  const casaFiltroDoc = (doc) => DTX.filtro === "todos" || DTX.filtro === "falta" || (DTX.filtro === "vencido" ? doc._sit === "vencido" : DTX.filtro === "v30" ? doc._sit === "v30" : doc._sit === "v90");
  const casaGrupo = (doc) => !DTX.grupo || doc._g === DTX.grupo;
  let linhas = m.linhas.filter(casaBusca);
  if (DTX.filtro === "falta") linhas = linhas.filter((l) => l.falta.length);
  else if (DTX.filtro !== "todos") linhas = linhas.filter((l) => l.docs.some((doc) => casaFiltroDoc(doc) && casaGrupo(doc)));
  linhas.sort((x, y) => DTX_PESO[y.pior] - DTX_PESO[x.pior] || String(x.a.nome).localeCompare(String(y.a.nome)));
  const docsVista = m.todosDocs.filter(({ doc, l }) => casaBusca(l) && casaGrupo(doc) && (DTX.filtro === "falta" ? false : casaFiltroDoc(doc)))
    .sort((x, y) => (x.doc.validade ? 0 : 1) - (y.doc.validade ? 0 : 1) || String(x.doc.validade || "").localeCompare(String(y.doc.validade || "")));
  const card = (k, cls, n, t) => `<button class="dtx-card ${cls}${DTX.filtro === k ? " on" : ""}" data-dt-f="${k}"><b>${n}</b><span class="pequeno">${t}</span></button>`;
  let corpo;
  if (DTX.vista === "atirador") {
    corpo = !linhas.length ? `<div class="vazio">Nenhum atirador com esse filtro.</div>` : `<div class="dtx-rolar"><table class="dtx-tab"><thead><tr><th>Atirador</th>${DTX_GR.map(([k, t]) => `<th>${esc(t)}</th>`).join("")}</tr></thead><tbody>${linhas.map((l) => `<tr class="lin" data-dt-a="${l.a.id}"><td><b>${esc(l.a.nome)}</b><div class="pequeno">${esc(admxFone ? admxFone(l.a.whatsapp) : l.a.whatsapp || "")}${l.a.despachante ? " · " + esc(l.a.despachante) : ""}${l.a.status !== "ativo" ? " · " + esc(l.a.status) : ""}</div></td>${DTX_GR.map(([k]) => `<td>${dtxCelula(l.g[k], DTX_ESSENCIAIS.includes(k))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  } else {
    corpo = DTX.filtro === "falta" ? `<div class="vazio">O filtro "Faltando" mostra atiradores; use a visão por atirador.</div>` : !docsVista.length ? `<div class="vazio">Nenhum documento com esse filtro.</div>` : `<div class="dtx-rolar"><table class="dtx-tab"><thead><tr><th>Validade</th><th>Atirador</th><th>Documento</th><th>Número / arma</th><th></th></tr></thead><tbody>${docsVista.slice(0, 800).map(({ doc, l }) => `<tr><td><span class="dtx-c ${doc._sit === "sem" ? "" : doc._sit}">${doc.validade ? esc(dtxData(doc.validade)) : "sem validade"}</span></td><td class="lin" data-dt-a="${l.a.id}" style="cursor:pointer"><b>${esc(l.a.nome)}</b>${l.a.despachante ? `<div class="pequeno">${esc(l.a.despachante)}</div>` : ""}</td><td>${esc(DTX_NOMES[doc.tipo] || doc.tipo)}</td><td class="pequeno">${esc([doc.numero, doc.arma || doc.descricao].filter(Boolean).join(" · "))}</td><td>${doc.tem_arquivo ? `<button class="btn sec" data-dt-abrir="${doc.id}">Abrir</button>` : ""}</td></tr>`).join("")}</tbody></table></div>${docsVista.length > 800 ? `<div class="pequeno">Mostrando 800 de ${docsVista.length}. Use os filtros ou exporte a planilha.</div>` : ""}`;
  }
  let gaveta = "";
  if (DTX.aberto) {
    const l = m.linhas.find((x) => x.a.id === DTX.aberto);
    if (l) {
      const blocos = DTX_GR.map(([k, t]) => {
        const ds = l.docs.filter((doc) => doc._g === k).sort((x, y) => String(y.validade || "").localeCompare(String(x.validade || "")));
        if (!ds.length) return DTX_ESSENCIAIS.includes(k) ? `<div class="dtx-gt">${esc(t)}</div><div class="pequeno">Nenhum documento enviado.</div>` : "";
        return `<div class="dtx-gt">${esc(t)} (${ds.length})</div>` + ds.map((doc) => `<div class="dtx-doc"><div class="i"><b>${esc(DTX_NOMES[doc.tipo] || doc.tipo)}</b><div class="pequeno">${esc([doc.numero, doc.arma || doc.descricao].filter(Boolean).join(" · "))}</div><div class="pequeno">${doc.validade ? "Validade " + esc(dtxData(doc.validade)) : "Sem validade"}${doc.conferido ? " · conferido" : ""}${doc.entregue_por ? " · entregue por " + esc(doc.entregue_por) : ""}</div></div><span class="dtx-c ${doc._sit === "sem" ? "" : doc._sit}">${esc(DTX_ROT[doc._sit])}</span>${doc.tem_arquivo ? `<button class="btn sec" data-dt-abrir="${doc.id}">Abrir</button>` : ""}</div>`).join("");
      }).join("");
      gaveta = `<div class="dtx-fundo" data-dt-fechar="1"><div class="dtx-gaveta" onclick="event.stopPropagation()"><div style="display:flex;justify-content:space-between;align-items:start;gap:10px"><div><h3 style="margin:0">${esc(l.a.nome)}</h3><div class="pequeno">${esc(admxFone ? admxFone(l.a.whatsapp) : l.a.whatsapp || "")}${l.a.despachante ? " · despachante " + esc(l.a.despachante) : ""}</div>${l.falta.length ? `<div class="pequeno" style="color:#e67e22;margin-top:4px">Falta: ${esc(l.falta.map((k) => DTX_GR.find((g) => g[0] === k)[1]).join(", "))}</div>` : ""}</div><div style="display:flex;gap:6px"><a class="btn sec" target="_blank" rel="noopener" href="https://wa.me/${esc(String(l.a.whatsapp || "").replace(/\D/g, ""))}">WhatsApp</a><button class="btn sec" data-dt-fechar="1">Fechar</button></div></div>${blocos}</div></div>`;
    }
  }
  c.innerHTML = cab + `
    <div class="dtx-cards">
      ${card("vencido", "v", m.cont.vencido, "documentos vencidos")}
      ${card("v30", "a", m.cont.v30, "vencem em até 30 dias")}
      ${card("v90", "m", m.cont.v90, "vencem em 31 a 90 dias")}
      ${card("falta", "f", m.cont.falta, "atiradores sem CR, psicológico ou laudo de tiro")}
    </div>
    <div class="dtx-barra">
      <div class="adx-chips"><button data-dt-v="atirador" class="${DTX.vista === "atirador" ? "on" : ""}">Por atirador</button><button data-dt-v="documento" class="${DTX.vista === "documento" ? "on" : ""}">Por documento</button></div>
      <input id="dt-busca" placeholder="Buscar atirador, WhatsApp ou despachante" value="${esc(DTX.busca)}">
      <select id="dt-grupo"><option value="">Todos os tipos</option>${DTX_GR.map(([k, t]) => `<option value="${k}"${DTX.grupo === k ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>
      ${DTX.filtro !== "todos" ? `<button class="btn sec" data-dt-f="todos">Limpar filtro</button>` : ""}
      <label class="pequeno" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="dt-inat"${DTX.inativos ? " checked" : ""}> incluir inativos</label>
      <button class="btn sec" id="dt-csv">Exportar planilha</button>
      <button class="btn sec" id="dt-rec">Atualizar</button>
    </div>
    ${DTX.msg ? `<div class="aviso info"><span class="pequeno">${esc(DTX.msg)}</span></div>` : ""}
    <div class="pequeno" style="margin:4px 0 8px">${linhas.length} atirador(es) · ${docsVista.length} documento(s) no filtro · ⚠ = vencido ou vencendo em 30 dias</div>
    ${corpo}${gaveta}`;
  const q = (s) => c.querySelector(s);
  c.querySelectorAll("[data-dt-f]").forEach((b) => b.onclick = () => { DTX.filtro = DTX.filtro === b.dataset.dtF ? "todos" : b.dataset.dtF; render(); });
  c.querySelectorAll("[data-dt-v]").forEach((b) => b.onclick = () => { DTX.vista = b.dataset.dtV; render(); });
  c.querySelectorAll("[data-dt-a]").forEach((b) => b.onclick = () => { DTX.aberto = b.dataset.dtA; render(); });
  c.querySelectorAll("[data-dt-fechar]").forEach((b) => b.onclick = (ev) => { if (ev.target === b || b.tagName === "BUTTON") { DTX.aberto = null; render(); } });
  c.querySelectorAll("[data-dt-abrir]").forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); dtxAbrir(b.dataset.dtAbrir); });
  const bu = q("#dt-busca"); if (bu) bu.oninput = () => { DTX.busca = bu.value; clearTimeout(DTX._t); DTX._t = setTimeout(() => { render(); const e = document.getElementById("dt-busca"); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 300); };
  const gr = q("#dt-grupo"); if (gr) gr.onchange = () => { DTX.grupo = gr.value; render(); };
  const ia = q("#dt-inat"); if (ia) ia.onchange = () => { DTX.inativos = ia.checked; render(); };
  const cs = q("#dt-csv"); if (cs) cs.onclick = () => dtxCsv(DTX.filtro === "falta" ? m.todosDocs.filter(({ l }) => linhas.includes(l)) : docsVista);
  const rc = q("#dt-rec"); if (rc) rc.onclick = () => { DTX.dados = null; DTX.msg = ""; dtxCarregar(); render(); };
}

// ---- menu e tela ----
ICON.docstodos = '<path d="M4 4h10l4 4v12H4z"/><path d="M14 4v4h4"/><path d="M8 12h8M8 16h6"/><circle cx="19" cy="18" r="3"/>';
const _dtxMontarMenu = montarMenu;
montarMenu = function () {
  _dtxMontarMenu();
  if (!(D && D.assinante && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu) return;
  menu.querySelectorAll('[data-t="docstodos"]').forEach((b) => b.remove());
  const ref = menu.querySelector('[data-t="pagamentos"]') || menu.querySelector('[data-t="conta"]');
  const b = document.createElement("button"); b.dataset.t = "docstodos"; if (tela === "docstodos") b.className = "ativo";
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICON.docstodos}</svg><span class="nl">Documentos de todos</span><span class="nc">Todos</span>`;
  b.onclick = () => irPara("docstodos", ""); menu.insertBefore(b, ref || null);
};
const _dtxRenderTela = renderTela;
renderTela = function (c, a, primeiro, docs) {
  if (tela === "docstodos") {
    if (!(D && D.assinante && D.assinante.crm)) { tela = "painel"; return _dtxRenderTela(c, a, primeiro, docs); }
    try { usoTela(); } catch (e) {} try { waxParar(); wpxParar(); } catch (e) {}
    return dtxRender(c);
  }
  return _dtxRenderTela(c, a, primeiro, docs);
};
try { if (D && D.assinante) montarMenu(); } catch (e) {}
