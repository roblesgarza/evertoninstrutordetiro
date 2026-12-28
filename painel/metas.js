// ================= Metas do Ática (só Robles e Everton) — 28/12/2026 =================
// Dados na função metas-api. Carregado pelo desp-extra.js, depois do admin-extra.js.
let MTX = { d: null, carregando: false, erro: "", f: null, meta: false, excluir: false, ocupado: false, erroForm: "" };
const MTX_SIT = { a_fazer: "A fazer", fazendo: "Fazendo", feita: "Feita" };
(function () {
  const s = document.createElement("style"); s.textContent = `
.mtx-num{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.mtx-num b{font:700 52px/1 'Chakra Petch';color:var(--ouro)}
.mtx-num span{font-size:17px}
.mtx-bar{height:12px;background:var(--card2);border:1px solid var(--line);margin:14px 0 6px}.mtx-bar i{display:block;height:100%;background:var(--ouro)}
.mtx-kp{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:18px}.mtx-kp b{display:block;font-size:24px}
.mtx-mes{display:grid;grid-template-columns:64px minmax(0,1fr) 110px;gap:12px;align-items:center;padding:7px 0;font-size:14px}
.mtx-mes div{height:18px;position:relative;background:var(--card2)}.mtx-mes i{position:absolute;inset:0 auto 0 0;background:var(--ouro)}.mtx-mes u{position:absolute;inset:-3px auto -3px 0;border-right:2px solid var(--txt)}
.mtx-mes span:last-child{text-align:right}
.mtx-a{display:grid;grid-template-columns:minmax(0,1fr) 90px 100px 130px 120px;gap:14px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}
.mtx-a select{min-height:44px;padding:8px;background:var(--card2);color:var(--txt);border:1px solid var(--line);font:inherit}.mtx-a button{background:none;border:0;color:inherit;text-align:left;padding:0;font:inherit;cursor:pointer}.mtx-a button b{text-decoration:underline;text-decoration-color:var(--ouro);text-underline-offset:4px}
@media(max-width:760px){.mtx-kp{grid-template-columns:1fr 1fr}.mtx-a{grid-template-columns:1fr 1fr;gap:8px 14px}.mtx-a>:first-child{grid-column:1/-1}.mtx-mes{grid-template-columns:52px minmax(0,1fr) 84px}}`;
  document.head.appendChild(s);
})();
async function mtxApi(acao, extra) {
  try {
    const r = await fetch(API.replace("painel-api", "metas-api"), { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + guardar.get("cac_token") }, body: JSON.stringify({ ...extra, acao }) });
    return await r.json();
  } catch (e) { return { ok: false, erro: "Sem conexão. Tente de novo." }; }
}
async function mtxFazer(acao, extra) {
  if (acao === "ver") MTX.carregando = true; else MTX.ocupado = true;
  const r = await mtxApi(acao, extra); MTX.carregando = MTX.ocupado = false;
  if (r.ok) { MTX.d = r; MTX.erro = ""; if (acao !== "ver") { MTX.f = null; MTX.meta = false; } } else if (acao === "ver") MTX.erro = r.erro || "Não foi possível carregar."; else MTX.erroForm = r.erro || "Não foi possível salvar.";
  if (tela === "metas") render(); return r.ok;
}
// caminho em linha reta da base até a meta, por fim de mês
function mtxMeses(m) {
  const out = []; let [y, k] = m.inicio.split("-").map(Number); const [fy, fk] = m.prazo.split("-").map(Number), n = (fy - y) * 12 + fk - k + 1;
  for (let i = 1; i <= n; i++) { out.push({ m: y + "-" + String(k).padStart(2, "0"), alvo: Math.round(m.base + (m.alvo - m.base) * i / n) }); if (++k > 12) { k = 1; y++; } }
  return out;
}
const mtxNome = (m) => ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][+m.slice(5) - 1] + "/" + m.slice(2, 4);
function mtxRender(c) {
  if (!MTX.d && !MTX.carregando && !MTX.erro) mtxFazer("ver");
  const topo = `<div class="topo"><div><h2>Metas</h2><p>O caminho até a meta e o que cada um precisa fazer. Só o Robles e o Everton enxergam esta área.</p></div></div>`;
  if (!MTX.d) { c.innerHTML = topo + (MTX.erro ? `<div class="aviso critico"><span class="pequeno">${esc(MTX.erro)}</span></div><button class="btn sec" id="mt-re" style="margin-top:10px">Tentar de novo</button>` : `<div class="carregando"></div> Carregando…`); const b = c.querySelector("#mt-re"); if (b) b.onclick = () => { MTX.erro = ""; render(); }; return; }
  if (MTX.f) return mtxForm(c, topo);
  const d = MTX.d, m = d.meta, ms = mtxMeses(m), falta = Math.max(0, m.alvo - d.total), ini = d.hoje > m.inicio ? d.hoje : m.inicio;
  const dias = Math.max(1, Math.round((Date.parse(m.prazo) - Date.parse(ini)) / 864e5) + 1), porSem = Math.ceil(falta / (dias / 7)), porMes = Math.ceil(falta / Math.max(1, ms.filter((x) => x.m >= ini.slice(0, 7)).length));
  let ac = Object.entries(d.meses).filter(([k]) => k < ms[0].m).reduce((s, [, v]) => s + v, 0); const mesAt = d.hoje.slice(0, 7);
  const linhas = ms.map((x) => { ac += d.meses[x.m] || 0; const passou = x.m <= mesAt; return `<div class="mtx-mes"><span>${mtxNome(x.m)}</span><div>${passou ? `<i style="width:${Math.min(100, ac / m.alvo * 100)}%"></i>` : ""}<u style="width:${Math.min(100, x.alvo / m.alvo * 100)}%"></u></div><span>${passou ? `<b>${ac}</b> de ` : ""}${x.alvo}</span></div>`; }).join("");
  const A = d.acoes, so = A.reduce((s, a) => s + a.alvo, 0), st = A.reduce((s, a) => s + a.trouxe, 0), late = (a) => a.situacao !== "feita" && a.prazo && a.prazo < d.hoje, nl = A.filter(late).length, prec = m.alvo - m.base;
  c.innerHTML = topo + `
  <div class="card"><div class="mtx-num"><b>${d.total}</b><span>de ${m.alvo} assinaturas pagas até ${br(m.prazo)}</span></div>
    <div class="mtx-bar"><i style="width:${Math.min(100, d.total / m.alvo * 100)}%"></i></div>
    <p style="margin:8px 0 0">${falta ? `Faltam <b>${falta}</b>. O ritmo é de <b>${porSem} por semana</b>, ou ${porMes} por mês${d.hoje < m.inicio ? `, a partir de ${br(m.inicio)}` : ""}. Nos últimos 7 dias entraram <b class="${d.semana >= porSem ? "ok" : "at"}">${d.semana}</b>.` : `<b class="ok">Meta batida.</b>`}</p>
    <div class="mtx-kp"><div><b>${d.em_teste}</b><span class="pequeno">em teste agora</span></div><div><b>${d.teste_vencido}</b><span class="pequeno">testaram e não pagaram</span></div><div><b>${d.cadastros_30}</b><span class="pequeno">cadastros em 30 dias</span></div><div><b>${d.crm_sem_contato}</b><span class="pequeno">de ${d.crm_total} no CRM sem contato</span></div></div>
    ${MTX.meta ? `<div class="adx-form"><div class="adx-2"><label>Meta de assinaturas<input id="mt-alvo" inputmode="numeric" value="${m.alvo}"></label><label>Até quando<input id="mt-prazo" type="date" value="${m.prazo}"></label></div>${mtxErro()}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="mt-mok"${MTX.ocupado ? " disabled" : ""}>Salvar meta</button><button class="btn sec" id="mt-mno">Cancelar</button></div></div>` : `<button class="btn sec" id="mt-mudar" style="margin-top:16px">Mudar a meta</button>`}
  </div>
  <div class="card"><div class="rotulo">Mês a mês</div><p class="pequeno" style="margin:6px 0 10px">Total acumulado de assinaturas pagas. O traço branco é onde precisamos estar no fim do mês.</p>${linhas}</div>
  <div class="card"><div class="rotulo">Ações para chegar lá</div>
    <p style="margin:6px 0 12px">${A.length} ações somam <b>${so}</b> das ${prec} assinaturas novas da meta${so < prec ? `: <span class="at">faltam ações para ${prec - so}</span>` : ""}. Já trouxeram <b>${st}</b>.${nl ? ` <span class="cr">${nl} ${nl === 1 ? "vencida" : "vencidas"}.</span>` : ""}</p>
    ${mtxErro()}<button class="btn" id="mt-nova">+ Nova ação</button><div style="margin-top:14px">
    ${A.map((a) => `<div class="mtx-a"><button data-mt="${a.id}"><b>${esc(a.titulo)}</b>${a.como ? `<div class="pequeno">${esc(a.como)}</div>` : ""}${a.prova ? `<div class="pequeno ok">Resultado: ${esc(a.prova)}</div>` : ""}</button><span>${esc(a.responsavel)}</span><span class="${late(a) ? "cr" : ""}">${a.prazo ? br(a.prazo) : "sem prazo"}</span><span>${a.trouxe} de ${a.alvo}<br><span class="pequeno">assinaturas</span></span><select data-mts="${a.id}" aria-label="Situação de ${esc(a.titulo)}">${Object.entries(MTX_SIT).map(([k, t]) => `<option value="${k}"${a.situacao === k ? " selected" : ""}>${t}</option>`).join("")}</select></div>`).join("") || `<div class="vazio">Nenhuma ação cadastrada.</div>`}</div>
  </div>`;
  const q = (s) => c.querySelector(s), on = (s, f) => { const e = q(s); if (e) e.onclick = f; };
  on("#mt-mudar", () => { MTX.meta = true; MTX.erroForm = ""; render(); }); on("#mt-mno", () => { MTX.meta = false; MTX.erroForm = ""; render(); });
  on("#mt-mok", () => mtxFazer("salvar_meta", { alvo: q("#mt-alvo").value.replace(/\D/g, ""), prazo: q("#mt-prazo").value }));
  const abrir = (f) => { MTX.f = f; MTX.erroForm = ""; MTX.excluir = false; MTX.meta = false; render(); window.scrollTo(0, 0); };
  on("#mt-nova", () => abrir({ titulo: "", como: "", responsavel: "Ambos", prazo: "", situacao: "a_fazer", alvo: 0, trouxe: 0, prova: "" }));
  c.querySelectorAll("[data-mt]").forEach((b) => b.onclick = () => abrir({ ...A.find((a) => a.id === b.dataset.mt) }));
  c.querySelectorAll("[data-mts]").forEach((s) => s.onchange = async () => { const a = { ...A.find((x) => x.id === s.dataset.mts), situacao: s.value }; MTX.erroForm = ""; if (await mtxFazer("salvar_acao", a) && a.situacao === "feita" && !a.prova) { const n = MTX.d.acoes.find((x) => x.id === a.id); if (n) abrir({ ...n }); } });
}
const mtxErro = () => MTX.erroForm ? `<div class="aviso critico" style="margin:10px 0"><span class="pequeno">${esc(MTX.erroForm)}</span></div>` : "";
function mtxForm(c, topo) {
  const f = MTX.f, op = (l, v) => l.map(([k, t]) => `<option value="${k}"${v === k ? " selected" : ""}>${t}</option>`).join("");
  c.innerHTML = topo + `<button class="btn sec" id="mt-volta" style="margin-bottom:10px">‹ Metas</button><div class="card"><div class="rotulo">${f.id ? "Editar ação" : "Nova ação"}</div><div class="adx-form">
    <label>O que vamos fazer<input id="mf-titulo" maxlength="120" value="${esc(f.titulo)}"></label>
    <label>Como<input id="mf-como" maxlength="400" value="${esc(f.como || "")}"></label>
    <div class="adx-2"><label>Responsável<select id="mf-responsavel">${op([["Robles", "Robles"], ["Everton", "Everton"], ["Ambos", "Ambos"]], f.responsavel)}</select></label><label>Prazo<input id="mf-prazo" type="date" value="${esc(f.prazo || "")}"></label></div>
    <div class="adx-2"><label>Assinaturas esperadas<input id="mf-alvo" inputmode="numeric" value="${f.alvo}"></label><label>Assinaturas que já trouxe<input id="mf-trouxe" inputmode="numeric" value="${f.trouxe}"></label></div>
    <label>Situação<select id="mf-situacao">${op(Object.entries(MTX_SIT), f.situacao)}</select></label>
    <label>Resultado: o que aconteceu, com número ou link<input id="mf-prova" maxlength="400" value="${esc(f.prova || "")}"></label>
    ${f.atualizado_por ? `<p class="pequeno">Última mudança: ${esc(f.atualizado_por)}, ${new Date(f.atualizado_em).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}.</p>` : ""}${mtxErro()}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="mf-ok"${MTX.ocupado ? " disabled" : ""}>${MTX.ocupado ? "Salvando…" : "Salvar"}</button>${f.id ? `<button class="btn sec" id="mf-exc">${MTX.excluir ? "Confirmar exclusão" : "Excluir"}</button>` : ""}</div></div></div>`;
  const q = (s) => c.querySelector(s), ler = () => { for (const k of ["titulo", "como", "responsavel", "prazo", "alvo", "trouxe", "situacao", "prova"]) f[k] = q("#mf-" + k).value; };
  q("#mt-volta").onclick = () => { MTX.f = null; MTX.erroForm = ""; render(); };
  q("#mf-ok").onclick = () => { ler(); MTX.erroForm = ""; const p = mtxFazer("salvar_acao", f); render(); return p; };
  const e = q("#mf-exc"); if (e) e.onclick = () => { ler(); if (!MTX.excluir) { MTX.excluir = true; return render(); } mtxFazer("excluir_acao", { id: f.id }); };
}
ICON.metas = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>';
const _mtxMontarMenu = montarMenu;
montarMenu = function () {
  _mtxMontarMenu();
  if (!(D && D.assinante && D.assinante.admin && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu) return;
  menu.querySelectorAll('[data-t="metas"]').forEach((b) => b.remove());
  const antes = [...menu.querySelectorAll("button")].find((x) => /crm/i.test(x.textContent)) || menu.querySelector('[data-t="conta"]');
  const b = document.createElement("button"); b.dataset.t = "metas"; if (tela === "metas") b.className = "ativo";
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICON.metas}</svg><span class="nl">Metas</span><span class="nc">Metas</span>`;
  b.onclick = () => { MTX.d = null; MTX.f = null; MTX.erro = MTX.erroForm = ""; irPara("metas", ""); }; menu.insertBefore(b, antes || null);
};
const _mtxRenderTela = renderTela;
renderTela = function (c, a, primeiro, docs) {
  if (tela !== "metas") return _mtxRenderTela(c, a, primeiro, docs);
  if (!(D.assinante && D.assinante.admin && D.assinante.crm)) { tela = "painel"; return _mtxRenderTela(c, a, primeiro, docs); }
  try { usoTela(); } catch (e) {} try { waxParar(); wpxParar(); } catch (e) {}
  mtxRender(c);
};
try { if (D && D.assinante) montarMenu(); } catch (e) {}
