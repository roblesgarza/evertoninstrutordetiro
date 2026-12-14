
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
