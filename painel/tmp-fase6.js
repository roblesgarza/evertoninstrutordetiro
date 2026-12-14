
// ================= Agentes de IA: caderno de aprendizado dos agentes do Claude (só Robles e Everton) — 14/12/2026 =================
let AGX = { itens: null, carregando: false, erro: "", aberto: null, f: null, versoes: null, verVer: null, msg: "", erroForm: "", ocupado: false, dono: "", busca: "", excluir: false };
const AGX_DONOS = ["Robles", "Everton", "Ambos"];
(function () {
  const css = `
.agx-lista{display:grid;gap:10px;margin-top:12px}
.agx-item{display:block;width:100%;text-align:left;background:var(--card,#141418);border:1px solid var(--line);border-radius:8px;padding:14px 16px;color:inherit;cursor:pointer}
.agx-item:hover{border-color:var(--ouro)}
.agx-item h3{margin:0 0 4px;font-size:16px}
.agx-meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px}
.agx-dono{font:600 11px 'Chakra Petch';letter-spacing:.06em;text-transform:uppercase;border:1px solid var(--ouro);color:var(--ouro);padding:2px 8px;border-radius:4px}
.agx-txt{width:100%;min-height:420px;font:13px/1.5 ui-monospace,Consolas,monospace;white-space:pre-wrap}
.agx-ver{border-top:1px solid var(--line);padding:10px 0;display:flex;justify-content:space-between;gap:10px;align-items:center}
.agx-pre{white-space:pre-wrap;font:12px/1.5 ui-monospace,Consolas,monospace;max-height:420px;overflow:auto;background:#0B0B0D;border:1px solid var(--line);padding:12px;border-radius:6px}
.agx-topo{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.agx-topo input{flex:1;min-width:180px}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
const agxData = (d) => { try { return new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };
async function agxCarregar() {
  AGX.carregando = true; let r = null; try { r = await api("ag_listar"); } catch (e) {}
  AGX.carregando = false;
  if (r && r.ok) { AGX.itens = r.agentes; AGX.erro = ""; } else { AGX.itens = []; AGX.erro = (r && r.erro) || "Não foi possível carregar os agentes."; }
  if (tela === "agentesia") { if (AGX.f) agxLerForm(document); render(); }
}
async function agxVersoes(id) { let r = null; try { r = await api("ag_versoes", { id }); } catch (e) {} AGX.versoes = r && r.ok ? r.versoes : []; if (tela === "agentesia") { if (AGX.f) agxLerForm(document); render(); } }
function agxAbrir(id) {
  AGX.excluir = false; AGX.erroForm = ""; AGX.msg = ""; AGX.versoes = null; AGX.verVer = null;
  if (id === "novo") { AGX.aberto = "novo"; AGX.f = { nome: "", dono: (D.assinante && /everton/i.test(D.assinante.nome || "")) ? "Everton" : "Robles", funcao: "", conteudo: "", nota: "" }; }
  else { const x = (AGX.itens || []).find((i) => i.id === id); if (!x) return; AGX.aberto = id; AGX.f = { id: x.id, nome: x.nome, dono: x.dono, funcao: x.funcao || "", conteudo: x.conteudo || "", nota: "" }; agxVersoes(id); }
  render();
}
function agxLerForm(c) { const q = (s) => c.querySelector(s); if (!q("#ag-nome")) return; AGX.f.nome = q("#ag-nome").value; AGX.f.dono = q("#ag-dono").value; AGX.f.funcao = q("#ag-funcao").value; AGX.f.conteudo = q("#ag-txt").value; AGX.f.nota = q("#ag-nota").value; }
function agxRender(c) {
  if (AGX.itens === null && !AGX.carregando) agxCarregar();
  const topo = `<div class="topo"><div><h2>Agentes de IA</h2><p>Caderno de aprendizado dos agentes do Claude: o que cada agente faz, as regras e o que aprendeu em cada trabalho. Só o Robles e o Everton enxergam esta área.</p></div></div>`;
  if (AGX.aberto) return agxDetalhe(c, topo);
  const lista = (AGX.itens || []).filter((x) => (!AGX.dono || x.dono === AGX.dono) && (!AGX.busca || (x.nome + " " + (x.funcao || "") + " " + (x.conteudo || "")).toLowerCase().includes(AGX.busca.toLowerCase())));
  c.innerHTML = topo + `
  <div class="card"><div class="rotulo">Como funciona</div>
    <p class="pequeno" style="margin:6px 0 0">No fim de cada trabalho, peça ao Claude: <b>“atualize a sua skill com o que aprendeu e atualize este agente no painel do Ática, em Agentes de IA”</b>. Cada salvamento guarda uma versão, com quem salvou e o que mudou. Para o Claude se atualizar antes de um trabalho, peça: <b>“leia o agente X no painel do Ática”</b>.</p>
  </div>
  <div class="agx-topo"><div class="adx-chips">${[["", "Todos"], ...AGX_DONOS.map((d) => [d, d])].map(([k, t]) => `<button data-ag-dono="${k}" class="${AGX.dono === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <input id="ag-busca" placeholder="Buscar agente ou assunto" value="${esc(AGX.busca)}">
    <button class="btn" id="ag-novo">+ Novo agente</button></div>
  ${AGX.erro ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(AGX.erro)}</span></div>` : ""}
  ${AGX.itens === null ? `<div class="carregando">Carregando agentes…</div>` : !lista.length ? `<div class="vazio">${AGX.itens.length ? "Nenhum agente com esse filtro." : "Nenhum agente cadastrado ainda. Toque em “Novo agente” e cole a skill do agente (o SKILL.md) no conteúdo."}</div>` :
  `<div class="agx-lista">${lista.map((x) => `<button class="agx-item" data-ag="${x.id}"><h3>${esc(x.nome)}</h3>${x.funcao ? `<div class="pequeno">${esc(x.funcao)}</div>` : ""}<div class="agx-meta"><span class="agx-dono">${esc(x.dono)}</span><span class="pequeno">Atualizado por ${esc(x.atualizado_por || "—")} em ${agxData(x.atualizado_em)} · ${Math.round((x.conteudo || "").length / 1000)} mil caracteres</span></div></button>`).join("")}</div>`}`;
  c.querySelectorAll("[data-ag-dono]").forEach((b) => b.onclick = () => { AGX.dono = b.dataset.agDono; render(); });
  c.querySelectorAll("[data-ag]").forEach((b) => b.onclick = () => agxAbrir(b.dataset.ag));
  c.querySelector("#ag-novo").onclick = () => agxAbrir("novo");
  const bu = c.querySelector("#ag-busca"); bu.oninput = () => { AGX.busca = bu.value; clearTimeout(AGX._t); AGX._t = setTimeout(() => { render(); const e = document.getElementById("ag-busca"); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 300); };
}
function agxDetalhe(c, topo) {
  const f = AGX.f, novo = AGX.aberto === "novo";
  const vv = AGX.verVer ? (AGX.versoes || []).find((v) => v.id === AGX.verVer) : null;
  c.innerHTML = topo + `<button class="btn sec" id="ag-voltar" style="margin-bottom:10px">‹ Agentes</button>
  <div class="card"><div class="rotulo">${novo ? "Novo agente" : "Editar agente"}</div><div class="adx-form">
    <div class="adx-2"><label>Nome do agente<input id="ag-nome" maxlength="80" placeholder="Ex.: Secretário do Everton" value="${esc(f.nome)}"></label>
    <label>De quem é<select id="ag-dono">${AGX_DONOS.map((d) => `<option${f.dono === d ? " selected" : ""}>${d}</option>`).join("")}</select></label></div>
    <label>O que ele faz (uma linha)<input id="ag-funcao" maxlength="300" value="${esc(f.funcao)}"></label>
    <label>Conteúdo — skill, regras e aprendizados (pode colar o SKILL.md inteiro)<textarea id="ag-txt" class="agx-txt">${esc(f.conteudo)}</textarea></label>
    <label>O que mudou nesta atualização (opcional)<input id="ag-nota" maxlength="300" placeholder="Ex.: aprendeu a cadastrar psicólogo pelo painel" value="${esc(f.nota)}"></label>
    ${AGX.erroForm ? `<div class="aviso critico"><span class="pequeno">${esc(AGX.erroForm)}</span></div>` : ""}
    ${AGX.msg ? `<div class="aviso info"><span class="pequeno">${esc(AGX.msg)}</span></div>` : ""}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn" id="ag-ok"${AGX.ocupado ? " disabled" : ""}>${AGX.ocupado ? "Salvando…" : "Salvar"}</button>
      <button class="btn sec" id="ag-copiar">Copiar conteúdo</button>
      <button class="btn sec" id="ag-baixar">Baixar .md</button>
      ${novo ? "" : AGX.excluir ? `<button class="btn sec" id="ag-exc2" style="border-color:#c0392b;color:#e74c3c">Confirmar exclusão</button>` : `<button class="btn sec" id="ag-exc">Excluir</button>`}
    </div>
  </div></div>
  ${novo ? "" : `<div class="card"><div class="rotulo">Histórico de versões</div>
    ${AGX.versoes === null ? `<div class="carregando">Carregando…</div>` : !AGX.versoes.length ? `<p class="pequeno">Sem versões ainda.</p>` :
    AGX.versoes.map((v) => `<div class="agx-ver"><div><div>${esc(v.nota || "Atualização")}</div><div class="pequeno">${esc(v.salvo_por || "—")} · ${agxData(v.salvo_em)}</div></div><button class="btn sec" data-ver="${v.id}">${AGX.verVer === v.id ? "Fechar" : "Ver"}</button></div>${AGX.verVer === v.id ? `<div class="agx-pre">${esc(v.conteudo || "")}</div><button class="btn sec" id="ag-restaurar" style="margin:8px 0">Usar esta versão no editor</button>` : ""}`).join("")}
  </div>`}`;
  const q = (s) => c.querySelector(s);
  q("#ag-voltar").onclick = () => { AGX.aberto = null; AGX.f = null; render(); };
  q("#ag-ok").onclick = async () => {
    agxLerForm(c); AGX.erroForm = ""; AGX.msg = "";
    if (!AGX.f.nome.trim()) { AGX.erroForm = "Dê um nome ao agente."; return render(); }
    AGX.ocupado = true; render(); let r = null;
    try { r = await api("ag_salvar", AGX.f); } catch (e) {}
    AGX.ocupado = false;
    if (r && r.ok) { AGX.msg = "Salvo. Versão guardada no histórico."; AGX.f.id = r.id; AGX.f.nota = ""; const nn = document.getElementById("ag-nota"); if (nn) nn.value = ""; AGX.aberto = r.id; await agxCarregar(); agxVersoes(r.id); }
    else { AGX.erroForm = (r && r.erro) || "Não foi possível salvar."; }
    render();
  };
  q("#ag-copiar").onclick = async () => { agxLerForm(c); try { await navigator.clipboard.writeText(AGX.f.conteudo); AGX.msg = "Conteúdo copiado."; } catch (e) { AGX.msg = "Não deu para copiar automaticamente: selecione o texto e copie."; } render(); };
  q("#ag-baixar").onclick = () => { agxLerForm(c); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([AGX.f.conteudo], { type: "text/markdown" })); a.download = (AGX.f.nome || "agente").replace(/[^\wÀ-ú -]+/g, "").trim() + ".md"; a.click(); };
  const ex = q("#ag-exc"); if (ex) ex.onclick = () => { agxLerForm(c); AGX.excluir = true; render(); };
  const ex2 = q("#ag-exc2"); if (ex2) ex2.onclick = async () => { let r = null; try { r = await api("ag_excluir", { id: AGX.f.id }); } catch (e) {} if (r && r.ok) { AGX.aberto = null; AGX.f = null; AGX.excluir = false; await agxCarregar(); } else { AGX.erroForm = (r && r.erro) || "Não foi possível excluir."; } render(); };
  c.querySelectorAll("[data-ver]").forEach((b) => b.onclick = () => { agxLerForm(c); AGX.verVer = AGX.verVer === b.dataset.ver ? null : b.dataset.ver; render(); });
  const rs = q("#ag-restaurar"); if (rs && vv) rs.onclick = () => { agxLerForm(c); AGX.f.conteudo = vv.conteudo || ""; AGX.f.nota = "Voltou para a versão de " + agxData(vv.salvo_em); AGX.verVer = null; AGX.msg = "Versão copiada para o editor. Confira e toque em Salvar."; render(); };
}
ICON.agentesia = '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5"/>';
const _agxMontarMenu = montarMenu;
montarMenu = function () {
  _agxMontarMenu();
  if (!(D && D.assinante && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu) return;
  menu.querySelectorAll('[data-t="agentesia"]').forEach((b) => b.remove());
  const conta = menu.querySelector('[data-t="conta"]');
  const b = document.createElement("button"); b.dataset.t = "agentesia"; if (tela === "agentesia") b.className = "ativo";
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICON.agentesia}</svg><span class="nl">Agentes de IA</span><span class="nc">IA</span>`;
  b.onclick = () => irPara("agentesia", ""); menu.insertBefore(b, conta || null);
};
const _agxRenderTela = renderTela;
renderTela = function (c, a, primeiro, docs) {
  if (tela !== "agentesia") return _agxRenderTela(c, a, primeiro, docs);
  if (!(D.assinante && D.assinante.crm)) { tela = "painel"; return _agxRenderTela(c, a, primeiro, docs); }
  try { usoTela(); } catch (e) {}
  try { waxParar(); wpxParar(); } catch (e) {}
  agxRender(c);
};
try { if (D && D.assinante) montarMenu(); } catch (e) {}
