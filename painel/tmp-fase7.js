
// ================= Arquivos da equipe: banco de documentos do Robles e do Everton — 14/12/2026 =================
let ARX = { itens: null, pastas: ["Apresentações", "Contratos e propostas", "Materiais de venda", "Documentos do Ática", "Outros"], carregando: false, erro: "", pasta: "", busca: "", novo: null, enviando: false, msg: "", erroForm: "", editar: null, excluir: "" };
(function () {
  const css = `
.arx-lista{display:grid;gap:8px;margin-top:12px}
.arx-item{background:var(--card,#141418);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.arx-ico{width:42px;height:42px;flex:none;display:flex;align-items:center;justify-content:center;border:1px solid var(--ouro);color:var(--ouro);border-radius:6px;font:700 11px 'Chakra Petch'}
.arx-info{flex:1;min-width:200px}
.arx-info b{display:block;word-break:break-word}
.arx-acoes{display:flex;gap:6px;flex-wrap:wrap}
.arx-acoes .btn{padding:6px 10px;font-size:12px}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
const arxTam = (n) => !n ? "" : n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
const arxExt = (nome) => { const m = /\.([a-z0-9]{1,5})$/i.exec(nome || ""); return m ? m[1].toUpperCase() : "ARQ"; };
const arxDono = () => (D.assinante && /everton/i.test(D.assinante.nome || "")) ? "Everton" : "Robles";
async function arxCarregar() {
  ARX.carregando = true; let r = null; try { r = await api("arq_listar"); } catch (e) {}
  ARX.carregando = false;
  if (r && r.ok) { ARX.itens = r.arquivos; if (r.pastas) ARX.pastas = r.pastas; ARX.erro = ""; } else { ARX.itens = []; ARX.erro = (r && r.erro) || "Não foi possível carregar os arquivos."; }
  if (tela === "arquivos") render();
}
function arxLerArquivo(f) { return new Promise((ok, falha) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result || "")); fr.onerror = falha; fr.readAsDataURL(f); }); }
async function arxAbrir(id, baixar) {
  const w = baixar ? null : window.open("", "_blank");
  let r = null; try { r = await api("arq_link", { id, baixar: !!baixar }); } catch (e) {}
  if (!(r && r.ok)) { if (w) w.close(); ARX.msg = (r && r.erro) || "Não foi possível abrir o arquivo."; return render(); }
  if (w) w.location.href = r.url; else { const a = document.createElement("a"); a.href = r.url; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); }
}
function arxRender(c) {
  if (ARX.itens === null && !ARX.carregando) arxCarregar();
  const op = (lista, at) => lista.map((p) => `<option${p === at ? " selected" : ""}>${esc(p)}</option>`).join("");
  const n = ARX.novo;
  const lista = (ARX.itens || []).filter((x) => (!ARX.pasta || x.pasta === ARX.pasta) && (!ARX.busca || (x.nome + " " + (x.descricao || "") + " " + x.pasta).toLowerCase().includes(ARX.busca.toLowerCase())));
  c.innerHTML = `<div class="topo"><div><h2>Arquivos da equipe</h2><p>Banco de documentos do Robles e do Everton: apresentações, propostas e arquivos finais, guardados no Ática. Só vocês dois enxergam esta área.</p></div></div>
  ${n ? `<div class="card"><div class="rotulo">Guardar arquivo</div><div class="adx-form">
    <label>Arquivo (até 15 MB: PDF, imagem, Word, Excel, PowerPoint…)<input id="ar-arq" type="file"></label>
    ${n.nomeArq ? `<div class="pequeno">Escolhido: ${esc(n.nomeArq)} · ${arxTam(n.tamanho)}</div>` : ""}
    <label>Nome<input id="ar-nome" maxlength="160" value="${esc(n.nome)}"></label>
    <div class="adx-2"><label>Pasta<select id="ar-pasta">${op(ARX.pastas, n.pasta)}</select></label><label>De quem é<select id="ar-dono">${op(["Robles", "Everton", "Ambos"], n.dono)}</select></label></div>
    <label>Descrição (opcional)<input id="ar-desc" maxlength="500" value="${esc(n.descricao)}"></label>
    ${ARX.erroForm ? `<div class="aviso critico"><span class="pequeno">${esc(ARX.erroForm)}</span></div>` : ""}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="ar-ok"${ARX.enviando ? " disabled" : ""}>${ARX.enviando ? "Enviando…" : "Guardar"}</button><button class="btn sec" id="ar-cancela">Cancelar</button></div>
  </div></div>` : ""}
  ${ARX.msg ? `<div class="aviso info" style="margin-top:10px"><span class="pequeno">${esc(ARX.msg)}</span></div>` : ""}
  <div class="agx-topo"><div class="adx-chips">${[["", "Todas"], ...ARX.pastas.map((p) => [p, p])].map(([k, t]) => `<button data-ar-pasta="${esc(k)}" class="${ARX.pasta === k ? "on" : ""}">${esc(t)}</button>`).join("")}</div>
    <input id="ar-busca" placeholder="Buscar arquivo" value="${esc(ARX.busca)}">
    ${n ? "" : `<button class="btn" id="ar-novo">+ Guardar arquivo</button>`}</div>
  ${ARX.erro ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(ARX.erro)}</span></div>` : ""}
  ${ARX.itens === null ? `<div class="carregando">Carregando arquivos…</div>` : !lista.length ? `<div class="vazio">${ARX.itens.length ? "Nenhum arquivo com esse filtro." : "Nenhum arquivo guardado ainda. Toque em “Guardar arquivo”."}</div>` :
  `<div class="arx-lista">${lista.map((x) => ARX.editar && ARX.editar.id === x.id ? `<div class="arx-item"><div class="adx-form" style="flex:1">
      <label>Nome<input id="ae-nome" maxlength="160" value="${esc(ARX.editar.nome)}"></label>
      <div class="adx-2"><label>Pasta<select id="ae-pasta">${op(ARX.pastas, ARX.editar.pasta)}</select></label><label>De quem é<select id="ae-dono">${op(["Robles", "Everton", "Ambos"], ARX.editar.dono)}</select></label></div>
      <label>Descrição<input id="ae-desc" maxlength="500" value="${esc(ARX.editar.descricao || "")}"></label>
      <div style="display:flex;gap:8px"><button class="btn" id="ae-ok">Salvar</button><button class="btn sec" id="ae-cancela">Cancelar</button></div></div></div>` :
    `<div class="arx-item"><div class="arx-ico">${esc(arxExt(x.nome))}</div><div class="arx-info"><b>${esc(x.nome)}</b>${x.descricao ? `<div class="pequeno">${esc(x.descricao)}</div>` : ""}<div class="pequeno">${esc(x.pasta)} · ${esc(x.dono)} · ${arxTam(x.tamanho)} · enviado por ${esc(x.enviado_por || "—")} em ${agxData(x.criado_em)}</div></div>
    <div class="arx-acoes"><button class="btn sec" data-ar-abrir="${x.id}">Abrir</button><button class="btn sec" data-ar-baixar="${x.id}">Baixar</button><button class="btn sec" data-ar-editar="${x.id}">Editar</button>${ARX.excluir === x.id ? `<button class="btn sec" data-ar-exc2="${x.id}" style="border-color:#c0392b;color:#e74c3c">Confirmar exclusão</button>` : `<button class="btn sec" data-ar-exc="${x.id}">Excluir</button>`}</div></div>`).join("")}</div>`}`;
  const q = (s) => c.querySelector(s);
  const lerNovo = () => { if (!ARX.novo || !q("#ar-nome")) return; ARX.novo.nome = q("#ar-nome").value; ARX.novo.pasta = q("#ar-pasta").value; ARX.novo.dono = q("#ar-dono").value; ARX.novo.descricao = q("#ar-desc").value; };
  c.querySelectorAll("[data-ar-pasta]").forEach((b) => b.onclick = () => { lerNovo(); ARX.pasta = b.dataset.arPasta; render(); });
  const bu = q("#ar-busca"); bu.oninput = () => { ARX.busca = bu.value; clearTimeout(ARX._t); ARX._t = setTimeout(() => { lerNovo(); render(); const e = document.getElementById("ar-busca"); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 300); };
  const nv = q("#ar-novo"); if (nv) nv.onclick = () => { ARX.novo = { nome: "", pasta: ARX.pasta || "Apresentações", dono: arxDono(), descricao: "", dados: "", mime: "", nomeArq: "", tamanho: 0 }; ARX.erroForm = ""; ARX.msg = ""; render(); };
  if (n) {
    q("#ar-cancela").onclick = () => { ARX.novo = null; ARX.erroForm = ""; render(); };
    q("#ar-arq").onchange = async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return; lerNovo();
      if (f.size > 15 * 1024 * 1024) { ARX.erroForm = "Esse arquivo passa de 15 MB. Compacte ou divida antes de guardar."; return render(); }
      try { ARX.novo.dados = await arxLerArquivo(f); ARX.novo.mime = f.type || "application/octet-stream"; ARX.novo.nomeArq = f.name; ARX.novo.tamanho = f.size; if (!ARX.novo.nome) ARX.novo.nome = f.name; ARX.erroForm = ""; }
      catch (x) { ARX.erroForm = "Não consegui ler esse arquivo."; }
      render();
    };
    q("#ar-ok").onclick = async () => {
      lerNovo(); ARX.erroForm = "";
      if (!ARX.novo.dados) { ARX.erroForm = "Escolha o arquivo."; return render(); }
      if (!ARX.novo.nome.trim()) ARX.novo.nome = ARX.novo.nomeArq;
      ARX.enviando = true; render(); let r = null;
      try { r = await api("arq_enviar", { nome: ARX.novo.nome, pasta: ARX.novo.pasta, dono: ARX.novo.dono, descricao: ARX.novo.descricao, mime: ARX.novo.mime, arquivo: ARX.novo.dados }); } catch (e) {}
      ARX.enviando = false;
      if (r && r.ok) { ARX.msg = "Arquivo guardado: " + ARX.novo.nome; ARX.novo = null; await arxCarregar(); } else { ARX.erroForm = (r && r.erro) || "Não foi possível guardar. Se o arquivo for grande, tente de novo em uma conexão melhor."; }
      render();
    };
  }
  c.querySelectorAll("[data-ar-abrir]").forEach((b) => b.onclick = () => arxAbrir(b.dataset.arAbrir, false));
  c.querySelectorAll("[data-ar-baixar]").forEach((b) => b.onclick = () => arxAbrir(b.dataset.arBaixar, true));
  c.querySelectorAll("[data-ar-editar]").forEach((b) => b.onclick = () => { lerNovo(); const x = ARX.itens.find((i) => i.id === b.dataset.arEditar); ARX.editar = { ...x }; render(); });
  c.querySelectorAll("[data-ar-exc]").forEach((b) => b.onclick = () => { lerNovo(); ARX.excluir = b.dataset.arExc; render(); });
  c.querySelectorAll("[data-ar-exc2]").forEach((b) => b.onclick = async () => { let r = null; try { r = await api("arq_excluir", { id: b.dataset.arExc2 }); } catch (e) {} ARX.excluir = ""; ARX.msg = r && r.ok ? "Arquivo excluído." : ((r && r.erro) || "Não foi possível excluir."); await arxCarregar(); render(); });
  if (ARX.editar && q("#ae-ok")) {
    q("#ae-cancela").onclick = () => { ARX.editar = null; render(); };
    q("#ae-ok").onclick = async () => { const e = { id: ARX.editar.id, nome: q("#ae-nome").value, pasta: q("#ae-pasta").value, dono: q("#ae-dono").value, descricao: q("#ae-desc").value }; let r = null; try { r = await api("arq_editar", e); } catch (x) {} ARX.msg = r && r.ok ? "Alterações salvas." : ((r && r.erro) || "Não foi possível salvar."); ARX.editar = null; await arxCarregar(); render(); };
  }
}
ICON.arquivos = '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 11v5M9.5 13.5 12 11l2.5 2.5"/>';
const _arxMontarMenu = montarMenu;
montarMenu = function () {
  _arxMontarMenu();
  if (!(D && D.assinante && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu) return;
  menu.querySelectorAll('[data-t="arquivos"]').forEach((b) => b.remove());
  const ref = menu.querySelector('[data-t="conta"]');
  const b = document.createElement("button"); b.dataset.t = "arquivos"; if (tela === "arquivos") b.className = "ativo";
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICON.arquivos}</svg><span class="nl">Arquivos da equipe</span><span class="nc">Arquivos</span>`;
  b.onclick = () => irPara("arquivos", ""); menu.insertBefore(b, ref || null);
};
const _arxRenderTela = renderTela;
renderTela = function (c, a, primeiro, docs) {
  if (tela !== "arquivos") return _arxRenderTela(c, a, primeiro, docs);
  if (!(D.assinante && D.assinante.crm)) { tela = "painel"; return _arxRenderTela(c, a, primeiro, docs); }
  try { usoTela(); } catch (e) {}
  try { waxParar(); wpxParar(); } catch (e) {}
  arxRender(c);
};
try { if (D && D.assinante) montarMenu(); } catch (e) {}
