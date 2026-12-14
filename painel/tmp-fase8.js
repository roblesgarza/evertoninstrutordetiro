
// ================= Assinaturas: teste com prazo, comprovantes, bloqueio e Pagamentos (Robles e Everton) — 14/12/2026 =================
const PGX_WA = "5517991364877";
let PGX = { dados: null, carregando: false, erro: "", aba: "conferir", msg: "", reg: null, busca: "", achados: null, enviando: false, erroForm: "" };
let BLQ = { arq: null, plano: "acompanhamento", valor: "", forma: "Pix", enviando: false, erro: "", ok: "" };
(function () {
  const css = `
.pgx-item{background:var(--card,#141418);border:1px solid var(--line);border-radius:8px;padding:12px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:8px}
.pgx-item .arx-info{flex:1;min-width:220px}
.pgx-tag{font:600 11px 'Chakra Petch';letter-spacing:.05em;text-transform:uppercase;padding:2px 8px;border-radius:4px;border:1px solid var(--line)}
.pgx-tag.ok{border-color:#2e8b57;color:#4cc38a}.pgx-tag.alerta{border-color:var(--ouro);color:var(--ouro)}.pgx-tag.ruim{border-color:#c0392b;color:#e74c3c}
.pgx-faixa{border:1px solid var(--ouro);background:rgba(201,162,74,.08);padding:10px 14px;border-radius:8px;margin-bottom:12px}
.blq{max-width:560px;margin:20px auto}
.blq h2{margin:0 0 6px}
.blq .planos{display:grid;gap:8px;margin:14px 0}
.blq .plano{border:1px solid var(--line);border-radius:8px;padding:10px 14px}
.blq .plano b{color:var(--ouro)}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
const pgxData = (d) => d ? new Date(d).toLocaleDateString("pt-BR") : "";
const pgxReais = (v) => v == null ? "" : "R$ " + Number(v).toFixed(2).replace(".", ",");
const pgxTag = (sit) => { const c = /pago|confirmado/.test(sit) ? "ok" : /acabando|análise|em_analise/.test(sit) ? "alerta" : /aguardando|vencido|recusado/.test(sit) ? "ruim" : ""; return `<span class="pgx-tag ${c}">${esc(String(sit).replace("em_analise", "em análise"))}</span>`; };
const pgxLer = (f) => new Promise((ok, falha) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result || "")); fr.onerror = falha; fr.readAsDataURL(f); });

// ---- 1) Cadastro: dias de teste grátis ----
let CADX_DIAS = 7;
const _pgxApi = api;
api = async function (acao, corpo) {
  if (acao === "admin_cadastrar" && corpo && (corpo.tipo || "cac") === "cac" && (corpo.plano || "teste") === "teste") corpo = { ...corpo, dias_teste: CADX_DIAS };
  const r = await _pgxApi(acao, corpo);
  if (acao === "admin_cadastrar" && r && r.ok && r.teste_ate) setTimeout(() => { try { CADX.msg = (CADX.msg ? CADX.msg + " " : "") + "Teste grátis até " + pgxData(r.teste_ate) + "."; render(); } catch (e) {} }, 50);
  return r;
};
function pgxCampoDias() {
  const sel = document.getElementById("cx-plano"); if (!sel || document.getElementById("cx-dias")) return;
  if (typeof CADX === "undefined" || CADX.tipo !== "cac" || sel.value !== "teste") return;
  const fim = new Date(Date.now() + CADX_DIAS * 86400000).toLocaleDateString("pt-BR");
  const lab = sel.closest("label");
  lab.insertAdjacentHTML("afterend", `<label>Dias de teste grátis (7 a 15)<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><input id="cx-dias" type="number" min="1" max="30" value="${CADX_DIAS}" style="width:90px">${[7, 10, 15].map((d) => `<button type="button" class="btn sec" data-cx-dias="${d}" style="padding:6px 10px">${d} dias</button>`).join("")}<span class="pequeno" id="cx-dias-fim">Termina em ${fim}. Depois bloqueia sozinho e avisa vocês para efetivar a venda.</span></div></label>`);
  const inp = document.getElementById("cx-dias");
  const atual = () => { const n = Math.max(1, Math.min(30, Math.round(Number(inp.value) || 7))); CADX_DIAS = n; document.getElementById("cx-dias-fim").textContent = "Termina em " + new Date(Date.now() + n * 86400000).toLocaleDateString("pt-BR") + ". Depois bloqueia sozinho e avisa vocês para efetivar a venda."; };
  inp.oninput = atual;
  document.querySelectorAll("[data-cx-dias]").forEach((b) => b.onclick = () => { inp.value = b.dataset.cxDias; atual(); });
}
new MutationObserver(() => { try { pgxCampoDias(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true });

// ---- 2) Bloqueio do assinante (teste terminou / plano venceu) ----
function blqRender(c, ac) {
  const venceu = !!ac.acesso_ate;
  c.innerHTML = `<div class="blq card">
    <div class="rotulo">${venceu ? "Plano vencido" : "Teste grátis encerrado"}</div>
    <h2>${venceu ? "Seu plano do Ática venceu" : "Seu teste grátis terminou"}</h2>
    <p class="pequeno">Seus documentos continuam guardados e seguros. Para voltar a usar, assine um plano e envie o comprovante aqui. A liberação é imediata e a equipe confere o pagamento em seguida.</p>
    <div class="planos">
      <div class="plano"><b>Acompanhamento · R$ 249/ano</b><div class="pequeno">Documentos, avisos, habitualidade, munição, balística, IPSC, desafios, caça e WhatsApp com IA.</div></div>
      <div class="plano"><b>Com renovação · R$ 497/ano</b><div class="pequeno">Tudo do Acompanhamento, com a renovação da documentação acompanhada até o fim.</div></div>
    </div>
    <p class="pequeno">Para receber os dados de pagamento (Pix), fale com a gente: <a href="https://wa.me/${PGX_WA}?text=${encodeURIComponent("Olá! Quero assinar o Ática. Pode me passar os dados de pagamento?")}" target="_blank" rel="noopener">WhatsApp do Ática (17) 99136-4877</a>.</p>
    ${BLQ.ok ? `<div class="aviso info"><span class="pequeno">${esc(BLQ.ok)}</span></div>` : `<div class="adx-form">
      <div class="adx-2"><label>Plano<select id="bq-plano"><option value="acompanhamento"${BLQ.plano === "acompanhamento" ? " selected" : ""}>Acompanhamento (R$ 249/ano)</option><option value="renovacao"${BLQ.plano === "renovacao" ? " selected" : ""}>Com renovação (R$ 497/ano)</option></select></label>
      <label>Forma<select id="bq-forma">${["Pix", "Transferência", "Depósito"].map((f) => `<option${BLQ.forma === f ? " selected" : ""}>${f}</option>`).join("")}</select></label></div>
      <label>Valor pago (R$)<input id="bq-valor" inputmode="decimal" placeholder="249,00" value="${esc(BLQ.valor)}"></label>
      <label>Comprovante (foto ou PDF)<input id="bq-arq" type="file" accept="application/pdf,image/*"></label>
      ${BLQ.arq ? `<div class="pequeno">Anexado: ${esc(BLQ.arq.nome)}</div>` : ""}
      ${BLQ.erro ? `<div class="aviso critico"><span class="pequeno">${esc(BLQ.erro)}</span></div>` : ""}
      <button class="btn" id="bq-ok"${BLQ.enviando ? " disabled" : ""}>${BLQ.enviando ? "Enviando…" : "Enviar comprovante e liberar"}</button>
    </div>`}
  </div>`;
  const q = (s) => c.querySelector(s); if (!q("#bq-ok")) return;
  const ler = () => { BLQ.plano = q("#bq-plano").value; BLQ.forma = q("#bq-forma").value; BLQ.valor = q("#bq-valor").value; };
  q("#bq-arq").onchange = async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; ler(); if (f.size > 10 * 1048576) { BLQ.erro = "Arquivo acima de 10 MB."; return render(); } try { BLQ.arq = { nome: f.name, dados: await pgxLer(f), mime: f.type || "image/jpeg" }; BLQ.erro = ""; } catch (x) { BLQ.erro = "Não consegui ler o arquivo."; } render(); };
  q("#bq-ok").onclick = async () => {
    ler(); if (!BLQ.arq) { BLQ.erro = "Anexe o comprovante."; return render(); }
    BLQ.enviando = true; BLQ.erro = ""; render(); let r = null;
    try { r = await api("pag_enviar_comprovante", { plano: BLQ.plano, valor: BLQ.valor, forma: BLQ.forma, arquivo: BLQ.arq.dados, mime: BLQ.arq.mime }); } catch (e) {}
    BLQ.enviando = false;
    if (r && r.ok) { BLQ.ok = "Comprovante recebido! Seu acesso foi liberado. A equipe confere o pagamento e confirma em seguida."; render(); setTimeout(() => location.reload(), 2500); }
    else { BLQ.erro = (r && r.erro) || "Não foi possível enviar. Tente de novo."; render(); }
  };
}

// ---- 3) Pagamentos (Robles e Everton) ----
async function pgxCarregar() { PGX.carregando = true; let r = null; try { r = await api("pag_listar"); } catch (e) {} PGX.carregando = false; if (r && r.ok) { PGX.dados = r; PGX.erro = ""; } else { PGX.dados = { pagamentos: [], assinantes: [], planos: {} }; PGX.erro = (r && r.erro) || "Não foi possível carregar."; } if (tela === "pagamentos") render(); }
async function pgxComprovante(id) { const w = window.open("", "_blank"); let r = null; try { r = await api("pag_comprovante", { id }); } catch (e) {} if (r && r.ok) w.location.href = r.url; else { w.close(); PGX.msg = (r && r.erro) || "Não foi possível abrir."; render(); } }
function pgxRender(c) {
  if (PGX.dados === null && !PGX.carregando) pgxCarregar();
  const d = PGX.dados || { pagamentos: [], assinantes: [], planos: {} };
  const conferir = d.pagamentos.filter((p) => p.situacao === "em_analise");
  const testes = d.assinantes.filter((a) => /teste/.test(a.situacao)).sort((a, b) => String(a.teste_ate).localeCompare(String(b.teste_ate)));
  const aguardando = d.assinantes.filter((a) => /aguardando|vencido/.test(a.situacao));
  const pagos = d.pagamentos.filter((p) => p.situacao === "confirmado");
  const mes = new Date().toISOString().slice(0, 7);
  const recMes = pagos.filter((p) => String(p.criado_em).slice(0, 7) === mes).reduce((s, p) => s + (Number(p.valor) || 0), 0);
  const abas = [["conferir", "Conferir (" + conferir.length + ")"], ["testes", "Em teste (" + testes.length + ")"], ["aguardando", "Aguardando pagamento (" + aguardando.length + ")"], ["pagos", "Pagos"], ["registrar", "+ Registrar pagamento"]];
  const nomePlano = (k) => (d.planos && d.planos[k]) || k || "";
  let corpo = "";
  if (PGX.aba === "conferir") corpo = !conferir.length ? `<div class="vazio">Nenhum comprovante para conferir.</div>` : conferir.map((p) => `<div class="pgx-item"><div class="arx-info"><b>${esc(p.nome)}</b><div class="pequeno">${esc(nomePlano(p.plano))} · ${pgxReais(p.valor)} · ${esc(p.forma || "")} · enviado em ${pgxData(p.criado_em)} ${p.origem === "assinante" ? "pelo assinante" : "por " + esc(p.cadastrado_por || "")}</div><div class="pequeno">Acesso liberado de forma provisória por 3 dias até vocês conferirem no banco.</div></div><div class="arx-acoes">${p.tem_comprovante ? `<button class="btn sec" data-pg-comp="${p.id}">Ver comprovante</button>` : ""}<button class="btn" data-pg-ok="${p.id}">Confirmar</button><button class="btn sec" data-pg-rec="${p.id}">Recusar</button></div></div>`).join("");
  else if (PGX.aba === "testes") corpo = !testes.length ? `<div class="vazio">Ninguém em teste com prazo.</div>` : testes.map((a) => `<div class="pgx-item"><div class="arx-info"><b>${esc(a.nome)}</b><div class="pequeno">Teste até ${pgxData(a.teste_ate)} · ${esc(admxFone ? admxFone(a.whatsapp) : a.whatsapp)}</div></div>${pgxTag(a.situacao)}<div class="arx-acoes"><button class="btn sec" data-pg-mais="${a.id}" data-dias="7">+7 dias</button><button class="btn" data-pg-reg="${a.id}" data-nome="${esc(a.nome)}">Registrar pagamento</button></div></div>`).join("");
  else if (PGX.aba === "aguardando") corpo = !aguardando.length ? `<div class="vazio">Ninguém aguardando pagamento.</div>` : aguardando.map((a) => `<div class="pgx-item"><div class="arx-info"><b>${esc(a.nome)}</b><div class="pequeno">${a.acesso_ate ? "Plano venceu em " + pgxData(a.acesso_ate) : "Teste terminou em " + pgxData(a.teste_ate)} · acesso bloqueado</div></div>${pgxTag(a.situacao)}<div class="arx-acoes"><a class="btn sec" target="_blank" rel="noopener" href="https://wa.me/${esc(String(a.whatsapp || "").replace(/\D/g, ""))}">WhatsApp</a><button class="btn sec" data-pg-mais="${a.id}" data-dias="7">+7 dias de teste</button><button class="btn" data-pg-reg="${a.id}" data-nome="${esc(a.nome)}">Registrar pagamento</button></div></div>`).join("");
  else if (PGX.aba === "pagos") corpo = !pagos.length ? `<div class="vazio">Nenhum pagamento confirmado ainda.</div>` : pagos.map((p) => `<div class="pgx-item"><div class="arx-info"><b>${esc(p.nome)}</b><div class="pequeno">${esc(nomePlano(p.plano))} · ${pgxReais(p.valor)} · ${esc(p.forma || "")} · ${pgxData(p.criado_em)} · registrado por ${esc(p.cadastrado_por || "—")}${p.conferido_por ? " · conferido por " + esc(p.conferido_por) : ""}</div></div>${pgxTag("pago")}${p.tem_comprovante ? `<div class="arx-acoes"><button class="btn sec" data-pg-comp="${p.id}">Ver comprovante</button></div>` : ""}</div>`).join("");
  else {
    const g = PGX.reg || { assinante_id: "", nome: "", plano: "acompanhamento", valor: "", forma: "Pix", arq: null, avisar: true };
    PGX.reg = g;
    corpo = `<div class="card"><div class="rotulo">Registrar pagamento</div><div class="adx-form">
      ${g.assinante_id ? `<div>Assinante: <b>${esc(g.nome)}</b> <button class="btn sec" id="rg-troca" style="padding:4px 8px">trocar</button></div>` : `<label>Buscar assinante (nome ou WhatsApp)<input id="rg-busca" value="${esc(PGX.busca)}" placeholder="Digite pelo menos 2 letras"></label>${(PGX.achados || []).map((a) => `<button class="btn sec" data-rg-esc="${a.id}" data-nome="${esc(a.nome)}" style="text-align:left">${esc(a.nome)} · ${esc(a.situacao)}</button>`).join("")}`}
      <div class="adx-2"><label>Plano<select id="rg-plano">${Object.entries(d.planos || {}).filter(([k]) => k !== "teste").map(([k, t]) => `<option value="${esc(k)}"${g.plano === k ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      <label>Forma<select id="rg-forma">${["Pix", "Transferência", "Depósito", "Dinheiro", "Cartão", "Outro"].map((f) => `<option${g.forma === f ? " selected" : ""}>${f}</option>`).join("")}</select></label></div>
      <label>Valor (R$)<input id="rg-valor" inputmode="decimal" placeholder="249,00" value="${esc(g.valor)}"></label>
      <label>Comprovante (foto ou PDF)<input id="rg-arq" type="file" accept="application/pdf,image/*"></label>
      ${g.arq ? `<div class="pequeno">Anexado: ${esc(g.arq.nome)}</div>` : ""}
      <label style="display:flex;gap:8px;align-items:center"><input id="rg-avisar" type="checkbox" style="width:auto"${g.avisar ? " checked" : ""}> Avisar o assinante pelo WhatsApp do Ática</label>
      ${PGX.erroForm ? `<div class="aviso critico"><span class="pequeno">${esc(PGX.erroForm)}</span></div>` : ""}
      <button class="btn" id="rg-ok"${PGX.enviando ? " disabled" : ""}>${PGX.enviando ? "Salvando…" : "Registrar e liberar 1 ano"}</button>
    </div></div>`;
  }
  c.innerHTML = `<div class="topo"><div><h2>Pagamentos</h2><p>Testes grátis, comprovantes e liberações. Só o Robles e o Everton enxergam esta área. Vale para os cadastros novos; a base antiga não tem prazo até vocês decidirem.</p></div></div>
    <div class="pgx-faixa pequeno">Recebido no mês: <b>${pgxReais(recMes)}</b> · Comprovantes para conferir: <b>${conferir.length}</b> · Em teste: <b>${testes.length}</b> · Aguardando pagamento: <b>${aguardando.length}</b></div>
    <div class="adx-chips">${abas.map(([k, t]) => `<button data-pg-aba="${k}" class="${PGX.aba === k ? "on" : ""}">${esc(t)}</button>`).join("")}</div>
    ${PGX.msg ? `<div class="aviso info" style="margin-top:10px"><span class="pequeno">${esc(PGX.msg)}</span></div>` : ""}
    ${PGX.erro ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(PGX.erro)}</span></div>` : ""}
    ${PGX.dados === null ? `<div class="carregando">Carregando…</div>` : `<div style="margin-top:10px">${corpo}</div>`}`;
  const q = (s) => c.querySelector(s);
  const lerReg = () => { if (!PGX.reg || !q("#rg-plano")) return; PGX.reg.plano = q("#rg-plano").value; PGX.reg.forma = q("#rg-forma").value; PGX.reg.valor = q("#rg-valor").value; PGX.reg.avisar = q("#rg-avisar").checked; };
  c.querySelectorAll("[data-pg-aba]").forEach((b) => b.onclick = () => { lerReg(); PGX.aba = b.dataset.pgAba; PGX.msg = ""; render(); });
  c.querySelectorAll("[data-pg-comp]").forEach((b) => b.onclick = () => pgxComprovante(b.dataset.pgComp));
  const decidir = async (id, decisao) => { let r = null; try { r = await api("pag_conferir", { id, decisao }); } catch (e) {} PGX.msg = r && r.ok ? (decisao === "confirmar" ? "Pagamento confirmado: acesso liberado por 1 ano e assinante avisado." : "Pagamento recusado: acesso bloqueado de novo e assinante avisado.") : ((r && r.erro) || "Não foi possível."); await pgxCarregar(); };
  c.querySelectorAll("[data-pg-ok]").forEach((b) => b.onclick = () => decidir(b.dataset.pgOk, "confirmar"));
  c.querySelectorAll("[data-pg-rec]").forEach((b) => b.onclick = () => { if (b.dataset.conf) return decidir(b.dataset.pgRec, "recusar"); b.dataset.conf = "1"; b.textContent = "Confirmar recusa"; b.style.color = "#e74c3c"; });
  c.querySelectorAll("[data-pg-mais]").forEach((b) => b.onclick = async () => { let r = null; try { r = await api("pag_prazo", { assinante_id: b.dataset.pgMais, dias: Number(b.dataset.dias) }); } catch (e) {} PGX.msg = r && r.ok ? "Teste estendido até " + pgxData(r.teste_ate) + "." : ((r && r.erro) || "Não foi possível."); await pgxCarregar(); });
  c.querySelectorAll("[data-pg-reg]").forEach((b) => b.onclick = () => { PGX.reg = { assinante_id: b.dataset.pgReg, nome: b.dataset.nome, plano: "acompanhamento", valor: "", forma: "Pix", arq: null, avisar: true }; PGX.aba = "registrar"; PGX.erroForm = ""; render(); });
  if (PGX.aba === "registrar") {
    const bu = q("#rg-busca"); if (bu) bu.oninput = () => { PGX.busca = bu.value; clearTimeout(PGX._t); PGX._t = setTimeout(async () => { lerReg(); let r = null; try { r = await api("pag_buscar", { q: PGX.busca }); } catch (e) {} PGX.achados = r && r.ok ? r.itens : []; render(); const e = document.getElementById("rg-busca"); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 400); };
    c.querySelectorAll("[data-rg-esc]").forEach((b) => b.onclick = () => { lerReg(); PGX.reg.assinante_id = b.dataset.rgEsc; PGX.reg.nome = b.dataset.nome; PGX.achados = null; PGX.busca = ""; render(); });
    const tr = q("#rg-troca"); if (tr) tr.onclick = () => { lerReg(); PGX.reg.assinante_id = ""; PGX.reg.nome = ""; render(); };
    q("#rg-arq").onchange = async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; lerReg(); if (f.size > 10 * 1048576) { PGX.erroForm = "Arquivo acima de 10 MB."; return render(); } try { PGX.reg.arq = { nome: f.name, dados: await pgxLer(f), mime: f.type || "image/jpeg" }; PGX.erroForm = ""; } catch (x) { PGX.erroForm = "Não consegui ler o arquivo."; } render(); };
    q("#rg-ok").onclick = async () => {
      lerReg(); const g = PGX.reg; PGX.erroForm = "";
      if (!g.assinante_id) { PGX.erroForm = "Escolha o assinante."; return render(); }
      if (!g.arq) { PGX.erroForm = "Anexe o comprovante."; return render(); }
      PGX.enviando = true; render(); let r = null;
      try { r = await api("pag_registrar", { assinante_id: g.assinante_id, plano: g.plano, valor: g.valor, forma: g.forma, arquivo: g.arq.dados, mime: g.arq.mime, avisar: g.avisar }); } catch (e) {}
      PGX.enviando = false;
      if (r && r.ok) { PGX.msg = "Pagamento registrado: " + g.nome + " liberado até " + pgxData(r.acesso_ate) + "."; PGX.reg = null; PGX.aba = "pagos"; await pgxCarregar(); }
      else { PGX.erroForm = (r && r.erro) || "Não foi possível registrar."; }
      render();
    };
  }
}

// ---- menu e telas ----
ICON.pagamentos = '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>';
const _pgxMontarMenu = montarMenu;
montarMenu = function () {
  _pgxMontarMenu();
  if (!(D && D.assinante && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu) return;
  menu.querySelectorAll('[data-t="pagamentos"]').forEach((b) => b.remove());
  const ref = menu.querySelector('[data-t="conta"]');
  const b = document.createElement("button"); b.dataset.t = "pagamentos"; if (tela === "pagamentos") b.className = "ativo";
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICON.pagamentos}</svg><span class="nl">Pagamentos</span><span class="nc">Pag.</span>`;
  b.onclick = () => irPara("pagamentos", ""); menu.insertBefore(b, ref || null);
};
const _pgxRenderTela = renderTela;
renderTela = function (c, a, primeiro, docs) {
  const ac = D && D.assinante && D.assinante.acesso;
  if (ac && ac.bloqueado && !D.assinante.admin && tela !== "conta") { try { waxParar(); wpxParar(); } catch (e) {} return blqRender(c, ac); }
  if (tela === "pagamentos") {
    if (!(D.assinante && D.assinante.crm)) { tela = "painel"; return _pgxRenderTela(c, a, primeiro, docs); }
    try { usoTela(); } catch (e) {} try { waxParar(); wpxParar(); } catch (e) {}
    return pgxRender(c);
  }
  const r = _pgxRenderTela(c, a, primeiro, docs);
  try {
    if (ac && ac.controle && !D.assinante.admin && (tela === "painel" || tela === "") && /acabando|análise/.test(ac.situacao) && !c.querySelector(".pgx-faixa")) {
      const txt = /análise/.test(ac.situacao) ? "Recebemos seu comprovante. O acesso está liberado enquanto a equipe confere o pagamento." : "Seu teste grátis termina em " + pgxData(ac.teste_ate) + ". Para continuar, fale com a gente pelo WhatsApp do Ática.";
      c.insertAdjacentHTML("afterbegin", `<div class="pgx-faixa pequeno">${esc(txt)}</div>`);
    }
  } catch (e) {}
  return r;
};
try { if (D && D.assinante) { montarMenu(); if (D.assinante.acesso && D.assinante.acesso.bloqueado) render(); } } catch (e) {}
