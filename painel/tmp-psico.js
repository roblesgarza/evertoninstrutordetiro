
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
