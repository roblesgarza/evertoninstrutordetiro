
// ================= CRM no padrão do Funil de vendas do Portal Maximus (quadro estilo Trello) — 14/12/2026 =================
(function () {
  const css = `
.akb{display:flex;gap:12px;overflow-x:auto;padding-bottom:10px;align-items:flex-start}
.akcol{flex:0 0 280px;background:rgba(255,255,255,.03);border:1px solid var(--line);border-top:3px solid var(--ouro);border-radius:8px;padding:10px;min-height:120px}
.akcol.alerta{border-top-color:#E5A13B}.akcol.ok{border-top-color:#3FA66B}.akcol.ruim{border-top-color:#E5484D}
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
  <div class="akb">${Object.entries(cols).map(([k, t], i) => { const lista = filtrados.filter((x) => x.etapa === k).sort(ordenar); const cor = f.visao === "funil" ? ["", "", "alerta", "ok"][i] || "" : ["ok", "ruim", ""][i];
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
