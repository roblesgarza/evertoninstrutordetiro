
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
