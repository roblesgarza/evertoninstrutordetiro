// ---------- Administração: abas, cadastro por tipo, CRM (só Robles e Everton) e WhatsApp do Ática no painel — 14/12/2026 ----------
let ADMX = { aba: "geral" };
const ADMX_ABAS = () => [["geral", "Visão geral"], ["cadastro", "Cadastrar"], ...(D.assinante && D.assinante.crm ? [["crm", "CRM"]] : []), ["whats", "WhatsApp"]];
(function () {
  const css = `
.adx-abas{display:flex;gap:0;margin:4px 0 14px;flex-wrap:wrap}
.adx-abas button{flex:1;min-width:90px}
.adx-chips{display:flex;gap:6px;flex-wrap:wrap}
.adx-chips button{background:none;border:1px solid var(--line);color:var(--sub);padding:6px 10px;font:600 11px 'Chakra Petch';letter-spacing:.06em;text-transform:uppercase;cursor:pointer;border-radius:4px}
.adx-chips button.on{background:var(--ouro);color:#0A0A0C;border-color:var(--ouro)}
.adx-funil{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:10px}
.adx-funil button{background:none;border:1px solid var(--line);color:inherit;padding:8px 4px;cursor:pointer;border-radius:4px;text-align:center}
.adx-funil button b{display:block;font-size:20px}
.adx-funil button span{font-size:10px;color:var(--sub);text-transform:uppercase;letter-spacing:.05em}
.adx-funil button.on{border-color:var(--ouro);color:var(--ouro)}
@media(max-width:640px){.adx-funil{grid-template-columns:repeat(3,1fr)}}
.adx-form{display:grid;gap:10px;margin-top:10px}
.adx-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:560px){.adx-2{grid-template-columns:1fr}}
.adx-item{cursor:pointer}
.adx-item:hover{border-color:var(--ouro)}
.adx-atraso{color:#E5484D}
.adx-wa{display:grid;grid-template-columns:320px 1fr;gap:12px;min-height:520px}
@media(max-width:820px){.adx-wa{grid-template-columns:1fr}.adx-wa.aberta .adx-wa-lista{display:none}.adx-wa:not(.aberta) .adx-wa-conv{display:none}}
.adx-wa-lista{display:flex;flex-direction:column;gap:6px;max-height:70vh;overflow:auto}
.adx-wa-c{padding:10px;border:1px solid var(--line);border-radius:6px;cursor:pointer;background:none;color:inherit;text-align:left;width:100%}
.adx-wa-c.on{border-color:var(--ouro)}
.adx-wa-c .t{display:flex;justify-content:space-between;gap:8px}
.adx-wa-c .pequeno{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adx-bola{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ouro);margin-right:6px;vertical-align:middle}
.adx-wa-conv{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:6px;min-height:520px}
.adx-wa-topo{padding:10px 12px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
.adx-msgs{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;max-height:60vh}
.adx-msg{max-width:78%;padding:8px 10px;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.4}
.adx-msg.in{align-self:flex-start;background:rgba(255,255,255,.06)}
.adx-msg.out{align-self:flex-end;background:rgba(226,182,87,.16)}
.adx-msg small{display:block;margin-top:4px;font-size:10px;color:var(--sub)}
.adx-dia{align-self:center;font-size:11px;color:var(--sub);margin:6px 0}
.adx-env{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}
.adx-env textarea{flex:1;min-height:44px;max-height:160px;resize:vertical}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();

const admxFone = (f) => { const d = String(f || "").replace(/\D/g, ""); const n = d.startsWith("55") && d.length >= 12 ? d.slice(2) : d; return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length === 10 ? `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}` : d; };
const admxHora = (iso) => { if (!iso) return ""; const d = new Date(iso), hoje = new Date(); return d.toDateString() === hoje.toDateString() ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }); };
const admxHoje = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

// abas no topo da Administração
const _admxRenderBase = renderAdmin, _admxCadHtmlBase = admCadHtml;
admCadHtml = function () { return ""; }; // o cadastro saiu da visão geral e ganhou aba própria
function admxAbasHtml() { return `<div class="ip-fator adx-abas">${ADMX_ABAS().map(([k, t]) => `<button data-adx-aba="${k}" class="${ADMX.aba === k ? "on" : ""}">${t}</button>`).join("")}</div>`; }
function admxAbasLigar(c) { c.querySelectorAll("[data-adx-aba]").forEach((b) => b.onclick = () => { ADMX.aba = b.dataset.adxAba; if (ADMX.aba !== "whats") waxParar(); render(); }); }
renderAdmin = function (c) {
  if (!ADMX_ABAS().some((a) => a[0] === ADMX.aba)) ADMX.aba = "geral";
  if (ADMX.aba === "geral") {
    _admxRenderBase(c);
    const topo = c.querySelector(".topo"); if (topo) topo.insertAdjacentHTML("afterend", admxAbasHtml());
    return admxAbasLigar(c);
  }
  const sub = { cadastro: "Cadastre CACs, despachantes e instrutores. O Ática cria a conta e manda as boas-vindas pelo WhatsApp.", crm: "Prospecção do Ática. Só o Robles e o Everton enxergam esta aba.", whats: "As conversas do WhatsApp do Ática. Quando você responde por aqui, a IA para de responder aquele contato por 12 horas." }[ADMX.aba];
  c.innerHTML = `<button class="voltar-hub" id="ad-volta">‹ Conta</button><div class="topo"><div><h2>Administração</h2><p>${sub}</p></div></div>` + admxAbasHtml() + '<div id="adx-corpo"></div>';
  c.querySelector("#ad-volta").onclick = () => { waxParar(); irPara("conta", ""); };
  admxAbasLigar(c);
  const corpo = c.querySelector("#adx-corpo");
  if (ADMX.aba === "cadastro") return cadxRender(corpo);
  if (ADMX.aba === "crm") return crmxRender(corpo);
  if (ADMX.aba === "whats") return waxRender(corpo);
};

// ================= Cadastro por tipo =================
let CADX = { tipo: "cac", v: { nome: "", whatsapp: "", email: "", empresa: "", cidade: "", uf: "SP", plano: "teste", valor: "", forma: "Pix", avisar: true }, arq: null, enviando: false, msg: "", erro: "", crmId: "" };
const CADX_TIPOS = { cac: ["CAC / atirador", "Assinante do Ática: documentos, avisos e habitualidade."], despachante: ["Despachante", "Cadastra clientes, vê vencimentos e recebe pedidos de renovação prontos."], instrutor: ["Instrutor", "Registra laudos de capacidade técnica e compartilha com os alunos."] };
function cadxRender(c) {
  const v = CADX.v, op = (k, t, at) => `<option value="${k}"${k === at ? " selected" : ""}>${esc(t)}</option>`, pro = CADX.tipo !== "cac";
  const dinheiro = (n) => n == null ? "" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  if (ADMCAD.lista === null && !ADMCAD.carregandoLista) admCadLista();
  const lista = ADMCAD.lista || [];
  c.innerHTML = `<div class="card">
    <div class="rotulo">Tipo de cadastro</div>
    <div class="ip-fator ad-filtros">${Object.entries(CADX_TIPOS).map(([k, t]) => `<button data-cadx-tipo="${k}" class="${CADX.tipo === k ? "on" : ""}">${t[0]}</button>`).join("")}</div>
    <p class="pequeno" style="margin:8px 0 0">${esc(CADX_TIPOS[CADX.tipo][1])}${pro ? " A conta já entra aprovada, sem esperar análise." : ""}</p>
    ${CADX.msg ? `<div class="aviso info" style="margin-top:10px"><span class="pequeno">${esc(CADX.msg)}</span></div>` : ""}
    ${CADX.crmId ? `<div class="pequeno" style="margin-top:8px">Vindo do CRM: ao cadastrar, o contato passa para <b>Fechado</b>.</div>` : ""}
    <div class="adx-form">
      <label>${pro ? "Nome do responsável" : "Nome completo"}<input id="cx-nome" maxlength="80" value="${esc(v.nome)}"></label>
      <div class="adx-2"><label>WhatsApp (com DDD)<input id="cx-wpp" inputmode="tel" placeholder="(17) 99999-9999" value="${esc(v.whatsapp)}"></label>
      <label>E-mail (opcional)<input id="cx-email" type="email" maxlength="120" value="${esc(v.email)}"></label></div>
      ${pro ? `<label>${CADX.tipo === "despachante" ? "Nome do escritório / empresa" : "Nome profissional"} (opcional)<input id="cx-empresa" maxlength="120" value="${esc(v.empresa)}"></label>
      <div class="adx-2"><label>Cidade<input id="cx-cidade" maxlength="80" value="${esc(v.cidade)}"></label><label>UF<input id="cx-uf" maxlength="2" value="${esc(v.uf)}"></label></div>` : ""}
      <label>Plano<select id="cx-plano">${Object.entries(ADMCAD_PLANOS).map(([k, t]) => op(k, t, v.plano)).join("")}</select></label>
      ${v.plano !== "teste" ? `<div class="adx-2"><label>Valor pago (R$)<input id="cx-valor" inputmode="decimal" placeholder="249,00" value="${esc(v.valor)}"></label>
      <label>Forma de pagamento<select id="cx-forma">${["Pix", "Dinheiro", "Cartão", "Transferência", "Outro"].map((f) => op(f, f, v.forma)).join("")}</select></label></div>` : ""}
      <label>Comprovante de pagamento ${v.plano !== "teste" ? "(obrigatório)" : "(opcional)"}<input id="cx-arq" type="file" accept="application/pdf,image/*"></label>
      ${CADX.arq ? `<div class="pequeno">Anexado: ${esc(CADX.arq.nome)}</div>` : ""}
      <label style="display:flex;gap:8px;align-items:center"><input id="cx-avisar" type="checkbox" style="width:auto"${v.avisar ? " checked" : ""}> Mandar boas-vindas pelo WhatsApp do Ática</label>
      ${CADX.erro ? `<div class="aviso critico"><span class="pequeno">${esc(CADX.erro)}</span></div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="cx-ok"${CADX.enviando ? " disabled" : ""}>${CADX.enviando ? "Cadastrando…" : "Cadastrar " + CADX_TIPOS[CADX.tipo][0].split(" ")[0]}</button><button class="btn sec" id="cx-limpa">Limpar</button></div>
    </div></div>
    ${lista.length ? `<div class="card" style="margin-top:14px"><div class="rotulo">Últimos cadastros com pagamento</div><div class="lista" style="margin-top:6px">${lista.slice(0, 10).map((p) => `<div class="linha caca-doc"><div class="caca-topo"><div><div class="t">${esc(p.nome)}</div><div class="pequeno">${esc(ADMCAD_PLANOS[p.plano] || p.plano)}${p.valor != null ? " · " + dinheiro(p.valor) : ""}${p.forma ? " · " + esc(p.forma) : ""} · ${new Date(p.quando).toLocaleDateString("pt-BR")}${p.por ? " · por " + esc(p.por.split(" ")[0]) : ""}</div></div>${p.temComprovante ? `<button class="btn sec" data-adc-comp="${esc(p.id)}" style="min-height:32px;padding:4px 10px;white-space:nowrap">Comprovante</button>` : ""}</div></div>`).join("")}</div></div>` : ""}`;
  const q = (s) => c.querySelector(s);
  const ler = () => { v.nome = q("#cx-nome").value; v.whatsapp = q("#cx-wpp").value; v.email = q("#cx-email").value; v.plano = q("#cx-plano").value; if (q("#cx-empresa")) { v.empresa = q("#cx-empresa").value; v.cidade = q("#cx-cidade").value; v.uf = q("#cx-uf").value; } if (q("#cx-valor")) { v.valor = q("#cx-valor").value; v.forma = q("#cx-forma").value; } v.avisar = q("#cx-avisar").checked; };
  c.querySelectorAll("[data-cadx-tipo]").forEach((b) => b.onclick = () => { ler(); CADX.tipo = b.dataset.cadxTipo; CADX.erro = ""; render(); });
  q("#cx-plano").onchange = () => { ler(); render(); };
  q("#cx-limpa").onclick = () => { CADX.v = { nome: "", whatsapp: "", email: "", empresa: "", cidade: "", uf: "SP", plano: "teste", valor: "", forma: "Pix", avisar: true }; CADX.arq = null; CADX.erro = ""; CADX.msg = ""; CADX.crmId = ""; render(); };
  q("#cx-arq").onchange = async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; ler(); try { const a = await loteArquivo(f); CADX.arq = { nome: f.name, arquivo: a.arquivo, mime: a.mime }; CADX.erro = ""; } catch (x) { CADX.erro = "Não consegui ler esse arquivo. Use PDF, JPG ou PNG."; } render(); };
  q("#cx-ok").onclick = async () => {
    ler();
    if (v.nome.trim().length < 3) { CADX.erro = "Informe o nome completo."; return render(); }
    if (String(v.whatsapp).replace(/\D/g, "").length < 10) { CADX.erro = "Informe o WhatsApp com DDD."; return render(); }
    if (v.plano !== "teste" && !CADX.arq) { CADX.erro = "Para plano pago, anexe o comprovante de pagamento."; return render(); }
    CADX.enviando = true; CADX.erro = ""; render();
    let r = null; try { r = await api("admin_cadastrar", { tipo: CADX.tipo, nome: v.nome, whatsapp: v.whatsapp, email: v.email, empresa: v.empresa, cidade: v.cidade, uf: v.uf, plano: v.plano, valor: v.plano !== "teste" ? v.valor : "", forma: v.plano !== "teste" ? v.forma : "", avisar: v.avisar, comprovante: CADX.arq ? { arquivo: CADX.arq.arquivo, mime: CADX.arq.mime } : null }); } catch (e) {}
    CADX.enviando = false;
    if (r && r.ok) {
      const pn = v.nome.trim().split(" ")[0], tipoNome = { cac: "", despachante: " como despachante", instrutor: " como instrutor" }[CADX.tipo];
      CADX.msg = (r.situacao === "atualizado" ? pn + " já tinha conta: o plano foi atualizado." : r.situacao === "profissional" ? pn + " já tinha conta e agora está liberado" + tipoNome + "." : pn + " foi cadastrado" + tipoNome + ".") + (r.avisado ? " As boas-vindas foram enviadas pelo WhatsApp do Ática." : v.avisar ? " Não consegui mandar a mensagem agora; avise por fora." : "") + (r.falhaComprovante ? " Atenção: o comprovante não foi guardado, tente anexar de novo." : "");
      if (CADX.crmId) { const ct = (CRMX.itens || []).find((x) => x.id === CADX.crmId); if (ct) { try { await api("crm_salvar", { ...ct, etapa: "fechado" }); } catch (e) {} CRMX.itens = null; } CADX.crmId = ""; }
      CADX.arq = null; CADX.v = { nome: "", whatsapp: "", email: "", empresa: "", cidade: "", uf: "SP", plano: "teste", valor: "", forma: "Pix", avisar: true }; ADMCAD.lista = null; ADM.dados = null;
    } else CADX.erro = (r && r.erro) || "Não foi possível cadastrar agora.";
    render();
  };
  c.querySelectorAll("[data-adc-comp]").forEach((b) => b.onclick = async () => { const w = window.open("", "_blank"); let r = null; try { r = await api("admin_comprovante", { id: b.dataset.adcComp }); } catch (e) {} if (r && r.ok && r.url) { if (w) w.location = r.url; else location.href = r.url; } else { if (w) w.close(); alert((r && r.erro) || "Não foi possível abrir o comprovante."); } });
}

// ================= CRM (Robles e Everton) =================
let CRMX = { itens: null, carregando: false, erro: "", etapa: "", tipo: "", busca: "", aberto: null, notas: null, form: null, ocupado: false, aviso: "" };
const CRMX_ETAPAS = { novo: "Novo", contato: "Contato feito", apresentacao: "Apresentação", negociacao: "Negociação", fechado: "Fechado", perdido: "Perdido" };
const CRMX_TIPOS = { despachante: "Despachante", instrutor: "Instrutor", loja: "Loja de armas", clube: "Clube de tiro", cac: "CAC / atirador", conveniado: "Conveniado", outro: "Outro" };
async function crmxCarregar() { CRMX.carregando = true; let r = null; try { r = await api("crm_listar"); } catch (e) {} CRMX.carregando = false; if (r && r.ok) { CRMX.itens = r.itens; CRMX.erro = ""; } else { CRMX.itens = []; CRMX.erro = (r && r.erro) || "Não foi possível carregar o CRM."; } if (tela === "admin" && ADMX.aba === "crm") render(); }
async function crmxNotas(id, texto) { let r = null; try { r = await api("crm_notas", { contato_id: id, texto: texto || "" }); } catch (e) {} CRMX.notas = r && r.ok ? r.notas : []; if (tela === "admin" && ADMX.aba === "crm") render(); return r; }
const crmxVazio = () => ({ id: "", nome: "", empresa: "", tipo: "despachante", etapa: "novo", whatsapp: "", email: "", cidade: "", uf: "SP", valor: "", origem: "", responsavel: (D.assinante.nome || "").split(" ")[0], proximo_contato: "", observacoes: "" });
function crmxRender(c) {
  if (CRMX.itens === null) { if (!CRMX.carregando) crmxCarregar(); c.innerHTML = '<div class="card"><span class="carregando"></span>Carregando…</div>'; return; }
  if (CRMX.erro) { c.innerHTML = `<div class="aviso critico"><b>CRM</b><span class="pequeno">${esc(CRMX.erro)}</span></div>`; return; }
  if (CRMX.form) return crmxFormRender(c);
  if (CRMX.aberto) return crmxDetalhe(c);
  const hoje = admxHoje(), it = CRMX.itens;
  const conta = (e) => it.filter((x) => x.etapa === e).length;
  const atrasados = it.filter((x) => x.proximo_contato && x.proximo_contato <= hoje && !["fechado", "perdido"].includes(x.etapa));
  const b = CRMX.busca.trim().toLowerCase();
  const lista = it.filter((x) => (!CRMX.etapa || x.etapa === CRMX.etapa) && (!CRMX.tipo || x.tipo === CRMX.tipo) && (!b || [x.nome, x.empresa, x.cidade, x.whatsapp, x.observacoes].join(" ").toLowerCase().includes(b)))
    .sort((a, z) => (a.proximo_contato || "9999") < (z.proximo_contato || "9999") ? -1 : (a.proximo_contato || "9999") > (z.proximo_contato || "9999") ? 1 : String(z.atualizado_em).localeCompare(String(a.atualizado_em)));
  const fechadoValor = it.filter((x) => x.etapa === "fechado" && x.valor).reduce((t, x) => t + Number(x.valor), 0);
  c.innerHTML = `${CRMX.aviso ? `<div class="aviso info" style="margin-bottom:12px"><span class="pequeno">${esc(CRMX.aviso)}</span></div>` : ""}
  <div class="card"><div class="caca-topo"><div class="rotulo">Funil · ${it.length} contato(s)</div><button class="btn" id="crm-novo" style="min-height:36px;padding:6px 12px">Novo contato</button></div>
    <div class="adx-funil">${Object.entries(CRMX_ETAPAS).map(([k, t]) => `<button data-crm-etapa="${k}" class="${CRMX.etapa === k ? "on" : ""}"><b>${conta(k)}</b><span>${t}</span></button>`).join("")}</div>
    <div class="pequeno" style="margin-top:8px">${atrasados.length ? `<span class="adx-atraso">${atrasados.length} contato(s) para retomar hoje ou atrasados.</span> ` : "Nenhum retorno atrasado. "}${fechadoValor ? "Fechados: " + fechadoValor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) + "." : ""}</div></div>
  <div class="card" style="margin-top:14px">
    <input id="crm-busca" placeholder="Buscar por nome, empresa, cidade ou WhatsApp" value="${esc(CRMX.busca)}">
    <div class="adx-chips" style="margin-top:10px"><button data-crm-tipo="" class="${!CRMX.tipo ? "on" : ""}">Todos</button>${Object.entries(CRMX_TIPOS).map(([k, t]) => `<button data-crm-tipo="${k}" class="${CRMX.tipo === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <div class="lista" style="margin-top:12px">${lista.slice(0, 300).map((x) => {
      const atras = x.proximo_contato && x.proximo_contato <= hoje && !["fechado", "perdido"].includes(x.etapa);
      return `<div class="linha caca-doc adx-item" data-crm-abre="${esc(x.id)}"><div class="caca-topo"><div style="min-width:0"><div class="t">${esc(x.nome)}${x.empresa ? ` <span class="pequeno">· ${esc(x.empresa)}</span>` : ""}</div><div class="pequeno">${esc(CRMX_TIPOS[x.tipo] || x.tipo)}${x.cidade ? " · " + esc(x.cidade) + (x.uf ? "/" + esc(x.uf) : "") : ""}${x.whatsapp ? " · " + admxFone(x.whatsapp) : ""}${x.responsavel ? " · " + esc(x.responsavel) : ""}</div></div><span class="etiqueta ${x.etapa === "fechado" ? "ok" : x.etapa === "perdido" ? "cr" : ""}" style="white-space:nowrap">${CRMX_ETAPAS[x.etapa] || x.etapa}</span></div>
        ${x.proximo_contato ? `<div class="pequeno ${atras ? "adx-atraso" : ""}" style="margin-top:4px">Próximo contato: ${new Date(x.proximo_contato + "T12:00:00").toLocaleDateString("pt-BR")}${atras ? " · retomar" : ""}</div>` : ""}</div>`;
    }).join("") || `<div class="vazio">${it.length ? "Ninguém com esse filtro." : "CRM vazio. Comece cadastrando os despachantes, lojas e instrutores que vocês vão procurar."}</div>`}</div></div>`;
  const q = (s) => c.querySelector(s);
  q("#crm-novo").onclick = () => { CRMX.form = crmxVazio(); CRMX.aviso = ""; render(); };
  const bi = q("#crm-busca"); bi.oninput = () => { CRMX.busca = bi.value; clearTimeout(CRMX._t); CRMX._t = setTimeout(() => { render(); const n = document.getElementById("crm-busca"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
  c.querySelectorAll("[data-crm-etapa]").forEach((x) => x.onclick = () => { CRMX.etapa = CRMX.etapa === x.dataset.crmEtapa ? "" : x.dataset.crmEtapa; render(); });
  c.querySelectorAll("[data-crm-tipo]").forEach((x) => x.onclick = () => { CRMX.tipo = x.dataset.crmTipo; render(); });
  c.querySelectorAll("[data-crm-abre]").forEach((x) => x.onclick = () => { CRMX.aberto = x.dataset.crmAbre; CRMX.notas = null; CRMX.aviso = ""; crmxNotas(CRMX.aberto); render(); });
}
function crmxFormRender(c) {
  const f = CRMX.form, op = (o, at) => Object.entries(o).map(([k, t]) => `<option value="${k}"${k === at ? " selected" : ""}>${esc(t)}</option>`).join("");
  c.innerHTML = `<div class="card"><div class="rotulo">${f.id ? "Editar contato" : "Novo contato"}</div><div class="adx-form">
    <div class="adx-2"><label>Nome<input id="cf-nome" maxlength="120" value="${esc(f.nome || "")}"></label><label>Empresa (opcional)<input id="cf-empresa" maxlength="120" value="${esc(f.empresa || "")}"></label></div>
    <div class="adx-2"><label>Tipo<select id="cf-tipo">${op(CRMX_TIPOS, f.tipo)}</select></label><label>Etapa<select id="cf-etapa">${op(CRMX_ETAPAS, f.etapa)}</select></label></div>
    <div class="adx-2"><label>WhatsApp<input id="cf-wpp" inputmode="tel" value="${esc(f.whatsapp ? admxFone(f.whatsapp) : "")}"></label><label>E-mail<input id="cf-email" type="email" value="${esc(f.email || "")}"></label></div>
    <div class="adx-2"><label>Cidade<input id="cf-cidade" value="${esc(f.cidade || "")}"></label><label>UF<input id="cf-uf" maxlength="2" value="${esc(f.uf || "")}"></label></div>
    <div class="adx-2"><label>Próximo contato<input id="cf-prox" type="date" value="${esc(f.proximo_contato || "")}"></label><label>Responsável<select id="cf-resp">${["Robles", "Everton"].map((n) => `<option${(f.responsavel || "") === n ? " selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <div class="adx-2"><label>Valor estimado (R$, opcional)<input id="cf-valor" inputmode="decimal" value="${esc(f.valor != null ? String(f.valor) : "")}"></label><label>Origem (indicação, Instagram, visita…)<input id="cf-origem" maxlength="80" value="${esc(f.origem || "")}"></label></div>
    <label>Observações<textarea id="cf-obs" rows="3">${esc(f.observacoes || "")}</textarea></label>
    ${CRMX.erroForm ? `<div class="aviso critico"><span class="pequeno">${esc(CRMX.erroForm)}</span></div>` : ""}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="cf-ok"${CRMX.ocupado ? " disabled" : ""}>${CRMX.ocupado ? "Salvando…" : "Salvar"}</button><button class="btn sec" id="cf-cancela">Cancelar</button></div>
  </div></div>`;
  const q = (s) => c.querySelector(s);
  q("#cf-cancela").onclick = () => { CRMX.form = null; CRMX.erroForm = ""; render(); };
  q("#cf-ok").onclick = async () => {
    const d = { ...f, nome: q("#cf-nome").value, empresa: q("#cf-empresa").value, tipo: q("#cf-tipo").value, etapa: q("#cf-etapa").value, whatsapp: q("#cf-wpp").value, email: q("#cf-email").value, cidade: q("#cf-cidade").value, uf: q("#cf-uf").value, proximo_contato: q("#cf-prox").value, responsavel: q("#cf-resp").value, valor: q("#cf-valor").value, origem: q("#cf-origem").value, observacoes: q("#cf-obs").value };
    CRMX.form = d; CRMX.ocupado = true; CRMX.erroForm = ""; render();
    let r = null; try { r = await api("crm_salvar", d); } catch (e) {}
    CRMX.ocupado = false;
    if (r && r.ok) { CRMX.form = null; CRMX.aviso = "Contato salvo."; CRMX.aberto = r.id; CRMX.notas = null; crmxNotas(r.id); await crmxCarregar(); }
    else { CRMX.erroForm = (r && r.erro) || "Não foi possível salvar."; render(); }
  };
}
function crmxDetalhe(c) {
  const x = (CRMX.itens || []).find((i) => i.id === CRMX.aberto);
  if (!x) { CRMX.aberto = null; return crmxRender(c); }
  const notas = CRMX.notas;
  c.innerHTML = `<button class="btn sec" id="cd-volta" style="min-height:34px;padding:5px 12px;margin-bottom:10px">‹ Voltar ao funil</button>
  ${CRMX.aviso ? `<div class="aviso info" style="margin-bottom:12px"><span class="pequeno">${esc(CRMX.aviso)}</span></div>` : ""}
  <div class="card"><div class="caca-topo"><div><div class="t" style="font-size:18px">${esc(x.nome)}</div><div class="pequeno">${esc(x.empresa || "")}${x.empresa ? " · " : ""}${esc(CRMX_TIPOS[x.tipo] || x.tipo)}${x.cidade ? " · " + esc(x.cidade) + (x.uf ? "/" + esc(x.uf) : "") : ""}</div></div><span class="etiqueta">${CRMX_ETAPAS[x.etapa]}</span></div>
    <div class="adx-chips" style="margin-top:12px">${Object.entries(CRMX_ETAPAS).map(([k, t]) => `<button data-cd-etapa="${k}" class="${x.etapa === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <div class="pequeno" style="margin-top:10px;display:grid;gap:4px">
      ${x.whatsapp ? `<div>WhatsApp: ${admxFone(x.whatsapp)}</div>` : ""}${x.email ? `<div>E-mail: ${esc(x.email)}</div>` : ""}
      ${x.proximo_contato ? `<div>Próximo contato: ${new Date(x.proximo_contato + "T12:00:00").toLocaleDateString("pt-BR")}</div>` : ""}
      ${x.responsavel ? `<div>Responsável: ${esc(x.responsavel)}</div>` : ""}${x.origem ? `<div>Origem: ${esc(x.origem)}</div>` : ""}
      ${x.valor != null ? `<div>Valor estimado: ${Number(x.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</div>` : ""}
      ${x.observacoes ? `<div style="white-space:pre-wrap">${esc(x.observacoes)}</div>` : ""}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      ${x.whatsapp ? `<button class="btn" id="cd-wa">Conversar no WhatsApp do Ática</button>` : ""}
      ${["despachante", "instrutor", "cac"].includes(x.tipo) && x.etapa !== "fechado" ? `<button class="btn sec" id="cd-cad">Cadastrar no Ática</button>` : ""}
      <button class="btn sec" id="cd-edita">Editar</button><button class="btn sec" id="cd-exclui">Excluir</button>
    </div></div>
  <div class="card" style="margin-top:14px"><div class="rotulo">Histórico e anotações</div>
    <div style="display:flex;gap:8px;margin-top:10px"><textarea id="cd-nota" rows="2" placeholder="Ex.: liguei, pediu a apresentação; retornar sexta" style="flex:1"></textarea><button class="btn" id="cd-nota-ok" style="align-self:flex-end">Anotar</button></div>
    <div class="lista" style="margin-top:12px">${notas === null ? '<div class="pequeno"><span class="carregando"></span>Carregando…</div>' : notas.length ? notas.map((n) => `<div class="linha caca-doc"><div class="pequeno">${new Date(n.criado_em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}${n.autor ? " · " + esc(n.autor.split(" ")[0]) : ""}</div><div style="white-space:pre-wrap;margin-top:4px">${esc(n.texto)}</div></div>`).join("") : '<div class="vazio">Sem anotações ainda.</div>'}</div></div>`;
  const q = (s) => c.querySelector(s);
  q("#cd-volta").onclick = () => { CRMX.aberto = null; CRMX.aviso = ""; render(); };
  q("#cd-edita").onclick = () => { CRMX.form = { ...x }; render(); };
  q("#cd-exclui").onclick = async () => { if (!confirm("Excluir " + x.nome + " do CRM? As anotações também saem.")) return; let r = null; try { r = await api("crm_excluir", { id: x.id }); } catch (e) {} if (r && r.ok) { CRMX.aberto = null; CRMX.aviso = "Contato excluído."; await crmxCarregar(); } else alert((r && r.erro) || "Não foi possível excluir."); };
  c.querySelectorAll("[data-cd-etapa]").forEach((b) => b.onclick = async () => { if (b.dataset.cdEtapa === x.etapa) return; let r = null; try { r = await api("crm_salvar", { ...x, etapa: b.dataset.cdEtapa }); } catch (e) {} if (r && r.ok) { CRMX.aviso = ""; x.etapa = b.dataset.cdEtapa; crmxNotas(x.id); crmxCarregar(); } else alert((r && r.erro) || "Não foi possível mudar a etapa."); });
  q("#cd-nota-ok").onclick = async () => { const t = q("#cd-nota").value.trim(); if (t.length < 2) return; q("#cd-nota-ok").disabled = true; const r = await crmxNotas(x.id, t); if (!(r && r.ok)) alert((r && r.erro) || "Não foi possível anotar."); };
  if (q("#cd-wa")) q("#cd-wa").onclick = () => { WAX.aberta = String(x.whatsapp).replace(/\D/g, ""); WAX.conv = null; WAX.convDe = ""; ADMX.aba = "whats"; render(); };
  if (q("#cd-cad")) q("#cd-cad").onclick = () => { CADX.tipo = x.tipo; CADX.crmId = x.id; CADX.msg = ""; CADX.erro = ""; CADX.v = { nome: x.nome, whatsapp: x.whatsapp ? admxFone(x.whatsapp) : "", email: x.email || "", empresa: x.empresa || "", cidade: x.cidade || "", uf: x.uf || "SP", plano: "teste", valor: "", forma: "Pix", avisar: true }; ADMX.aba = "cadastro"; render(); };
}

// ================= WhatsApp do Ática no painel =================
let WAX = { conversas: null, carregando: false, erro: "", filtro: "todas", busca: "", aberta: "", conv: null, enviando: false, rascunho: "", timer: null, falha: "" };
function waxParar() { if (WAX.timer) { clearInterval(WAX.timer); WAX.timer = null; } }
async function waxLista() { WAX.carregando = true; let r = null; try { r = await api("wa_conversas"); } catch (e) {} WAX.carregando = false; if (r && r.ok) { WAX.conversas = r.conversas; WAX.erro = ""; } else { WAX.conversas = WAX.conversas || []; WAX.erro = (r && r.erro) || "Não foi possível carregar as conversas."; } }
async function waxConversa() { if (!WAX.aberta) return; let r = null; try { r = await api("wa_conversa", { whatsapp: WAX.aberta }); } catch (e) {} if (r && r.ok) { WAX.conv = r; WAX.aberta = r.whatsapp; } }
function waxAtualizarTela() { if (tela !== "admin" || ADMX.aba !== "whats") return waxParar(); const ta = document.getElementById("wx-txt"); if (ta) WAX.rascunho = ta.value; const foco = document.activeElement && document.activeElement.id; render(); if (foco) { const el = document.getElementById(foco); if (el) { el.focus(); if (el.setSelectionRange && el.value != null) el.setSelectionRange(el.value.length, el.value.length); } } }
function waxIniciar() { if (WAX.timer) return; WAX.timer = setInterval(async () => { if (tela !== "admin" || ADMX.aba !== "whats") return waxParar(); if (document.hidden) return; await Promise.all([waxLista(), waxConversa()]); waxAtualizarTela(); }, 15000); }
function waxRender(c) {
  waxIniciar();
  if (WAX.conversas === null) { if (!WAX.carregando) waxLista().then(waxAtualizarTela); c.innerHTML = '<div class="card"><span class="carregando"></span>Carregando conversas…</div>'; return; }
  if (WAX.aberta && !WAX.conv && WAX.convDe !== WAX.aberta) { WAX.convDe = WAX.aberta; waxConversa().then(() => { if (!WAX.conv) WAX.conv = { whatsapp: WAX.aberta, info: {}, mensagens: [] }; waxAtualizarTela(); }); }
  const b = WAX.busca.trim().toLowerCase();
  const filtros = { aguardando: ["Aguardando resposta", (x) => x.direcao === "entrada"], todas: ["Todas", () => true], semcad: ["Sem cadastro", (x) => !x.assinante], ia: ["IA pausada", (x) => !!x.humano_ate] };
  const lista = WAX.conversas.filter(filtros[WAX.filtro][1]).filter((x) => !b || [x.nome, x.whatsapp, admxFone(x.whatsapp), x.texto].join(" ").toLowerCase().includes(b));
  const cv = WAX.conv, info = (cv && cv.info) || {};
  const pausada = info.humano_ate && new Date(info.humano_ate) > new Date();
  let dia = "";
  const msgs = cv ? cv.mensagens.map((m) => { const d = new Date(m.criado_em).toLocaleDateString("pt-BR"); const sep = d !== dia ? `<div class="adx-dia">${d}</div>` : ""; dia = d; return sep + `<div class="adx-msg ${m.direcao === "entrada" ? "in" : "out"}">${esc(m.texto || "")}<small>${new Date(m.criado_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}${m.direcao === "saida" ? " · " + (m.por ? esc(String(m.por).split(" ")[0]) : "Ática (automático)") : ""}</small></div>`; }).join("") : "";
  c.innerHTML = `${WAX.erro ? `<div class="aviso critico" style="margin-bottom:10px"><span class="pequeno">${esc(WAX.erro)}</span></div>` : ""}
  <div class="adx-wa ${WAX.aberta ? "aberta" : ""}">
    <div class="adx-wa-lista">
      <div style="display:flex;gap:6px"><input id="wx-busca" placeholder="Buscar nome ou número" value="${esc(WAX.busca)}" style="flex:1"><button class="btn sec" id="wx-nova" title="Nova conversa" style="min-height:38px;padding:4px 12px">+ Nova</button></div>
      <div class="adx-chips">${Object.entries(filtros).map(([k, f]) => `<button data-wx-fil="${k}" class="${WAX.filtro === k ? "on" : ""}">${f[0]} (${WAX.conversas.filter(f[1]).length})</button>`).join("")}</div>
      ${lista.slice(0, 200).map((x) => `<button class="adx-wa-c ${WAX.aberta === x.whatsapp ? "on" : ""}" data-wx-abre="${esc(x.whatsapp)}"><div class="t"><span>${x.direcao === "entrada" ? '<span class="adx-bola"></span>' : ""}<b>${esc(x.nome || admxFone(x.whatsapp))}</b></span><span class="pequeno">${admxHora(x.ultimo)}</span></div><div class="pequeno">${x.direcao === "saida" ? "Você/Ática: " : ""}${esc(x.texto || "")}</div><div class="pequeno">${x.assinante ? "assinante" : x.crm ? "CRM · " + esc(CRMX_ETAPAS[x.etapa] || "") : "sem cadastro"}${x.humano_ate ? " · IA pausada" : ""}</div></button>`).join("") || '<div class="vazio">Nenhuma conversa aqui.</div>'}
      <p class="pequeno">Mostra os últimos 45 dias. Atualiza sozinho a cada 15 segundos.</p>
    </div>
    <div class="adx-wa-conv">${!WAX.aberta ? `<div class="vazio" style="margin:auto;padding:30px;text-align:center">Escolha uma conversa ao lado ou toque em <b>+ Nova</b> para escrever para um número.</div>` : `
      <div class="adx-wa-topo"><div><button class="btn sec" id="wx-volta" style="min-height:30px;padding:2px 10px;margin-right:8px">‹</button><b>${esc(info.nome || admxFone(WAX.aberta))}</b><div class="pequeno">${admxFone(WAX.aberta)}${info.assinante ? " · assinante" + (info.plano ? " (" + esc(info.plano) + ")" : "") : info.crm ? " · no CRM" : " · sem cadastro"}</div></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${pausada ? `<span class="pequeno">IA pausada até ${new Date(info.humano_ate).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span><button class="btn sec" id="wx-ia-volta" style="min-height:32px;padding:4px 10px">Devolver para a IA</button>` : `<span class="pequeno">IA respondendo</span><select id="wx-ia-h" style="min-height:32px;width:auto"><option value="12">12 h</option><option value="24">24 h</option><option value="72">3 dias</option><option value="720">até eu devolver</option></select><button class="btn sec" id="wx-ia-pausa" style="min-height:32px;padding:4px 10px">Pausar IA</button>`}
        ${!info.assinante && !info.crm && D.assinante.crm ? `<button class="btn sec" id="wx-crm" style="min-height:32px;padding:4px 10px">Pôr no CRM</button>` : ""}</div></div>
      <div class="adx-msgs" id="wx-msgs">${cv ? msgs || '<div class="vazio" style="margin:auto">Nenhuma mensagem com esse número ainda. Escreva abaixo para começar.</div>' : '<div class="pequeno" style="margin:auto"><span class="carregando"></span>Carregando…</div>'}</div>
      ${WAX.falha ? `<div class="aviso critico" style="margin:0 10px"><span class="pequeno">${esc(WAX.falha)}</span></div>` : ""}
      <div class="adx-env"><textarea id="wx-txt" placeholder="Escreva a mensagem (sai pelo WhatsApp do Ática)">${esc(WAX.rascunho)}</textarea><button class="btn" id="wx-env"${WAX.enviando ? " disabled" : ""}>${WAX.enviando ? "Enviando…" : "Enviar"}</button></div>
      <p class="pequeno" style="margin:0 10px 10px">Ao enviar por aqui, a IA deixa de responder este contato por 12 horas, para não atropelar a sua conversa.</p>`}
    </div></div>`;
  const q = (s) => c.querySelector(s);
  const m = q("#wx-msgs"); if (m) m.scrollTop = m.scrollHeight;
  const bi = q("#wx-busca"); bi.oninput = () => { WAX.busca = bi.value; clearTimeout(WAX._t); WAX._t = setTimeout(waxAtualizarTela, 250); };
  c.querySelectorAll("[data-wx-fil]").forEach((x) => x.onclick = () => { WAX.filtro = x.dataset.wxFil; render(); });
  c.querySelectorAll("[data-wx-abre]").forEach((x) => x.onclick = () => { if (WAX.aberta !== x.dataset.wxAbre) { WAX.rascunho = ""; WAX.falha = ""; } WAX.aberta = x.dataset.wxAbre; WAX.conv = null; WAX.convDe = ""; render(); });
  q("#wx-nova").onclick = () => { const n = prompt("WhatsApp com DDD (ex.: 17 99999-9999):"); if (!n) return; const d = n.replace(/\D/g, ""); if (d.length < 10) return alert("Número incompleto. Use DDD + número."); WAX.aberta = d.length <= 11 ? "55" + d : d; WAX.conv = null; WAX.convDe = ""; WAX.rascunho = ""; WAX.falha = ""; render(); };
  if (!WAX.aberta) return;
  q("#wx-volta").onclick = () => { WAX.aberta = ""; WAX.conv = null; WAX.convDe = ""; render(); };
  const ta = q("#wx-txt"); ta.oninput = () => { WAX.rascunho = ta.value; };
  ta.onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); q("#wx-env").click(); } };
  q("#wx-env").onclick = async () => {
    const texto = ta.value.trim(); if (!texto || WAX.enviando) return;
    WAX.enviando = true; WAX.falha = ""; WAX.rascunho = texto; render();
    let r = null; try { r = await api("wa_enviar", { whatsapp: WAX.aberta, texto }); } catch (e) {}
    WAX.enviando = false;
    if (r && r.ok) { WAX.rascunho = ""; await Promise.all([waxConversa(), waxLista()]); } else WAX.falha = (r && r.erro) || "Não foi possível enviar.";
    waxAtualizarTela();
  };
  const robo = async (pausar, horas) => { let r = null; try { r = await api("wa_robo", { whatsapp: WAX.aberta, pausar, horas }); } catch (e) {} if (!(r && r.ok)) alert((r && r.erro) || "Não foi possível mudar."); await Promise.all([waxConversa(), waxLista()]); waxAtualizarTela(); };
  if (q("#wx-ia-pausa")) q("#wx-ia-pausa").onclick = () => robo(true, Number(q("#wx-ia-h").value));
  if (q("#wx-ia-volta")) q("#wx-ia-volta").onclick = () => robo(false);
  if (q("#wx-crm")) q("#wx-crm").onclick = () => { CRMX.form = { ...crmxVazio(), nome: "", whatsapp: WAX.aberta }; ADMX.aba = "crm"; waxParar(); render(); };
}

// ================= Psicólogos credenciados (conveniados) — 14/12/2026 =================
CADX_TIPOS.psicologo = ["Psicólogo", "Psicólogos credenciados pela PF para o laudo psicológico. Ficam na lista de indicação do Ática."];
let PSX = { itens: null, carregando: false, v: null, erro: "", msg: "", enviando: false, busca: "" };
const psxVazio = () => ({ id: "", nome: "", registro: "", clinica: "", whatsapp: "", email: "", endereco: "", cidade: "", uf: "SP", valor: "", credenciado_pf: true, atende: "", observacoes: "", avisar: false });
async function psxCarregar() { PSX.carregando = true; let r = null; try { r = await api("conv_listar"); } catch (e) {} PSX.carregando = false; PSX.itens = r && r.ok ? r.itens : []; if (tela === "admin" && ADMX.aba === "cadastro" && CADX.tipo === "psicologo") render(); }
const _cadxRenderBase = cadxRender;
cadxRender = function (c) {
  if (CADX.tipo !== "psicologo") return _cadxRenderBase(c);
  if (!PSX.v) PSX.v = psxVazio();
  if (PSX.itens === null && !PSX.carregando) psxCarregar();
  const v = PSX.v, it = PSX.itens || [], b = PSX.busca.trim().toLowerCase();
  const lista = it.filter((x) => !b || [x.nome, x.cidade, x.clinica, x.registro].join(" ").toLowerCase().includes(b));
  const dinheiro = (n) => n == null ? "" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  c.innerHTML = `<div class="card">
    <div class="rotulo">Tipo de cadastro</div>
    <div class="ip-fator ad-filtros">${Object.entries(CADX_TIPOS).map(([k, t]) => `<button data-cadx-tipo="${k}" class="${CADX.tipo === k ? "on" : ""}">${t[0]}</button>`).join("")}</div>
    <p class="pequeno" style="margin:8px 0 0">${esc(CADX_TIPOS.psicologo[1])} Não cria login: é o cadastro de parceiro para indicação.</p>
    ${PSX.msg ? `<div class="aviso info" style="margin-top:10px"><span class="pequeno">${esc(PSX.msg)}</span></div>` : ""}
    <div class="adx-form">
      <div class="rotulo" style="margin-top:4px">${v.id ? "Editar psicólogo" : "Novo psicólogo"}</div>
      <div class="adx-2"><label>Nome completo<input id="ps-nome" maxlength="120" value="${esc(v.nome)}"></label><label>CRP<input id="ps-reg" maxlength="40" placeholder="06/123456" value="${esc(v.registro || "")}"></label></div>
      <div class="adx-2"><label>WhatsApp<input id="ps-wpp" inputmode="tel" value="${esc(v.whatsapp ? admxFone(v.whatsapp) : "")}"></label><label>E-mail (opcional)<input id="ps-email" type="email" value="${esc(v.email || "")}"></label></div>
      <label>Clínica / consultório (opcional)<input id="ps-clinica" maxlength="120" value="${esc(v.clinica || "")}"></label>
      <label>Endereço (opcional)<input id="ps-end" maxlength="200" value="${esc(v.endereco || "")}"></label>
      <div class="adx-2"><label>Cidade<input id="ps-cidade" maxlength="80" value="${esc(v.cidade || "")}"></label><label>UF<input id="ps-uf" maxlength="2" value="${esc(v.uf || "")}"></label></div>
      <div class="adx-2"><label>Valor do laudo (R$, opcional)<input id="ps-valor" inputmode="decimal" value="${esc(v.valor != null ? String(v.valor) : "")}"></label><label>Dias e horários (opcional)<input id="ps-atende" maxlength="200" placeholder="seg a sex, com hora marcada" value="${esc(v.atende || "")}"></label></div>
      <label>Observações<textarea id="ps-obs" rows="2">${esc(v.observacoes || "")}</textarea></label>
      <label style="display:flex;gap:8px;align-items:center"><input id="ps-pf" type="checkbox" style="width:auto"${v.credenciado_pf !== false ? " checked" : ""}> Credenciado pela Polícia Federal</label>
      ${v.id ? "" : `<label style="display:flex;gap:8px;align-items:center"><input id="ps-avisar" type="checkbox" style="width:auto"${v.avisar ? " checked" : ""}> Avisar pelo WhatsApp do Ática que entrou na lista de indicação</label>`}
      ${PSX.erro ? `<div class="aviso critico"><span class="pequeno">${esc(PSX.erro)}</span></div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="ps-ok"${PSX.enviando ? " disabled" : ""}>${PSX.enviando ? "Salvando…" : v.id ? "Salvar alterações" : "Cadastrar psicólogo"}</button><button class="btn sec" id="ps-limpa">${v.id ? "Cancelar" : "Limpar"}</button></div>
    </div></div>
  <div class="card" style="margin-top:14px"><div class="caca-topo"><div class="rotulo">Psicólogos cadastrados · ${it.filter((x) => x.status === "ativo").length} ativo(s)</div></div>
    <input id="ps-busca" placeholder="Buscar por nome, cidade ou CRP" value="${esc(PSX.busca)}" style="margin-top:10px">
    <div class="lista" style="margin-top:10px">${PSX.itens === null ? '<div class="pequeno"><span class="carregando"></span>Carregando…</div>' : lista.map((x) => `<div class="linha caca-doc"><div class="caca-topo"><div style="min-width:0"><div class="t">${esc(x.nome)}${x.registro ? ` <span class="pequeno">· CRP ${esc(x.registro)}</span>` : ""}</div><div class="pequeno">${[x.clinica, x.cidade ? x.cidade + (x.uf ? "/" + x.uf : "") : "", x.whatsapp ? admxFone(x.whatsapp) : "", x.valor != null ? dinheiro(x.valor) : ""].filter(Boolean).map(esc).join(" · ")}${x.credenciado_pf ? "" : ' · <span class="cr">sem credencial PF</span>'}</div></div><span class="etiqueta ${x.status === "ativo" ? "ok" : ""}">${x.status === "ativo" ? "ativo" : "inativo"}</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sec" data-ps-edita="${esc(x.id)}" style="min-height:32px;padding:4px 10px">Editar</button>${x.whatsapp ? `<button class="btn sec" data-ps-wa="${esc(x.whatsapp)}" style="min-height:32px;padding:4px 10px">WhatsApp</button>` : ""}<button class="btn sec" data-ps-st="${esc(x.id)}" data-st="${x.status === "ativo" ? "inativo" : "ativo"}" style="min-height:32px;padding:4px 10px">${x.status === "ativo" ? "Desativar" : "Reativar"}</button></div></div>`).join("") || '<div class="vazio">Nenhum psicólogo cadastrado ainda.</div>'}</div></div>`;
  const q = (s) => c.querySelector(s);
  const ler = () => { Object.assign(v, { nome: q("#ps-nome").value, registro: q("#ps-reg").value, whatsapp: q("#ps-wpp").value, email: q("#ps-email").value, clinica: q("#ps-clinica").value, endereco: q("#ps-end").value, cidade: q("#ps-cidade").value, uf: q("#ps-uf").value, valor: q("#ps-valor").value, atende: q("#ps-atende").value, observacoes: q("#ps-obs").value, credenciado_pf: q("#ps-pf").checked }); if (q("#ps-avisar")) v.avisar = q("#ps-avisar").checked; };
  c.querySelectorAll("[data-cadx-tipo]").forEach((x) => x.onclick = () => { ler(); CADX.tipo = x.dataset.cadxTipo; render(); });
  q("#ps-limpa").onclick = () => { PSX.v = psxVazio(); PSX.erro = ""; PSX.msg = ""; render(); };
  q("#ps-ok").onclick = async () => {
    ler();
    if (v.nome.trim().length < 3) { PSX.erro = "Informe o nome completo."; return render(); }
    if (v.whatsapp && v.whatsapp.replace(/\D/g, "").length < 10) { PSX.erro = "WhatsApp incompleto. Use DDD + número."; return render(); }
    if (v.avisar && !v.whatsapp) { PSX.erro = "Para avisar, informe o WhatsApp."; return render(); }
    PSX.enviando = true; PSX.erro = ""; render();
    let r = null; try { r = await api("conv_salvar", { ...v }); } catch (e) {}
    PSX.enviando = false;
    if (r && r.ok) { PSX.msg = v.nome.trim().split(" ")[0] + (v.id ? " foi atualizado." : " foi cadastrado na lista de psicólogos.") + (r.avisado ? " O aviso foi enviado pelo WhatsApp do Ática." : v.avisar ? " Não consegui mandar o aviso agora." : ""); PSX.v = psxVazio(); PSX.itens = null; }
    else PSX.erro = (r && r.erro) || "Não foi possível salvar.";
    render();
  };
  const bi = q("#ps-busca"); bi.oninput = () => { PSX.busca = bi.value; clearTimeout(PSX._t); PSX._t = setTimeout(() => { render(); const n = document.getElementById("ps-busca"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
  c.querySelectorAll("[data-ps-edita]").forEach((x) => x.onclick = () => { const p = it.find((i) => i.id === x.dataset.psEdita); if (!p) return; PSX.v = { ...psxVazio(), ...p, avisar: false }; PSX.msg = ""; PSX.erro = ""; render(); window.scrollTo(0, 0); });
  c.querySelectorAll("[data-ps-wa]").forEach((x) => x.onclick = () => { WAX.aberta = x.dataset.psWa; WAX.conv = null; WAX.convDe = ""; ADMX.aba = "whats"; render(); });
  c.querySelectorAll("[data-ps-st]").forEach((x) => x.onclick = async () => { let r = null; try { r = await api("conv_salvar", { id: x.dataset.psSt, op: "status", status: x.dataset.st }); } catch (e) {} if (r && r.ok) { PSX.itens = null; render(); } else alert((r && r.erro) || "Não foi possível mudar."); });
};

// ================= CRM no menu lateral (só quem tem acesso ao CRM: Robles e Everton) — 14/12/2026 =================
ICON.crm = '<path d="M3 5h18l-7 8v5l-4 2v-7z"/>';
const _admxMontarMenuBase = montarMenu;
montarMenu = function () {
  _admxMontarMenuBase();
  if (!(D && D.assinante && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu || menu.querySelector('[data-t="crm"]')) return;
  const b = document.createElement("button"); b.dataset.t = "crm"; if (tela === "crm") b.className = "ativo";
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICON.crm}</svg><span class="nl">CRM · Pipeline</span><span class="nc">CRM</span>`;
  b.onclick = () => irPara("crm", "");
  const conta = menu.querySelector('[data-t="conta"]'); menu.insertBefore(b, conta || null);
};
const _admxRenderTelaBase = renderTela;
renderTela = function (c, a, primeiro, docs) {
  if (tela !== "crm") return _admxRenderTelaBase(c, a, primeiro, docs);
  if (!(D.assinante && D.assinante.crm)) { tela = "painel"; return _admxRenderTelaBase(c, a, primeiro, docs); }
  try { usoTela(); } catch (e) {}
  waxParar();
  c.innerHTML = `<div class="topo"><div><h2>CRM · Pipeline</h2><p>Prospecção do Ática: despachantes, lojas, instrutores, clubes e psicólogos. Só o Robles e o Everton enxergam esta área.</p></div></div><div id="adx-corpo"></div>`;
  crmxRender(c.querySelector("#adx-corpo"));
};
// a aba CRM sai da Administração (agora fica no menu)
admxAbasHtml = function () { return `<div class="ip-fator adx-abas">${ADMX_ABAS().filter(([k]) => k !== "crm").map(([k, t]) => `<button data-adx-aba="${k}" class="${ADMX.aba === k ? "on" : ""}">${t}</button>`).join("")}</div>`; };
const _admxRenderAdminMenu = renderAdmin;
renderAdmin = function (c) { if (ADMX.aba === "crm") { ADMX.aba = "geral"; return irPara("crm", ""); } return _admxRenderAdminMenu(c); };
const crmxNaTela = () => tela === "crm" || (tela === "admin" && ADMX.aba === "crm");
crmxCarregar = async function () { CRMX.carregando = true; let r = null; try { r = await api("crm_listar"); } catch (e) {} CRMX.carregando = false; if (r && r.ok) { CRMX.itens = r.itens; CRMX.erro = ""; } else { CRMX.itens = []; CRMX.erro = (r && r.erro) || "Não foi possível carregar o CRM."; } if (crmxNaTela()) render(); };
crmxNotas = async function (id, texto) { let r = null; try { r = await api("crm_notas", { contato_id: id, texto: texto || "" }); } catch (e) {} CRMX.notas = r && r.ok ? r.notas : []; if (crmxNaTela()) render(); return r; };
const _crmxDetalheBase = crmxDetalhe;
crmxDetalhe = function (c) {
  _crmxDetalheBase(c);
  const wa = c.querySelector("#cd-wa"), cad = c.querySelector("#cd-cad");
  if (wa) { const f = wa.onclick; wa.onclick = () => { f(); irPara("admin", ""); }; }
  if (cad) { const f = cad.onclick; cad.onclick = () => { f(); irPara("admin", ""); }; }
};

// ================= Dois pipelines no menu (CACs e B2B) e "Meu WhatsApp" (só Robles e Everton) — 14/12/2026 =================
const CRMX_FUNIS = {
  cac: { menu: "CRM · CACs", curto: "CACs", titulo: "CRM · CACs", sub: "Prospecção de atiradores para assinar o Ática. Só o Robles e o Everton enxergam esta área.",
    etapas: { novo: "Lead", contato: "Contato feito", apresentacao: "Teste grátis", negociacao: "Negociação", fechado: "Assinou", perdido: "Perdido" },
    tipos: { cac: "CAC / atirador" }, tipo: "cac", vazio: "Pipeline vazio. Cadastre os atiradores que vocês vão procurar." },
  b2b: { menu: "CRM · B2B", curto: "B2B", titulo: "CRM · B2B (parceiros)", sub: "Prospecção de parceiros: despachantes, psicólogos, instrutores, lojas e clubes. Só o Robles e o Everton enxergam esta área.",
    etapas: { novo: "Prospecção", contato: "Contato feito", apresentacao: "Apresentação", negociacao: "Proposta", fechado: "Parceria fechada", perdido: "Perdido" },
    tipos: { despachante: "Despachante", psicologo: "Psicólogo", instrutor: "Instrutor", loja: "Loja de armas", clube: "Clube de tiro", conveniado: "Outro conveniado", outro: "Outro" }, tipo: "despachante", vazio: "Pipeline B2B vazio. Cadastre os despachantes, psicólogos, lojas e clubes que vocês vão procurar." },
};
CRMX.funil = "cac";
function crmxUsarFunil(f) {
  const F = CRMX_FUNIS[f] || CRMX_FUNIS.cac;
  if (CRMX.funil !== f) Object.assign(CRMX, { funil: f, itens: null, aberto: null, form: null, notas: null, etapa: "", tipo: "", busca: "", aviso: "" });
  for (const k of Object.keys(CRMX_ETAPAS)) delete CRMX_ETAPAS[k]; Object.assign(CRMX_ETAPAS, F.etapas);
  for (const k of Object.keys(CRMX_TIPOS)) delete CRMX_TIPOS[k]; Object.assign(CRMX_TIPOS, F.tipos);
}
crmxUsarFunil("cac");
crmxCarregar = async function () { const f = CRMX.funil; CRMX.carregando = true; let r = null; try { r = await api("crm_listar", { funil: f }); } catch (e) {} CRMX.carregando = false; if (f !== CRMX.funil) return; if (r && r.ok) { CRMX.itens = r.itens; CRMX.erro = ""; } else { CRMX.itens = []; CRMX.erro = (r && r.erro) || "Não foi possível carregar o CRM."; } if (crmxNaTela2()) render(); };
const crmxNaTela2 = () => tela === "crm" || tela === "crmb2b";
crmxNotas = async function (id, texto) { let r = null; try { r = await api("crm_notas", { contato_id: id, texto: texto || "" }); } catch (e) {} CRMX.notas = r && r.ok ? r.notas : []; if (crmxNaTela2()) render(); return r; };
const crmxVazioFunil = () => ({ ...crmxVazio(), tipo: CRMX_FUNIS[CRMX.funil].tipo, funil: CRMX.funil });
const _crmxRenderFunil = crmxRender;
crmxRender = function (c) {
  _crmxRenderFunil(c);
  const F = CRMX_FUNIS[CRMX.funil];
  const v = c.querySelector(".vazio"); if (v && /CRM vazio/.test(v.textContent)) v.textContent = F.vazio;
  if (CRMX.funil === "cac") { const ch = c.querySelector(".adx-chips"); if (ch && ch.querySelector("[data-crm-tipo]")) ch.style.display = "none"; }
  const sel = c.querySelector("#cf-tipo"); if (sel && CRMX.funil === "cac") sel.closest("label").style.display = "none";
  const novo = c.querySelector("#crm-novo"); if (novo) novo.onclick = () => { CRMX.form = crmxVazioFunil(); CRMX.aviso = ""; render(); };
};
const _crmxDetalheFunil = crmxDetalhe;
crmxDetalhe = function (c) {
  _crmxDetalheFunil(c);
  const x = (CRMX.itens || []).find((i) => i.id === CRMX.aberto);
  if (x && x.tipo === "psicologo" && x.etapa !== "fechado" && !c.querySelector("#cd-cad")) {
    const ed = c.querySelector("#cd-edita");
    if (ed) { ed.insertAdjacentHTML("beforebegin", '<button class="btn sec" id="cd-cad-psi">Cadastrar na lista de psicólogos</button>');
      c.querySelector("#cd-cad-psi").onclick = () => { CADX.tipo = "psicologo"; PSX.msg = ""; PSX.erro = ""; PSX.v = { ...psxVazio(), nome: x.nome, clinica: x.empresa || "", whatsapp: x.whatsapp || "", email: x.email || "", cidade: x.cidade || "", uf: x.uf || "SP" }; ADMX.aba = "cadastro"; irPara("admin", ""); }; }
  }
};
ICON.crmb2b = '<path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-6h6v6"/>';
ICON.meuwhats = '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M9 9.5c.5 2 2 3.5 4.5 4.5"/>';
montarMenu = function () {
  _admxMontarMenuBase();
  if (!(D && D.assinante && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu) return;
  menu.querySelectorAll('[data-t="crm"],[data-t="crmb2b"],[data-t="meuwhats"]').forEach((b) => b.remove());
  const conta = menu.querySelector('[data-t="conta"]');
  [["crm", CRMX_FUNIS.cac.menu, "CACs", ICON.crm], ["crmb2b", CRMX_FUNIS.b2b.menu, "B2B", ICON.crmb2b], ["meuwhats", "Meu WhatsApp", "Whats", ICON.meuwhats]].forEach(([k, t, curto, ic]) => {
    const b = document.createElement("button"); b.dataset.t = k; if (tela === k) b.className = "ativo";
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ic}</svg><span class="nl">${t}</span><span class="nc">${curto}</span>`;
    b.onclick = () => irPara(k, ""); menu.insertBefore(b, conta || null);
  });
};
renderTela = function (c, a, primeiro, docs) {
  if (!["crm", "crmb2b", "meuwhats"].includes(tela)) { wpxParar(); return _admxRenderTelaBase(c, a, primeiro, docs); }
  if (!(D.assinante && D.assinante.crm)) { tela = "painel"; return _admxRenderTelaBase(c, a, primeiro, docs); }
  try { usoTela(); } catch (e) {}
  waxParar();
  if (tela === "meuwhats") return wpxRender(c);
  wpxParar();
  crmxUsarFunil(tela === "crmb2b" ? "b2b" : "cac");
  const F = CRMX_FUNIS[CRMX.funil];
  c.innerHTML = `<div class="topo"><div><h2>${F.titulo}</h2><p>${F.sub}</p></div></div><div id="adx-corpo"></div>`;
  crmxRender(c.querySelector("#adx-corpo"));
};
renderAdmin = function (c) { if (ADMX.aba === "crm") { ADMX.aba = "geral"; return irPara(CRMX.form && CRMX.form.funil === "b2b" ? "crmb2b" : "crm", ""); } return _admxRenderAdminMenu(c); };

// ---------- Meu WhatsApp: conectar pelo QR code e conversar pelo painel (sistema próprio de WhatsApp) ----------
let WPX = { est: null, carregando: false, qr: null, conectando: false, erro: "", conversas: null, aberta: "", msgs: null, rascunho: "", enviando: false, falha: "", busca: "", timer: null, filtro: "todas" };
function wpxParar() { if (WPX.timer) { clearInterval(WPX.timer); WPX.timer = null; } }
async function wpxEstado() { let r = null; try { r = await api("wap_estado"); } catch (e) {} WPX.est = r && r.ok ? r : { ok: false, erro: (r && r.erro) || "Não carregou." }; return WPX.est; }
async function wpxLista() { let r = null; try { r = await api("wap_conversas"); } catch (e) {} if (r && r.ok) WPX.conversas = r.conversas; else WPX.conversas = WPX.conversas || []; }
async function wpxMsgs() { if (!WPX.aberta) return; const ch = WPX.aberta; let r = null; try { r = await api("wap_mensagens", { chat: ch }); } catch (e) {} if (ch === WPX.aberta) WPX.msgs = r && r.ok ? r.mensagens : []; }
function wpxAtualizar() { if (tela !== "meuwhats") return wpxParar(); const ta = document.getElementById("wp-txt"); if (ta) WPX.rascunho = ta.value; const foco = document.activeElement && document.activeElement.id; render(); if (foco) { const el = document.getElementById(foco); if (el) { el.focus(); if (el.setSelectionRange && el.value != null) el.setSelectionRange(el.value.length, el.value.length); } } }
function wpxIniciar() {
  if (WPX.timer) return;
  WPX.timer = setInterval(async () => {
    if (tela !== "meuwhats") return wpxParar(); if (document.hidden) return;
    const antes = WPX.est && WPX.est.estado;
    if (WPX.qr || antes !== "conectado") { await wpxEstado(); if (WPX.est.estado === "conectado") { WPX.qr = null; wpxParar(); await wpxLista(); } return wpxAtualizar(); }
    await Promise.all([wpxLista(), wpxMsgs()]); wpxAtualizar();
  }, WPX.qr ? 4000 : 10000);
}
function wpxRender(c) {
  const topo = `<div class="topo"><div><h2>Meu WhatsApp</h2><p>O seu WhatsApp dentro do painel, pelo sistema próprio de WhatsApp do grupo. Só o Robles e o Everton têm esta área, cada um com o próprio número.</p></div></div>`;
  if (!WPX.est) { if (!WPX.carregando) { WPX.carregando = true; wpxEstado().then(async () => { if (WPX.est.estado === "conectado") await wpxLista(); WPX.carregando = false; wpxAtualizar(); }); } c.innerHTML = topo + '<div class="card"><span class="carregando"></span>Carregando…</div>'; return; }
  const E = WPX.est;
  if (!E.ok) { c.innerHTML = topo + `<div class="aviso critico"><span class="pequeno">${esc(E.erro || "")}</span></div>`; return; }
  if (!E.ligado) { c.innerHTML = topo + `<div class="aviso info"><b>Quase pronto</b><span class="pequeno">A tela já está no painel, mas o Ática ainda não foi ligado ao sistema de WhatsApp do servidor. Falta guardar a chave do sistema de WhatsApp no servidor do Ática (o Robles faz isso uma vez). Depois disso aparece aqui o botão para ler o QR code.</span></div>`; return; }
  wpxIniciar();
  if (E.estado !== "conectado") {
    c.innerHTML = topo + `<div class="card" style="max-width:560px">
      <div class="rotulo">Conexão</div><div class="t" style="margin-top:6px">Situação: ${esc(E.estado)}</div>
      <p class="pequeno" style="margin:10px 0">Abra o WhatsApp no celular › Configurações › Aparelhos conectados › Conectar um aparelho, e aponte para o QR code. Só as mensagens a partir da conexão aparecem aqui (o histórico antigo do celular não é copiado).</p>
      ${WPX.qr ? `<div style="background:#fff;padding:12px;display:inline-block;border-radius:8px"><img src="${esc(WPX.qr)}" alt="QR code" style="width:260px;height:260px;display:block"></div><p class="pequeno">O QR code muda a cada poucos segundos. Se expirar, toque em "Gerar outro QR code".</p>` : ""}
      ${WPX.erro ? `<div class="aviso critico"><span class="pequeno">${esc(WPX.erro)}</span></div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" id="wp-con"${WPX.conectando ? " disabled" : ""}>${WPX.conectando ? "Gerando…" : WPX.qr ? "Gerar outro QR code" : "Conectar meu WhatsApp (QR code)"}</button></div></div>`;
    c.querySelector("#wp-con").onclick = async () => { WPX.conectando = true; WPX.erro = ""; render(); let r = null; try { r = await api("wap_conectar"); } catch (e) {} WPX.conectando = false; if (r && r.ok) { if (r.estado === "conectado") { WPX.qr = null; await wpxEstado(); await wpxLista(); } else { WPX.qr = r.qr; wpxParar(); wpxIniciar(); } } else WPX.erro = (r && r.erro) || "Não foi possível gerar o QR code."; render(); };
    return;
  }
  const b = WPX.busca.trim().toLowerCase(), todas = WPX.conversas || [];
  const filtros = { todas: ["Todas", () => true], aguardando: ["Aguardando resposta", (x) => x.aguardando], grupos: ["Grupos", (x) => x.grupo] };
  const lista = todas.filter(filtros[WPX.filtro][1]).filter((x) => !b || [x.nome, x.numero, x.previa].join(" ").toLowerCase().includes(b));
  const conv = todas.find((x) => x.chat === WPX.aberta) || (WPX.aberta ? { chat: WPX.aberta, nome: null, numero: WPX.aberta.replace(/@.*/, ""), grupo: WPX.aberta.endsWith("@g.us") } : null);
  let dia = "";
  const msgs = WPX.msgs ? WPX.msgs.map((m) => { const d = new Date(m.ts).toLocaleDateString("pt-BR"); const sep = d !== dia ? `<div class="adx-dia">${d}</div>` : ""; dia = d; const corpo = m.texto ? esc(m.texto) : `<i>[${esc(m.tipo)}]</i>`; return sep + `<div class="adx-msg ${m.de_mim ? "out" : "in"}">${conv && conv.grupo && !m.de_mim && m.autor ? `<small style="margin:0 0 4px">${esc(m.autor)}</small>` : ""}${corpo}<small>${new Date(m.ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}${m.via === "painel" ? " · pelo painel" : ""}</small></div>`; }).join("") : "";
  c.innerHTML = topo + `<div class="card" style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><span class="etiqueta ok">conectado</span> <span class="pequeno">${E.numero ? admxFone(E.numero) : ""}</span></div><button class="btn sec" id="wp-sai" style="min-height:32px;padding:4px 10px">Desconectar</button></div>
  <div class="adx-wa ${WPX.aberta ? "aberta" : ""}">
    <div class="adx-wa-lista">
      <div style="display:flex;gap:6px"><input id="wp-busca" placeholder="Buscar nome ou número" value="${esc(WPX.busca)}" style="flex:1"><button class="btn sec" id="wp-nova" style="min-height:38px;padding:4px 12px">+ Nova</button></div>
      <div class="adx-chips">${Object.entries(filtros).map(([k, f]) => `<button data-wp-fil="${k}" class="${WPX.filtro === k ? "on" : ""}">${f[0]} (${todas.filter(f[1]).length})</button>`).join("")}</div>
      ${lista.slice(0, 200).map((x) => `<button class="adx-wa-c ${WPX.aberta === x.chat ? "on" : ""}" data-wp-abre="${esc(x.chat)}"><div class="t"><span>${x.aguardando ? '<span class="adx-bola"></span>' : ""}<b>${esc(x.nome || (x.numero ? admxFone(x.numero) : "Contato"))}</b></span><span class="pequeno">${admxHora(x.ultimo)}</span></div><div class="pequeno">${x.ultima_minha ? "Você: " : ""}${esc(x.previa || "")}</div><div class="pequeno">${x.grupo ? "grupo" : x.atica ? esc(x.atica) + " do Ática" : x.numero ? admxFone(x.numero) : ""}</div></button>`).join("") || '<div class="vazio">Nenhuma conversa ainda. As mensagens aparecem aqui a partir da conexão.</div>'}
    </div>
    <div class="adx-wa-conv">${!WPX.aberta ? `<div class="vazio" style="margin:auto;padding:30px;text-align:center">Escolha uma conversa ou toque em <b>+ Nova</b>.</div>` : `
      <div class="adx-wa-topo"><div><button class="btn sec" id="wp-volta" style="min-height:30px;padding:2px 10px;margin-right:8px">‹</button><b>${esc((conv && conv.nome) || (conv && conv.numero ? admxFone(conv.numero) : "Conversa"))}</b><div class="pequeno">${conv && conv.numero ? admxFone(conv.numero) : conv && conv.grupo ? "grupo" : ""}</div></div></div>
      <div class="adx-msgs" id="wp-msgs">${WPX.msgs ? msgs || '<div class="vazio" style="margin:auto">Nenhuma mensagem desde a conexão. Escreva abaixo para começar.</div>' : '<div class="pequeno" style="margin:auto"><span class="carregando"></span>Carregando…</div>'}</div>
      ${WPX.falha ? `<div class="aviso critico" style="margin:0 10px"><span class="pequeno">${esc(WPX.falha)}</span></div>` : ""}
      <div class="adx-env"><textarea id="wp-txt" placeholder="Escreva a mensagem (sai do seu WhatsApp)">${esc(WPX.rascunho)}</textarea><button class="btn" id="wp-env"${WPX.enviando ? " disabled" : ""}>${WPX.enviando ? "Enviando…" : "Enviar"}</button></div>`}
    </div></div>`;
  const q = (s) => c.querySelector(s);
  const m = q("#wp-msgs"); if (m) m.scrollTop = m.scrollHeight;
  q("#wp-sai").onclick = async () => { if (!confirm("Desconectar o seu WhatsApp do painel? Para voltar, é só ler o QR code de novo.")) return; try { await api("wap_desconectar"); } catch (e) {} WPX.est = null; WPX.aberta = ""; WPX.msgs = null; render(); };
  const bi = q("#wp-busca"); bi.oninput = () => { WPX.busca = bi.value; clearTimeout(WPX._t); WPX._t = setTimeout(wpxAtualizar, 250); };
  c.querySelectorAll("[data-wp-fil]").forEach((x) => x.onclick = () => { WPX.filtro = x.dataset.wpFil; render(); });
  c.querySelectorAll("[data-wp-abre]").forEach((x) => x.onclick = async () => { if (WPX.aberta !== x.dataset.wpAbre) { WPX.rascunho = ""; WPX.falha = ""; } WPX.aberta = x.dataset.wpAbre; WPX.msgs = null; render(); await wpxMsgs(); wpxAtualizar(); });
  q("#wp-nova").onclick = async () => { const n = prompt("WhatsApp com DDD (ex.: 17 99999-9999):"); if (!n) return; let d = n.replace(/\D/g, ""); if (d.length < 10) return alert("Número incompleto. Use DDD + número."); if (d.length <= 11) d = "55" + d; WPX.aberta = d + "@s.whatsapp.net"; WPX.msgs = null; WPX.rascunho = ""; WPX.falha = ""; render(); await wpxMsgs(); wpxAtualizar(); };
  if (!WPX.aberta) return;
  q("#wp-volta").onclick = () => { WPX.aberta = ""; WPX.msgs = null; render(); };
  const ta = q("#wp-txt"); ta.oninput = () => { WPX.rascunho = ta.value; };
  ta.onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); q("#wp-env").click(); } };
  q("#wp-env").onclick = async () => {
    const texto = ta.value.trim(); if (!texto || WPX.enviando) return;
    WPX.enviando = true; WPX.falha = ""; WPX.rascunho = texto; render();
    let r = null; try { r = await api("wap_enviar", { chat: WPX.aberta, texto }); } catch (e) {}
    WPX.enviando = false;
    if (r && r.ok) { WPX.rascunho = ""; await Promise.all([wpxMsgs(), wpxLista()]); } else WPX.falha = (r && r.erro) || "Não foi possível enviar.";
    wpxAtualizar();
  };
}

// ================= CRM no padrão do Funil de vendas do Portal Maximus (quadro estilo Trello) — 14/12/2026 =================
(function () {
  const css = `
.akb{display:flex;gap:12px;overflow-x:auto;padding-bottom:10px;align-items:flex-start}
.akcol{flex:0 0 280px;background:rgba(255,255,255,.03);border:1px solid var(--line);border-top:3px solid var(--ouro);border-radius:8px;padding:10px;min-height:120px}
.akcol.c-alerta{border-top-color:#E5A13B}.akcol.c-ok{border-top-color:#3FA66B}.akcol.c-ruim{border-top-color:#E5484D}
.akcol.sobre{background:rgba(226,182,87,.10)}
.aktit{font:700 12px 'Chakra Petch';letter-spacing:.08em;text-transform:uppercase;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center}
.akcard{background:var(--bg2,#141418);border:1px solid var(--line);border-radius:8px;padding:10px;margin-bottom:8px;display:grid;gap:6px;cursor:grab}
.akcard:hover{border-color:var(--ouro)}.akcard.arrastando{opacity:.4}
.akcard .knome{font-weight:600;cursor:pointer}
.akl{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.apill{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:1px 8px;font-size:11px;color:var(--sub);white-space:nowrap}
.apill.ok{border-color:#3FA66B;color:#3FA66B}.apill.alerta{border-color:#E5A13B;color:#E5A13B}.apill.ruim{border-color:#E5484D;color:#E5484D}
.akcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:12px}
.akcards .cartao{border:1px solid var(--line);border-radius:8px;padding:10px}.akcards .r{font-size:11px;color:var(--sub);text-transform:uppercase;letter-spacing:.06em}.akcards .v{font-size:22px;font-weight:700}.akcards .s{font-size:12px;color:var(--sub)}
.akbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center}.akbar select,.akbar input{width:auto;min-height:38px}
.akhist td{padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top;font-size:13px}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
const CRMK_ETAPAS = { novo: "Lead", contato: "Contato feito", apresentacao: "Qualificação", negociacao: "Em negociação" };
const CRMK_SAIDAS = { fechado: "Ganho", perdido: "Perdido", fora_icp: "Fora do ICP" };
const CRMK_TEMP = ["Frio", "Morno", "Quente"];
const CRMK_ORIGENS = ["Indicação", "Instagram", "WhatsApp", "Site", "Clube de tiro", "Prova / evento", "Prospecção", "Planilha de laudos", "Manual"];
const CRMK_RESP = ["Robles", "Everton"];
for (const f of Object.values(CRMX_FUNIS)) f.etapas = { ...CRMK_ETAPAS, ...CRMK_SAIDAS };
let CRMK = { visao: "funil", resp: "", origem: "", temp: "", tipo: "", ordem: "", novo: false, novoErro: "", porColuna: 60 };
const crmkFone = (w) => w ? admxFone(w) : "";
const crmkReais = (v) => v == null || v === "" ? "" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const crmkData = (d) => d ? new Date(String(d).length === 10 ? d + "T12:00:00" : d).toLocaleDateString("pt-BR") : "";
const crmkCorTemp = (t) => t === "Quente" ? "ruim" : t === "Morno" ? "alerta" : "";
const crmkTitulo = (x) => (CRMX.funil === "b2b" ? (x.empresa || x.nome) : x.nome) || "Sem nome";
async function crmkSalvar(id, campos, msg) {
  let r = null; try { r = await api("crm_atualizar", { id, ...campos }); } catch (e) {}
  if (!(r && r.ok)) { alert((r && r.erro) || "Não foi possível salvar."); return false; }
  const x = (CRMX.itens || []).find((i) => i.id === id); if (x) Object.assign(x, campos, campos.etapa ? { etapa_em: new Date().toISOString(), motivo_saida: campos.motivo || null } : {});
  if (msg) CRMX.aviso = msg;
  return true;
}
async function crmkMover(x, etapa) {
  let motivo = "";
  if (etapa === "perdido" || etapa === "fora_icp") { motivo = prompt("Motivo (" + CRMK_SAIDAS[etapa] + "):") || ""; if (!motivo.trim()) return; }
  if (await crmkSalvar(x.id, { etapa, motivo }, "")) { if (CRMX.aberto === x.id) crmxNotas(x.id); render(); }
}
crmxRender = function (c) {
  if (CRMX.itens === null) { if (!CRMX.carregando) crmxCarregar(); c.innerHTML = '<div class="card"><span class="carregando"></span>Carregando…</div>'; return; }
  if (CRMX.erro) { c.innerHTML = `<div class="aviso critico"><b>CRM</b><span class="pequeno">${esc(CRMX.erro)}</span></div>`; return; }
  if (CRMX.aberto) return crmxDetalhe(c);
  const F = CRMX_FUNIS[CRMX.funil], b2b = CRMX.funil === "b2b", hoje = admxHoje(), it = CRMX.itens, f = CRMK;
  const cols = f.visao === "funil" ? CRMK_ETAPAS : CRMK_SAIDAS;
  const busca = CRMX.busca.trim().toLowerCase();
  const filtrados = it.filter((x) => (!busca || [x.nome, x.empresa, x.contato, x.cidade, x.whatsapp, x.email].join(" ").toLowerCase().includes(busca))
    && (!f.resp || (f.resp === "sem" ? !x.responsavel : x.responsavel === f.resp)) && (!f.origem || x.origem === f.origem) && (!f.temp || x.temperatura === f.temp) && (!f.tipo || x.tipo === f.tipo));
  const ordenar = (a, z) => f.ordem === "recentes" ? String(z.atualizado_em).localeCompare(String(a.atualizado_em)) : ((a.proximo_contato || "9999") < (z.proximo_contato || "9999") ? -1 : (a.proximo_contato || "9999") > (z.proximo_contato || "9999") ? 1 : String(z.atualizado_em).localeCompare(String(a.atualizado_em)));
  const origens = [...new Set([...CRMK_ORIGENS, ...it.map((x) => x.origem).filter(Boolean)])];
  const op = (v, t, at) => `<option value="${esc(v)}"${String(at) === String(v) ? " selected" : ""}>${esc(t)}</option>`;
  const chaves = Object.keys(cols), proxima = (e) => chaves[chaves.indexOf(e) + 1];
  const cartao = (x) => {
    const atras = x.proximo_contato && x.proximo_contato < hoje;
    return `<div class="akcard" draggable="true" data-ak-id="${esc(x.id)}"><div class="knome" data-ak-abre="${esc(x.id)}">${esc(crmkTitulo(x))}</div>
      <div class="pequeno">${[b2b ? (x.contato || (x.empresa ? x.nome : "")) : "", crmkFone(x.whatsapp)].filter(Boolean).map(esc).join(" · ")}</div>
      <div class="akl">${b2b && x.tipo ? `<span class="apill">${esc(CRMX_TIPOS[x.tipo] || x.tipo)}</span>` : ""}${x.origem ? `<span class="apill">${esc(x.origem)}</span>` : ""}${x.temperatura ? `<span class="apill ${crmkCorTemp(x.temperatura)}">${esc(x.temperatura)}</span>` : ""}${x.valor ? `<span class="apill ok">${crmkReais(x.valor)}</span>` : ""}<span class="pequeno">${esc(x.responsavel || "sem responsável")}</span></div>
      ${x.proximo_contato ? `<div class="pequeno"><span class="${atras ? "apill ruim" : ""}">Próximo contato: ${crmkData(x.proximo_contato)}${atras ? " (atrasado)" : ""}</span></div>` : ""}
      ${f.visao !== "funil" && x.motivo_saida ? `<div class="pequeno">Motivo: ${esc(x.motivo_saida)}</div>` : ""}
      ${f.visao === "funil" && proxima(x.etapa) ? `<button class="btn sec" data-ak-prox="${esc(x.id)}" style="min-height:28px;padding:2px 10px;justify-self:start">→ ${esc(cols[proxima(x.etapa)])}</button>` : ""}</div>`;
  };
  const totais = {}, valores = {};
  for (const e of [...Object.keys(CRMK_ETAPAS), ...Object.keys(CRMK_SAIDAS)]) { const a = filtrados.filter((x) => x.etapa === e); totais[e] = a.length; valores[e] = a.reduce((t, x) => t + (Number(x.valor) || 0), 0); }
  const novo = !f.novo ? "" : `<div class="card" style="margin-bottom:12px"><div class="rotulo">Novo lead</div>
    <div class="akbar" style="margin-top:10px">${b2b ? `<input id="kn-empresa" placeholder="Empresa / escritório *" style="flex:2;min-width:200px">` : ""}<input id="kn-nome" placeholder="${b2b ? "Nome do contato" : "Nome *"}" style="flex:1;min-width:180px">
      <input id="kn-wpp" inputmode="tel" placeholder="WhatsApp com DDD *" style="flex:1;min-width:150px"><input id="kn-email" type="email" placeholder="E-mail" style="flex:1;min-width:160px"><input id="kn-cidade" placeholder="Cidade" style="flex:1;min-width:120px"><input id="kn-uf" placeholder="UF" maxlength="2" style="width:60px">
      ${b2b ? `<select id="kn-tipo">${Object.entries(CRMX_TIPOS).map(([k, t]) => op(k, t, F.tipo)).join("")}</select>` : ""}
      <select id="kn-origem">${op("", "Origem", "")}${origens.map((o) => op(o, o, "")).join("")}</select><select id="kn-temp">${op("", "Temperatura", "")}${CRMK_TEMP.map((t) => op(t, t, "")).join("")}</select>
      <select id="kn-resp">${CRMK_RESP.map((r) => op(r, r, (D.assinante.nome || "").split(" ")[0])).join("")}</select>
      <button class="btn" id="kn-ok">Cadastrar lead</button></div>
    ${f.novoErro ? `<div class="aviso critico"><span class="pequeno">${esc(f.novoErro)}</span></div>` : ""}
    <div class="pequeno">Lead só entra com WhatsApp (celular). O painel avisa se o número já estiver no funil.</div></div>`;
  c.innerHTML = `${CRMX.aviso ? `<div class="aviso info" style="margin-bottom:12px"><span class="pequeno">${esc(CRMX.aviso)}</span></div>` : ""}
  <div class="akcards">${Object.entries(cols).map(([k, t]) => `<div class="cartao"><div class="r">${esc(t)}</div><div class="v">${totais[k]}</div>${valores[k] ? `<div class="s">${crmkReais(valores[k])}</div>` : ""}</div>`).join("")}</div>
  ${novo}
  <div class="akbar">
    <button class="btn" id="ak-novo">${f.novo ? "Fechar" : "+ Novo lead"}</button>
    <input id="crm-busca" type="search" placeholder="Buscar ${b2b ? "empresa, contato" : "nome"} ou WhatsApp…" value="${esc(CRMX.busca)}" style="min-width:220px">
    <select data-ak-f="resp">${op("", "Todos os responsáveis", f.resp)}${CRMK_RESP.map((r) => op(r, r, f.resp)).join("")}${op("sem", "Sem responsável", f.resp)}</select>
    ${b2b ? `<select data-ak-f="tipo">${op("", "Tipo: todos", f.tipo)}${Object.entries(CRMX_TIPOS).map(([k, t]) => op(k, t, f.tipo)).join("")}</select>` : ""}
    <select data-ak-f="origem">${op("", "Origem: todas", f.origem)}${origens.map((o) => op(o, o, f.origem)).join("")}</select>
    <select data-ak-f="temp">${op("", "Temperatura: todas", f.temp)}${CRMK_TEMP.map((t) => op(t, t, f.temp)).join("")}</select>
    <select data-ak-f="visao">${op("funil", "Funil de vendas", f.visao)}${op("saidas", "Ganhos, perdidos e fora do ICP", f.visao)}</select>
    <select data-ak-f="ordem">${op("", "Ordem: próximo contato", f.ordem)}${op("recentes", "Ordem: mais recentes", f.ordem)}</select>
  </div>
  <div class="akb">${Object.entries(cols).map(([k, t], i) => { const lista = filtrados.filter((x) => x.etapa === k).sort(ordenar); const cor = f.visao === "funil" ? ["", "", "c-alerta", "c-ok"][i] || "" : ["c-ok", "c-ruim", ""][i];
    return `<div class="akcol ${cor}" data-ak-col="${k}"><div class="aktit"><span>${esc(t)}</span><span class="apill">${lista.length}</span></div>${lista.slice(0, f.porColuna).map(cartao).join("") || '<div class="vazio">Nenhum lead.</div>'}${lista.length > f.porColuna ? `<div class="pequeno">Mostrando ${f.porColuna} de ${lista.length}. <a href="#" data-ak-mais="1">Ver mais</a> ou use a busca e os filtros.</div>` : ""}</div>`; }).join("")}</div>
  ${f.visao === "funil" ? `<p class="pequeno">Arraste o cartão para outra coluna ou use o botão →. Ganho, Perdido e Fora do ICP ficam dentro do lead (Perdido e Fora do ICP pedem o motivo).</p>` : ""}`;
  const q = (s) => c.querySelector(s);
  q("#ak-novo").onclick = () => { f.novo = !f.novo; f.novoErro = ""; render(); };
  c.querySelectorAll("[data-ak-f]").forEach((el) => el.onchange = () => { f[el.dataset.akF] = el.value; render(); });
  const bi = q("#crm-busca"); bi.oninput = () => { CRMX.busca = bi.value; clearTimeout(CRMX._t); CRMX._t = setTimeout(() => { render(); const n = document.getElementById("crm-busca"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 300); };
  c.querySelectorAll("[data-ak-abre]").forEach((el) => el.onclick = () => { CRMX.aberto = el.dataset.akAbre; CRMX.notas = null; CRMX.aviso = ""; crmxNotas(CRMX.aberto); render(); window.scrollTo(0, 0); });
  c.querySelectorAll("[data-ak-prox]").forEach((el) => el.onclick = (e) => { e.stopPropagation(); const x = it.find((i) => i.id === el.dataset.akProx); if (x) crmkMover(x, proxima(x.etapa)); });
  c.querySelectorAll("[data-ak-mais]").forEach((el) => el.onclick = (e) => { e.preventDefault(); f.porColuna += 100; render(); });
  c.querySelectorAll(".akcard").forEach((el) => { el.ondragstart = (e) => { e.dataTransfer.setData("text/plain", el.dataset.akId); el.classList.add("arrastando"); }; el.ondragend = () => el.classList.remove("arrastando"); });
  c.querySelectorAll("[data-ak-col]").forEach((col) => {
    col.ondragover = (e) => { e.preventDefault(); col.classList.add("sobre"); }; col.ondragleave = () => col.classList.remove("sobre");
    col.ondrop = (e) => { e.preventDefault(); col.classList.remove("sobre"); const x = it.find((i) => i.id === e.dataTransfer.getData("text/plain")); if (x && x.etapa !== col.dataset.akCol) crmkMover(x, col.dataset.akCol); };
  });
  if (q("#kn-ok")) q("#kn-ok").onclick = async () => {
    const g = (s) => (q(s) ? q(s).value.trim() : "");
    const nome = b2b ? (g("#kn-nome") || g("#kn-empresa")) : g("#kn-nome");
    if (b2b ? !g("#kn-empresa") : nome.length < 3) { f.novoErro = b2b ? "Informe a empresa ou escritório." : "Informe o nome."; return render(); }
    if (g("#kn-wpp").replace(/\D/g, "").length < 10) { f.novoErro = "Informe o WhatsApp com DDD. Lead sem WhatsApp não entra no funil."; return render(); }
    q("#kn-ok").disabled = true;
    let r = null; try { r = await api("crm_salvar", { funil: CRMX.funil, nome, empresa: b2b ? g("#kn-empresa") : "", contato: b2b ? g("#kn-nome") : "", whatsapp: g("#kn-wpp"), email: g("#kn-email"), cidade: g("#kn-cidade"), uf: g("#kn-uf"), tipo: b2b ? g("#kn-tipo") : "cac", origem: g("#kn-origem"), temperatura: g("#kn-temp"), responsavel: g("#kn-resp"), etapa: "novo" }); } catch (e) {}
    if (r && r.ok) { f.novo = false; f.novoErro = ""; CRMX.aviso = "Lead cadastrado."; await crmxCarregar(); } else { f.novoErro = (r && r.erro) || "Não foi possível cadastrar."; render(); }
  };
};
crmxDetalhe = function (c) {
  const x = (CRMX.itens || []).find((i) => i.id === CRMX.aberto);
  if (!x) { CRMX.aberto = null; return crmxRender(c); }
  const b2b = CRMX.funil === "b2b", saiu = !!CRMK_SAIDAS[x.etapa];
  const origens = [...new Set([...CRMK_ORIGENS, ...(CRMX.itens || []).map((i) => i.origem).filter(Boolean)])];
  const campo = (rot, k, tipo, extra) => `<label style="flex:1;min-width:180px">${rot}<input data-ak-campo="${k}" type="${tipo || "text"}" value="${esc(k === "whatsapp" ? crmkFone(x[k]) : x[k] ?? "")}" ${extra || ""}></label>`;
  const lista = (rot, k, ops, vazio) => `<label style="flex:1;min-width:160px">${rot}<select data-ak-campo="${k}"><option value="">${vazio}</option>${ops.map((o) => Array.isArray(o) ? `<option value="${esc(o[0])}"${x[k] === o[0] ? " selected" : ""}>${esc(o[1])}</option>` : `<option${x[k] === o ? " selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
  const notas = CRMX.notas;
  c.innerHTML = `<div style="margin-bottom:10px"><a href="#" id="ak-volta">← ${esc(CRMX_FUNIS[CRMX.funil].titulo)}</a></div>
  ${CRMX.aviso ? `<div class="aviso info" style="margin-bottom:12px"><span class="pequeno">${esc(CRMX.aviso)}</span></div>` : ""}
  <div class="card"><div class="t" style="font-size:20px;margin-bottom:10px">${esc(crmkTitulo(x))}</div>
    <div class="akl">${Object.entries(CRMK_ETAPAS).map(([k, t]) => `<button class="btn ${x.etapa === k ? "" : "sec"}" data-ak-etapa="${k}" style="min-height:34px;padding:4px 12px">${esc(t)}</button>`).join("")}<span style="flex:1"></span>
      ${saiu ? `<span class="apill ${x.etapa === "fechado" ? "ok" : "ruim"}">${esc(CRMK_SAIDAS[x.etapa])}${x.motivo_saida ? " — " + esc(x.motivo_saida) : ""}</span>` : Object.entries(CRMK_SAIDAS).map(([k, t]) => `<button class="btn sec" data-ak-etapa="${k}" style="min-height:34px;padding:4px 12px">${k === "fechado" ? "✓ " : ""}${esc(t)}</button>`).join("")}</div>
    <div class="pequeno" style="margin-top:8px">Cadastrado em ${crmkData(x.criado_em)} · nesta etapa desde ${crmkData(x.etapa_em || x.atualizado_em)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      ${x.whatsapp ? `<button class="btn" id="cd-wa">Conversar no WhatsApp do Ática</button><button class="btn sec" id="ak-meuwa">Abrir no Meu WhatsApp</button>` : ""}
      ${["despachante", "instrutor", "cac"].includes(x.tipo) && x.etapa !== "fechado" ? `<button class="btn sec" id="cd-cad">Cadastrar no Ática</button>` : ""}
      ${x.tipo === "psicologo" && x.etapa !== "fechado" ? `<button class="btn sec" id="cd-cad-psi">Cadastrar na lista de psicólogos</button>` : ""}
    </div></div>
  <div class="card" style="margin-top:14px"><div class="rotulo">Dados do lead</div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">
    ${b2b ? campo("Empresa / escritório", "empresa") + campo("Contato", "contato") + campo("Cargo", "cargo") : campo("Nome", "nome")}
    ${campo("WhatsApp", "whatsapp", "tel")}${campo("E-mail", "email", "email")}${campo("Cidade", "cidade")}${campo("UF", "uf", "text", 'maxlength="2" style="max-width:70px"')}
    ${b2b ? lista("Tipo", "tipo", Object.entries(CRMX_TIPOS), "—") : ""}${lista("Origem", "origem", origens, "—")}${lista("Temperatura", "temperatura", CRMK_TEMP, "—")}
    ${campo("Valor estimado (R$)", "valor", "text", 'inputmode="decimal"')}${campo("Próximo contato", "proximo_contato", "date")}${lista("Responsável", "responsavel", CRMK_RESP, "Sem responsável")}</div>
    <label style="display:block;margin-top:10px">Observações<textarea data-ak-campo="observacoes" rows="3">${esc(x.observacoes || "")}</textarea></label>
    <p class="pequeno" style="margin:8px 0 0">Cada campo salva sozinho quando você sai dele.</p></div>
  <div class="card" style="margin-top:14px"><div class="rotulo">Histórico</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;margin-top:10px"><textarea id="cd-nota" rows="2" placeholder="Anotação: o que foi conversado, próximo passo…" style="flex:1;min-width:240px"></textarea><button class="btn" id="cd-nota-ok">Anotar</button></div>
    ${notas === null ? '<div class="pequeno" style="margin-top:10px"><span class="carregando"></span>Carregando…</div>' : notas.length ? `<table class="akhist" style="width:100%;margin-top:10px;border-collapse:collapse"><tbody>${notas.map((n) => `<tr><td style="white-space:nowrap">${new Date(n.criado_em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" })}</td><td><span class="apill">${/^Etapa:/.test(n.texto) ? "etapa" : "nota"}</span></td><td style="white-space:pre-wrap">${esc(n.texto)}</td><td>${esc((n.autor || "—").split(" ")[0])}</td></tr>`).join("")}</tbody></table>` : '<div class="vazio" style="margin-top:10px">Sem histórico.</div>'}</div>
  <button class="btn sec" id="cd-exclui" style="margin-top:14px">Excluir lead</button>`;
  const q = (s) => c.querySelector(s);
  q("#ak-volta").onclick = (e) => { e.preventDefault(); CRMX.aberto = null; CRMX.aviso = ""; render(); };
  c.querySelectorAll("[data-ak-etapa]").forEach((el) => el.onclick = () => { if (el.dataset.akEtapa !== x.etapa) crmkMover(x, el.dataset.akEtapa); });
  c.querySelectorAll("[data-ak-campo]").forEach((el) => el.onchange = async () => { const k = el.dataset.akCampo; if (await crmkSalvar(x.id, { [k]: el.value }, "")) { if (k === "whatsapp") x.whatsapp = el.value.replace(/\D/g, "").replace(/^(?!55)/, "55"); CRMX.aviso = "Salvo."; render(); } else render(); });
  q("#cd-nota-ok").onclick = async () => { const t = q("#cd-nota").value.trim(); if (t.length < 2) return; q("#cd-nota-ok").disabled = true; const r = await crmxNotas(x.id, t); if (!(r && r.ok)) alert((r && r.erro) || "Não foi possível anotar."); };
  q("#cd-exclui").onclick = async () => { if (!confirm("Excluir o lead \"" + crmkTitulo(x) + "\" e o histórico dele?")) return; let r = null; try { r = await api("crm_excluir", { id: x.id }); } catch (e) {} if (r && r.ok) { CRMX.aberto = null; CRMX.aviso = "Lead excluído."; await crmxCarregar(); } else alert((r && r.erro) || "Não foi possível excluir."); };
  if (q("#cd-wa")) q("#cd-wa").onclick = () => { WAX.aberta = String(x.whatsapp).replace(/\D/g, ""); WAX.conv = null; WAX.convDe = ""; ADMX.aba = "whats"; irPara("admin", ""); };
  if (q("#ak-meuwa")) q("#ak-meuwa").onclick = () => { WPX.aberta = String(x.whatsapp).replace(/\D/g, "") + "@s.whatsapp.net"; WPX.msgs = null; irPara("meuwhats", ""); wpxMsgs().then(wpxAtualizar); };
  if (q("#cd-cad")) q("#cd-cad").onclick = () => { CADX.tipo = x.tipo; CADX.crmId = x.id; CADX.msg = ""; CADX.erro = ""; CADX.v = { nome: x.contato || x.nome, whatsapp: x.whatsapp ? admxFone(x.whatsapp) : "", email: x.email || "", empresa: x.empresa || "", cidade: x.cidade || "", uf: x.uf || "SP", plano: "teste", valor: "", forma: "Pix", avisar: true }; ADMX.aba = "cadastro"; irPara("admin", ""); };
  if (q("#cd-cad-psi")) q("#cd-cad-psi").onclick = () => { CADX.tipo = "psicologo"; PSX.msg = ""; PSX.erro = ""; PSX.v = { ...psxVazio(), nome: x.contato || x.nome, clinica: x.empresa || "", whatsapp: x.whatsapp || "", email: x.email || "", cidade: x.cidade || "", uf: x.uf || "SP" }; ADMX.aba = "cadastro"; irPara("admin", ""); };
};

// ================= Meu WhatsApp: ver e enviar áudio, imagem, vídeo e documento — 14/12/2026 =================
WPX.midia = {}; WPX.gravador = null;
const WPX_MIDIA = ["imagem", "áudio", "vídeo", "arquivo", "figurinha"];
function wpxMidiaHtml(m) {
  const x = WPX.midia[m.id];
  if (!x) return `<button class="btn sec" data-wp-midia="${m.id}" style="min-height:28px;padding:2px 10px;margin-top:6px">${m.tipo === "áudio" ? "▶ Ouvir áudio" : m.tipo === "imagem" || m.tipo === "figurinha" ? "Ver imagem" : m.tipo === "vídeo" ? "▶ Ver vídeo" : "Baixar arquivo"}</button>`;
  if (x === "carregando") return '<div class="pequeno" style="margin-top:6px"><span class="carregando"></span>Baixando…</div>';
  if (x.erro) return `<div class="pequeno" style="margin-top:6px">${esc(x.erro)}</div>`;
  const src = "data:" + x.mime + ";base64," + x.base64;
  if (/^image\//.test(x.mime)) return `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="" style="max-width:260px;max-height:320px;border-radius:6px;display:block;margin-top:6px"></a>`;
  if (/^audio\//.test(x.mime)) return `<audio controls src="${src}" style="margin-top:6px;max-width:260px"></audio>`;
  if (/^video\//.test(x.mime)) return `<video controls src="${src}" style="margin-top:6px;max-width:260px;border-radius:6px"></video>`;
  return `<a class="btn sec" download="${esc(x.nome || m.texto || "arquivo")}" href="${src}" style="min-height:28px;padding:2px 10px;margin-top:6px;display:inline-block">Salvar ${esc(x.nome || m.texto || "arquivo")}</a>`;
}
const _wpxRenderBase = wpxRender;
wpxRender = function (c) {
  _wpxRenderBase(c);
  if (!WPX.aberta || !WPX.msgs) return;
  const bolhas = c.querySelectorAll(".adx-msg");
  WPX.msgs.forEach((m, i) => {
    const el = bolhas[i]; if (!el || !WPX_MIDIA.includes(m.tipo)) return;
    if (!m.texto) { const it = el.querySelector("i"); if (it) it.textContent = "[" + m.tipo + "]"; }
    const sm = el.querySelector(":scope > small:last-of-type");
    if (sm) sm.insertAdjacentHTML("beforebegin", wpxMidiaHtml(m)); else el.insertAdjacentHTML("beforeend", wpxMidiaHtml(m));
  });
  c.querySelectorAll("[data-wp-midia]").forEach((b) => b.onclick = async () => {
    const id = b.dataset.wpMidia; WPX.midia[id] = "carregando"; wpxAtualizar();
    let r = null; try { r = await api("wap_midia", { id }); } catch (e) {}
    WPX.midia[id] = r && r.ok ? r : { erro: (r && r.erro) || "Não consegui baixar agora." }; wpxAtualizar();
  });
  const env = c.querySelector(".adx-env"); if (!env) return;
  env.insertAdjacentHTML("afterbegin", `<input type="file" id="wp-arq" style="display:none"><button class="btn sec" id="wp-anexo" title="Enviar foto, vídeo ou documento" style="min-height:44px;padding:4px 12px">📎</button><button class="btn sec" id="wp-mic" title="Gravar áudio" style="min-height:44px;padding:4px 12px">${WPX.gravador ? "⏹ Parar e enviar" : "🎙"}</button>`);
  if (WPX.gravador) env.insertAdjacentHTML("afterend", '<p class="pequeno" style="margin:0 10px 6px;color:#E5484D">Gravando áudio… toque em "Parar e enviar" quando terminar.</p>');
  const enviarArquivo = async (base64, mime, nome, tipo) => {
    WPX.enviando = true; WPX.falha = ""; wpxAtualizar();
    const legenda = tipo === "audio" ? "" : (document.getElementById("wp-txt") || {}).value || "";
    let r = null; try { r = await api("wap_enviar_midia", { chat: WPX.aberta, arquivo: base64, mime, nome, tipo, legenda: legenda.trim() }); } catch (e) {}
    WPX.enviando = false;
    if (r && r.ok) { if (tipo !== "audio") WPX.rascunho = ""; await Promise.all([wpxMsgs(), wpxLista()]); } else WPX.falha = (r && r.erro) || "Não foi possível enviar o arquivo.";
    wpxAtualizar();
  };
  const ler = (blob) => new Promise((ok, falha) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1] || ""); fr.onerror = falha; fr.readAsDataURL(blob); });
  c.querySelector("#wp-anexo").onclick = () => c.querySelector("#wp-arq").click();
  c.querySelector("#wp-arq").onchange = async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (f.size > 16 * 1024 * 1024) { WPX.falha = "Arquivo grande demais (máximo 16 MB)."; return wpxAtualizar(); }
    const ta = document.getElementById("wp-txt"); if (ta) WPX.rascunho = ta.value;
    const tipo = /^image\//.test(f.type) ? "imagem" : /^video\//.test(f.type) ? "video" : /^audio\//.test(f.type) ? "audio" : "documento";
    enviarArquivo(await ler(f), f.type || "application/octet-stream", f.name, tipo);
  };
  c.querySelector("#wp-mic").onclick = async () => {
    if (WPX.gravador) { WPX.gravador.stop(); return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { WPX.falha = "Não consegui usar o microfone. Libere o microfone para este site."; return wpxAtualizar(); }
    const tipoRec = ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
    const rec = new MediaRecorder(stream, tipoRec ? { mimeType: tipoRec } : undefined), partes = [];
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) partes.push(ev.data); };
    rec.onstop = async () => { stream.getTracks().forEach((t) => t.stop()); WPX.gravador = null; const blob = new Blob(partes, { type: rec.mimeType || "audio/webm" }); if (blob.size < 1500) { WPX.falha = "Áudio muito curto."; return wpxAtualizar(); } enviarArquivo(await ler(blob), blob.type, "audio.ogg", "audio"); };
    rec.start(); WPX.gravador = rec; wpxAtualizar();
  };
};
const _wpxAtualizarBase = wpxAtualizar;
wpxAtualizar = function () { if ([...document.querySelectorAll("#conteudo audio, #conteudo video")].some((a) => !a.paused)) return; _wpxAtualizarBase(); };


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
/* celular: o texto fica numa linha inteira e os campos descem para a linha de baixo (antes o nome da arma quebrava letra por letra) */
@media(max-width:640px){.dtx-doc{flex-wrap:wrap}.dtx-doc .i{flex:1 1 100%}.dtx-doc input{flex:1 1 120px;min-width:0}}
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


// ================= Renovação de CRAF pela IN DG/PF 330/2026 (mês de aniversário) — 17/12/2026 =================
// Admin (Robles e Everton): levantamento de todos os CRAFs antigos, nascimento, protocolo e decisão judicial.
// Atirador: pede a data de nascimento e deixa marcar a renovação já protocolada.
let I330 = { dados: null, carregando: false, erro: "", filtro: "pendentes", busca: "", msg: "", editando: null };
const I330_SIT = {
  atrasado: ["Prazo vencido", "vencido"], vence_90: ["Vence em 90 dias", "v30"], ok: ["No prazo", "ok"],
  falta_nascimento: ["Falta nascimento", "falta"], falta_emissao: ["Falta data de emissão", "falta"],
  protocolado: ["Renovação protocolada", "ok"], decisao_judicial: ["Decisão judicial", "v90"],
};
const I330_MES = ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
(function () {
  const css = `
.i3-form{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}
.i3-form input{min-width:130px;max-width:180px}
.i3-cal{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin:8px 0 14px}
.i3-cal div{border:1px solid var(--line);border-radius:6px;padding:6px 8px;font-size:12px}
.i3-cal b{display:block;font:600 12px 'Chakra Petch';text-transform:uppercase;color:var(--ouro)}
.i3-meu{border:1px solid #c0392b;background:rgba(192,57,43,.08);border-radius:8px;padding:12px 14px;margin:0 0 12px}
.i3-meu.a{border-color:#e67e22;background:rgba(230,126,34,.07)}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
const i3Data = (d) => d ? new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString("pt-BR") : "—";
const i3Fone = (w) => (typeof admxFone === "function" ? admxFone(w) : w || "");
async function i3Carregar() {
  I330.carregando = true; I330.erro = "";
  try { const r = await api("adm_in330"); if (r.ok) I330.dados = r; else I330.erro = r.erro || "Não foi possível carregar."; } catch (e) { I330.erro = "Sem conexão."; }
  I330.carregando = false; if (tela === "in330") render();
}
function i3Csv(linhas) {
  const cab = ["Atirador", "WhatsApp", "Despachante", "Nascimento", "Arma", "Série", "Emitido em", "Validade no papel", "Prazo real", "Situação", "Protocolo", "Decisão judicial"];
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const txt = [cab, ...linhas.map((l) => [l.nome, l.whatsapp, l.despachante, i3Data(l.nascimento), l.arma, l.serie, i3Data(l.emitido_em), i3Data(l.validade_impressa), i3Data(l.validade), (I330_SIT[l.situacao] || [l.situacao])[0], l.protocolo, l.decisao])].map((r) => r.map(q).join(";")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + txt], { type: "text/csv" })); a.download = "renovacao-craf-in330.csv"; a.click();
}
function i3Wa(l) {
  const nome = String(l.nome || "").split(" ")[0];
  let t;
  if (l.situacao === "falta_nascimento") t = `Olá, ${nome}! Aqui é do Ática. Pela IN 330/2026 da Polícia Federal, os CRAFs emitidos antes de 21/07/2023 não vencem mais na data impressa: o prazo de renovação é pelo mês do seu aniversário. Pode me passar sua data de nascimento para calcularmos o prazo certo dos seus CRAFs?`;
  else if (l.situacao === "atrasado") t = `Olá, ${nome}! Aqui é do Ática. Pela IN 330/2026 da PF, o prazo para protocolar a renovação do seu CRAF (${String(l.arma || "").slice(0, 60)}) era ${i3Data(l.validade)}, mesmo com outra data impressa no documento. Você já protocolou? Se não, vamos cuidar disso agora.`;
  else t = `Olá, ${nome}! Aqui é do Ática. Pela IN 330/2026 da PF, o seu CRAF (${String(l.arma || "").slice(0, 60)}) precisa ter a renovação protocolada até ${i3Data(l.validade)}, mesmo com outra data impressa no documento. Quer ajuda para separar os documentos?`;
  return `https://wa.me/${String(l.whatsapp || "").replace(/\D/g, "")}?text=${encodeURIComponent(t)}`;
}
function i3Render(c) {
  if (!I330.dados && !I330.carregando && !I330.erro) i3Carregar();
  const cab = `<div class="cab-tela"><h2>Renovação de CRAF (IN 330)</h2><p class="pequeno">CRAFs de CAC emitidos antes de 21/07/2023 e válidos em 20/07/2026 não seguem a data impressa: o prazo para protocolar a renovação é pelo mês de nascimento do dono (IN DG/PF 330/2026). CRAFs emitidos depois de 21/07/2023 seguem a data do papel. O CR mantém a validade original (IN 322/2025). Não é parecer jurídico.</p></div>`;
  const d = I330.dados;
  if (!d) { c.innerHTML = cab + (I330.erro ? `<div class="aviso critico"><span class="pequeno">${esc(I330.erro)}</span></div>` : `<div class="vazio">Carregando…</div>`); return; }
  const cont = {}; d.linhas.forEach((l) => cont[l.situacao] = (cont[l.situacao] || 0) + 1);
  const pessoas = (sit) => new Set(d.linhas.filter((l) => l.situacao === sit).map((l) => l.assinante_id)).size;
  const busca = I330.busca.trim().toLowerCase();
  let linhas = d.linhas.filter((l) => !busca || String(l.nome).toLowerCase().includes(busca) || String(l.whatsapp).includes(busca) || String(l.despachante || "").toLowerCase().includes(busca) || String(l.arma || "").toLowerCase().includes(busca));
  if (I330.filtro === "pendentes") linhas = linhas.filter((l) => !["ok", "protocolado", "decisao_judicial"].includes(l.situacao));
  else if (I330.filtro !== "todos") linhas = linhas.filter((l) => l.situacao === I330.filtro);
  const ordem = { atrasado: 0, vence_90: 1, falta_nascimento: 2, falta_emissao: 3, ok: 4, decisao_judicial: 5, protocolado: 6 };
  linhas.sort((x, y) => (ordem[x.situacao] ?? 9) - (ordem[y.situacao] ?? 9) || String(x.validade || "").localeCompare(String(y.validade || "")) || String(x.nome).localeCompare(String(y.nome)));
  const card = (k, cls, n, t) => `<button class="dtx-card ${cls}${I330.filtro === k ? " on" : ""}" data-i3-f="${k}"><b>${n}</b><span class="pequeno">${t}</span></button>`;
  const cal = (d.calendario || []).slice().sort((x, y) => String(x.limite).localeCompare(String(y.limite))).map((m) => `<div><b>${esc(I330_MES[m.mes] || m.mes)}</b>até ${esc(i3Data(m.limite))}</div>`).join("");
  const ed = I330.editando;
  const linhaHtml = (l) => {
    const [rot, cls] = I330_SIT[l.situacao] || [l.situacao, ""];
    let extra = "";
    if (ed && ed.id === l.id && ed.tipo === "nasc") extra = `<div class="i3-form"><input id="i3-nasc" placeholder="DD/MM/AAAA" inputmode="numeric" value="${esc(l.nascimento ? i3Data(l.nascimento) : "")}"><button class="btn" data-i3-salvar-nasc="${l.assinante_id}">Salvar</button><button class="btn sec" data-i3-cancelar="1">Cancelar</button></div>`;
    if (ed && ed.id === l.id && ed.tipo === "prot") extra = `<div class="i3-form"><input id="i3-prot" placeholder="Nº do protocolo (Portal PF)" value="${esc(l.protocolo || "")}"><input id="i3-protd" placeholder="Data DD/MM/AAAA" value="${esc(l.protocolado_em ? i3Data(l.protocolado_em) : "")}"><button class="btn" data-i3-salvar-prot="${l.id}">Salvar</button>${l.protocolo ? `<button class="btn sec" data-i3-limpar-prot="${l.id}">Remover</button>` : ""}<button class="btn sec" data-i3-cancelar="1">Cancelar</button></div>`;
    if (ed && ed.id === l.id && ed.tipo === "jud") extra = `<div class="i3-form"><input id="i3-jud" style="max-width:none;flex:1" placeholder="Nº do processo e o que a decisão garante (vazio remove)" value="${esc(l.decisao || "")}"><button class="btn" data-i3-salvar-jud="${l.id}">Salvar</button><button class="btn sec" data-i3-cancelar="1">Cancelar</button></div>`;
    return `<tr><td><b>${esc(l.nome)}</b><div class="pequeno">${esc(i3Fone(l.whatsapp))}${l.despachante ? " · " + esc(l.despachante) : ""}</div><div class="pequeno">Nascimento: ${l.nascimento ? esc(i3Data(l.nascimento)) : "<span style='color:#e67e22'>não informado</span>"}</div></td>
      <td class="pequeno">${esc(l.arma || l.numero || "")}${l.protocolo ? `<div>Protocolo ${esc(l.protocolo)}${l.protocolado_em ? " de " + esc(i3Data(l.protocolado_em)) : ""}</div>` : ""}${l.decisao ? `<div>Decisão judicial: ${esc(l.decisao)}</div>` : ""}${extra}</td>
      <td class="pequeno">${esc(i3Data(l.emitido_em))}</td><td class="pequeno">${esc(i3Data(l.validade_impressa))}</td>
      <td><span class="dtx-c ${l.regra === "in330" ? cls : "falta"}">${l.regra === "in330" ? esc(i3Data(l.validade)) : "—"}</span></td>
      <td><span class="dtx-c ${cls}">${esc(rot)}</span></td>
      <td style="white-space:nowrap"><button class="btn sec" data-i3-ed="${l.id}|nasc">Nascimento</button> <button class="btn sec" data-i3-ed="${l.id}|prot">Protocolo</button> <button class="btn sec" data-i3-ed="${l.id}|jud">Decisão</button> <a class="btn sec" target="_blank" rel="noopener" href="${i3Wa(l)}">WhatsApp</a></td></tr>`;
  };
  c.innerHTML = cab + `
    <div class="i3-cal">${cal}</div>
    <div class="dtx-cards">
      ${card("atrasado", "v", cont.atrasado || 0, `prazo vencido · ${pessoas("atrasado")} atirador(es)`)}
      ${card("vence_90", "a", cont.vence_90 || 0, `vencem em até 90 dias · ${pessoas("vence_90")} atirador(es)`)}
      ${card("falta_nascimento", "f", cont.falta_nascimento || 0, `sem nascimento · ${pessoas("falta_nascimento")} atirador(es)`)}
      ${card("falta_emissao", "f", cont.falta_emissao || 0, `sem data de emissão · ${pessoas("falta_emissao")} atirador(es)`)}
      ${card("protocolado", "m", cont.protocolado || 0, "renovação protocolada")}
    </div>
    <div class="dtx-barra">
      <div class="adx-chips"><button data-i3-f="pendentes" class="${I330.filtro === "pendentes" ? "on" : ""}">Pendentes</button><button data-i3-f="todos" class="${I330.filtro === "todos" ? "on" : ""}">Todos</button></div>
      <input id="i3-busca" placeholder="Buscar atirador, arma ou despachante" value="${esc(I330.busca)}">
      <button class="btn sec" id="i3-csv">Exportar planilha</button>
      <button class="btn sec" id="i3-rec">Atualizar</button>
    </div>
    ${I330.msg ? `<div class="aviso info"><span class="pequeno">${esc(I330.msg)}</span></div>` : ""}
    <div class="pequeno" style="margin:4px 0 8px">${linhas.length} CRAF(s) no filtro, de ${d.linhas.length} que dependem do calendário ou estão sem dado para decidir.</div>
    ${!linhas.length ? `<div class="vazio">Nada pendente com esse filtro.</div>` : `<div class="dtx-rolar"><table class="dtx-tab"><thead><tr><th>Atirador</th><th>Arma</th><th>Emitido</th><th>No papel</th><th>Prazo real</th><th>Situação</th><th></th></tr></thead><tbody>${linhas.map(linhaHtml).join("")}</tbody></table></div>`}`;
  const q = (s) => c.querySelector(s);
  const salvo = async (r, txt) => { I330.msg = r.ok ? txt : (r.erro || "Não foi possível salvar."); if (r.ok) { I330.editando = null; await i3Carregar(); try { if (typeof DTX !== "undefined") DTX.dados = null; } catch (e) {} } else render(); };
  c.querySelectorAll("[data-i3-f]").forEach((b) => b.onclick = () => { I330.filtro = I330.filtro === b.dataset.i3F && !["pendentes", "todos"].includes(b.dataset.i3F) ? "pendentes" : b.dataset.i3F; render(); });
  c.querySelectorAll("[data-i3-ed]").forEach((b) => b.onclick = () => { const [id, tipo] = b.dataset.i3Ed.split("|"); I330.editando = { id, tipo }; render(); const e = c.querySelector("#i3-nasc,#i3-prot,#i3-jud"); if (e) e.focus(); });
  c.querySelectorAll("[data-i3-cancelar]").forEach((b) => b.onclick = () => { I330.editando = null; render(); });
  c.querySelectorAll("[data-i3-salvar-nasc]").forEach((b) => b.onclick = async () => { b.disabled = true; salvo(await api("adm_nascimento", { assinante_id: b.dataset.i3SalvarNasc, nascimento: q("#i3-nasc").value }), "Nascimento salvo. Os CRAFs desse atirador foram recalculados."); });
  c.querySelectorAll("[data-i3-salvar-prot]").forEach((b) => b.onclick = async () => { b.disabled = true; salvo(await api("adm_craf_protocolo", { id: b.dataset.i3SalvarProt, protocolo: q("#i3-prot").value, data: q("#i3-protd").value }), "Renovação marcada como protocolada."); });
  c.querySelectorAll("[data-i3-limpar-prot]").forEach((b) => b.onclick = async () => { b.disabled = true; salvo(await api("adm_craf_protocolo", { id: b.dataset.i3LimparProt, limpar: true }), "Protocolo removido."); });
  c.querySelectorAll("[data-i3-salvar-jud]").forEach((b) => b.onclick = async () => { b.disabled = true; salvo(await api("adm_craf_decisao", { id: b.dataset.i3SalvarJud, texto: q("#i3-jud").value }), "Decisão judicial salva. O CRAF volta a usar a data impressa."); });
  const bu = q("#i3-busca"); if (bu) bu.oninput = () => { I330.busca = bu.value; clearTimeout(I330._t); I330._t = setTimeout(() => { render(); const e = document.getElementById("i3-busca"); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 300); };
  const cs = q("#i3-csv"); if (cs) cs.onclick = () => i3Csv(linhas);
  const rc = q("#i3-rec"); if (rc) rc.onclick = () => { I330.dados = null; I330.msg = ""; i3Carregar(); render(); };
}

// ---- atirador: card no início pedindo nascimento e marcando renovação protocolada ----
function i3CardAtirador() {
  if (!D || !D.documentos) return "";
  const crafs = D.documentos.filter((d) => d.tipo === "CRAF");
  const semNasc = crafs.filter((d) => d.regra_validade === "in330_falta_nascimento");
  const urg = crafs.filter((d) => d.regra_validade === "in330" && !d.renov_protocolo && d.dias !== null && d.dias <= 90);
  if (!semNasc.length && !urg.length) return "";
  const vencidos = urg.filter((d) => d.dias < 0).length;
  let h = `<div class="i3-meu${vencidos || semNasc.length ? "" : " a"}"><b>Renovação de CRAF pela IN 330/2026</b><div class="pequeno">CRAFs emitidos antes de 21/07/2023 não vencem na data impressa: o prazo para protocolar a renovação vai até o fim do mês do seu aniversário.</div>`;
  if (semNasc.length) h += `<div class="pequeno" style="margin-top:8px">${semNasc.length} CRAF(s) seus dependem da sua data de nascimento para o Ática calcular o prazo certo.</div><div class="i3-form"><input id="i3-meu-nasc" placeholder="Nascimento DD/MM/AAAA" inputmode="numeric"><button class="btn" id="i3-meu-salvar">Salvar</button><span class="pequeno" id="i3-meu-msg"></span></div>`;
  if (urg.length) h += `<div class="pequeno" style="margin-top:8px">${vencidos ? `<b style="color:#e74c3c">${vencidos} com prazo vencido</b>` : ""}${vencidos && urg.length > vencidos ? " · " : ""}${urg.length > vencidos ? `${urg.length - vencidos} vencem em até 90 dias` : ""}. Se já protocolou no Portal PF, informe o número para o aviso parar.</div>` + urg.map((d) => `<div class="dtx-doc"><div class="i"><b>${esc(String(d.arma || "CRAF").replace(/,?\s*(n[ºo°]\.?\s*de\s*)?s[ée]rie.*$/i, ""))}</b><div class="pequeno">Prazo ${d.dias < 0 ? "era" : "até"} ${esc(i3Data(d.validade))}${d.validade_impressa ? " · no papel " + esc(i3Data(d.validade_impressa)) : ""}</div></div><input data-i3-meu-prot="${d.id}" placeholder="Nº do protocolo" style="max-width:150px"><button class="btn sec" data-i3-meu-prot-b="${d.id}">Salvar</button></div>`).join("");
  return h + `</div>`;
}
function i3LigarCard(c) {
  const s = c.querySelector("#i3-meu-salvar");
  if (s) s.onclick = async () => { s.disabled = true; const r = await api("definir_nascimento", { nascimento: c.querySelector("#i3-meu-nasc").value }); if (r.ok) carregar(); else { s.disabled = false; c.querySelector("#i3-meu-msg").textContent = r.erro || "Não foi possível salvar."; } };
  c.querySelectorAll("[data-i3-meu-prot-b]").forEach((b) => b.onclick = async () => { const id = b.dataset.i3MeuProtB; const v = c.querySelector(`[data-i3-meu-prot="${id}"]`).value; b.disabled = true; const r = await api("craf_protocolo", { id, protocolo: v }); if (r.ok) carregar(); else { b.disabled = false; b.textContent = r.erro || "Erro"; } });
}

// ---- menu e tela ----
ICON.in330 = '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9h16M9 3v4M15 3v4"/><path d="M9 14l2 2 4-4"/>';
const _i3MontarMenu = montarMenu;
montarMenu = function () {
  _i3MontarMenu();
  if (!(D && D.assinante && D.assinante.crm)) return;
  const menu = $("#menu"); if (!menu) return;
  menu.querySelectorAll('[data-t="in330"]').forEach((b) => b.remove());
  const ref = menu.querySelector('[data-t="pagamentos"]') || menu.querySelector('[data-t="conta"]');
  const b = document.createElement("button"); b.dataset.t = "in330"; if (tela === "in330") b.className = "ativo";
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${ICON.in330}</svg><span class="nl">Renovação de CRAF</span><span class="nc">CRAF</span>`;
  b.onclick = () => irPara("in330", ""); menu.insertBefore(b, ref || null);
};
const _i3RenderTela = renderTela;
renderTela = function (c, a, primeiro, docs) {
  if (tela === "in330") {
    if (!(D && D.assinante && D.assinante.crm)) { tela = "painel"; return _i3RenderTela(c, a, primeiro, docs); }
    try { usoTela(); } catch (e) {} try { waxParar(); wpxParar(); } catch (e) {}
    return i3Render(c);
  }
  const r = _i3RenderTela(c, a, primeiro, docs);
  try {
    if (tela === "painel" && !D._offline) { const h = i3CardAtirador(); if (h) { const div = document.createElement("div"); div.id = "i3-card"; div.innerHTML = h; c.insertBefore(div, c.firstChild); i3LigarCard(c); } }
  } catch (e) {}
  return r;
};
try { if (D && D.assinante) montarMenu(); } catch (e) {}


// ================= Fim do teste dos primeiros usuários (até 25/12/2026) e pagamento por Pix no CNPJ — 17/12/2026 =================
// Quem testou (desconto_teste = 50) paga R$ 125 a anuidade; os demais, R$ 250. Comprovante enviado pelo app libera na hora.
const PIX_ATICA = { chave: "70.304.070/0001-19", tipo: "CNPJ", nome: "ATICA CAC MIRASSOL LTDA" };
const ATICA_PRECO = 250;
const fimValor = (ac) => (ac && ac.desconto ? Math.round(ATICA_PRECO * (100 - ac.desconto)) / 100 : ATICA_PRECO);
const fimReais = (v) => "R$ " + Number(v).toFixed(2).replace(".", ",");
(function () {
  const css = `
.pix-box{border:1px dashed var(--ouro);border-radius:8px;padding:12px 14px;margin:12px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.pix-box .k{font:700 18px 'Chakra Petch';letter-spacing:.03em}
.pix-box .i{flex:1;min-width:200px}
.fim-faixa{border:1px solid var(--ouro);background:rgba(201,162,74,.08);padding:12px 14px;border-radius:8px;margin-bottom:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.fim-faixa .t{flex:1;min-width:220px}
`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
})();
function pixHtml(valor) {
  return `<div class="pix-box"><div class="i"><div class="pequeno">Pix (chave ${PIX_ATICA.tipo})</div><div class="k">${PIX_ATICA.chave}</div><div class="pequeno">${PIX_ATICA.nome} · valor <b>${fimReais(valor)}</b></div></div><button class="btn sec" id="pix-copiar">Copiar chave</button></div>`;
}
function pixLigar(c) {
  const b = c.querySelector("#pix-copiar"); if (!b) return;
  b.onclick = async () => { try { await navigator.clipboard.writeText(PIX_ATICA.chave.replace(/\D/g, "")); b.textContent = "Copiada!"; } catch (e) { b.textContent = "Copie: " + PIX_ATICA.chave.replace(/\D/g, ""); } };
}
function blqRender2(c, ac, antecipado) {
  const venceu = !!ac.acesso_ate;
  const valor = venceu ? ATICA_PRECO : fimValor(ac);
  if (!BLQ.valor) BLQ.valor = valor.toFixed(2).replace(".", ",");
  const titulo = antecipado ? "Garanta sua anuidade do Ática" : venceu ? "Seu plano do Ática venceu" : "Seu teste grátis terminou";
  const rot = antecipado ? (ac.desconto ? "Condição de quem testou" : "Assinatura") : venceu ? "Plano vencido" : "Teste grátis encerrado";
  const oferta = !venceu && ac.desconto
    ? `<div class="plano"><b>Acompanhamento · ${fimReais(valor)} no ano</b> <span class="pequeno">(${ac.desconto}% de desconto para quem testou · valor normal ${fimReais(ATICA_PRECO)})</span><div class="pequeno">Documentos, avisos, habitualidade, munição, balística, IPSC, desafios, caça e WhatsApp com IA.</div></div>`
    : `<div class="plano"><b>Acompanhamento · ${fimReais(ATICA_PRECO)}/ano</b><div class="pequeno">Documentos, avisos, habitualidade, munição, balística, IPSC, desafios, caça e WhatsApp com IA.</div></div>`;
  c.innerHTML = `<div class="blq card">
    <div class="rotulo">${rot}</div>
    <h2>${titulo}</h2>
    <p class="pequeno">${antecipado ? "Faça o Pix e envie o comprovante aqui. O acesso continua liberado e a equipe confirma o pagamento em seguida." : "Seus documentos continuam guardados e seguros. Para voltar a usar, faça o Pix e envie o comprovante aqui. A liberação é imediata e a equipe confere o pagamento em seguida."}</p>
    <div class="planos">${oferta}</div>
    ${pixHtml(valor)}
    ${BLQ.ok ? `<div class="aviso info"><span class="pequeno">${esc(BLQ.ok)}</span></div>` : `<div class="adx-form">
      <div class="adx-2"><label>Valor pago (R$)<input id="bq-valor" inputmode="decimal" value="${esc(BLQ.valor)}"></label>
      <label>Forma<select id="bq-forma">${["Pix", "Transferência", "Depósito"].map((f) => `<option${BLQ.forma === f ? " selected" : ""}>${f}</option>`).join("")}</select></label></div>
      <label>Comprovante (foto ou PDF)<input id="bq-arq" type="file" accept="application/pdf,image/*"></label>
      ${BLQ.arq ? `<div class="pequeno">Anexado: ${esc(BLQ.arq.nome)}</div>` : ""}
      ${BLQ.erro ? `<div class="aviso critico"><span class="pequeno">${esc(BLQ.erro)}</span></div>` : ""}
      <button class="btn" id="bq-ok"${BLQ.enviando ? " disabled" : ""}>${BLQ.enviando ? "Enviando…" : "Enviar comprovante"}</button>
      ${antecipado ? `<button class="btn sec" id="bq-voltar">Voltar</button>` : ""}
    </div>`}
    <p class="pequeno" style="margin-top:12px">Dúvidas? <a href="https://wa.me/${PGX_WA}?text=${encodeURIComponent("Olá! Tenho uma dúvida sobre a assinatura do Ática.")}" target="_blank" rel="noopener">WhatsApp do Ática (17) 99136-4877</a></p>
  </div>`;
  pixLigar(c);
  const q = (s) => c.querySelector(s);
  const vt = q("#bq-voltar"); if (vt) vt.onclick = () => { BLQ.antecipar = false; BLQ.erro = ""; render(); };
  if (!q("#bq-ok")) return;
  const ler = () => { BLQ.forma = q("#bq-forma").value; BLQ.valor = q("#bq-valor").value; };
  q("#bq-arq").onchange = async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; ler(); if (f.size > 10 * 1048576) { BLQ.erro = "Arquivo acima de 10 MB."; return render(); } try { BLQ.arq = { nome: f.name, dados: await pgxLer(f), mime: f.type || "image/jpeg" }; BLQ.erro = ""; } catch (x) { BLQ.erro = "Não consegui ler o arquivo."; } render(); };
  q("#bq-ok").onclick = async () => {
    ler(); if (!BLQ.arq) { BLQ.erro = "Anexe o comprovante."; return render(); }
    BLQ.enviando = true; BLQ.erro = ""; render(); let r = null;
    try { r = await api("pag_enviar_comprovante", { plano: "acompanhamento", valor: BLQ.valor, forma: BLQ.forma, arquivo: BLQ.arq.dados, mime: BLQ.arq.mime }); } catch (e) {}
    BLQ.enviando = false;
    if (r && r.ok) { BLQ.ok = "Comprovante recebido! Obrigado. A equipe confere o pagamento e confirma em seguida."; render(); setTimeout(() => location.reload(), 2500); }
    else { BLQ.erro = (r && r.erro) || "Não foi possível enviar. Tente de novo."; render(); }
  };
}
blqRender = function (c, ac) { return blqRender2(c, ac, false); };

const _fimRenderTela = renderTela;
renderTela = function (c, a, primeiro, docs) {
  const ac = D && D.assinante && D.assinante.acesso;
  const emTeste = ac && ac.controle && !ac.bloqueado && !D.assinante.admin && /teste/.test(String(ac.situacao || ""));
  if (emTeste && BLQ.antecipar && tela !== "conta") { try { waxParar(); wpxParar(); } catch (e) {} return blqRender2(c, ac, true); }
  const r = _fimRenderTela(c, a, primeiro, docs);
  try {
    if (emTeste && (tela === "painel" || tela === "") && !D._offline) {
      c.querySelectorAll(".pgx-faixa").forEach((x) => x.remove());
      const ate = ac.teste_ate ? new Date(ac.teste_ate).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "";
      const txt = ac.desconto
        ? `Seu teste vai até <b>${esc(ate)}</b>. Obrigado por testar o Ática! Quem testou continua por <b>${fimReais(fimValor(ac))} no ano</b> (${ac.desconto}% de desconto).`
        : `Seu teste grátis vai até <b>${esc(ate)}</b>. Para continuar: <b>${fimReais(ATICA_PRECO)} no ano</b>.`;
      c.insertAdjacentHTML("afterbegin", `<div class="fim-faixa" id="fim-faixa"><div class="t pequeno">${txt} Pix CNPJ ${PIX_ATICA.chave}.</div><button class="btn" id="fim-pagar">Já paguei · enviar comprovante</button></div>`);
      const b = c.querySelector("#fim-pagar"); if (b) b.onclick = () => { BLQ.antecipar = true; BLQ.ok = ""; BLQ.valor = ""; render(); window.scrollTo(0, 0); };
    }
  } catch (e) {}
  return r;
};
try { if (D && D.assinante && D.assinante.acesso && D.assinante.acesso.controle) render(); } catch (e) {}

// ---------- Metas do Ática (28/12/2026): módulo próprio, só Robles e Everton. Fica aqui porque este arquivo se renova a cada 10 min ----------
window.addEventListener("load", () => { const s = document.createElement("script"); s.src = "/painel/metas.js?t=" + Math.floor(Date.now() / 6e5); document.head.appendChild(s); });
