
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
