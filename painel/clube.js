// ---------- clube de tiro: estoque, vendas pelo celular (caixa), consulta por CR/filiado, atiradores, acervo e relatórios (23/11 e 30/11/2026) ----------
const CLUBE_API = "https://qlgumtqedhlkkgpoydvs.supabase.co/functions/v1/clube-api";
const CLB_PAG = ["Pix", "Dinheiro", "Cartão de débito", "Cartão de crédito", "Conta do filiado"];
const CLB_CAT = { municao: "Munição", acessorio: "Acessório", alvo: "Alvo", servico: "Serviço / taxa", outro: "Outro" };
let CLB = { lista: null, podeCriar: false, clubeId: guardar.get("cac_clube") || "", dados: null, carregando: false, erro: "", aba: "saida", msg: "", falha: "",
  caixa: guardar.get("cac_caixa") || "Caixa 1",
  saida: { passo: "ler", codigo: "", produto: null, lotes: [], lote: "", caixas: 1, preco: "", pagamento: "Pix", atiradorId: "", atiradorNome: "", atInfo: null, busca: "", ultimo: null, enviando: false, novoProd: null },
  consulta: { termo: "", res: null, buscando: false },
  aluguel: { passo: "lista", armaId: "", atiradorId: "", atiradorNome: "", busca: "", vist: {}, foto: null, valor: "", pagamento: "Pix", devolver: null, enviando: false, hist: null },
  manut: null, hist: null,
  rel: { de: "", ate: "", dados: null, gerando: false }, vendas: { de: "", ate: "", dados: null, gerando: false }, form: null };
async function clbApi(acao, extra = {}) {
  const token = guardar.get("cac_token");
  let r;
  try { r = await fetch(CLUBE_API, { method: "POST", headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) }, body: JSON.stringify({ acao, ...extra }) }); }
  catch { return { ok: false, erro: "Sem conexão com a internet." }; }
  return r.json().catch(() => ({ ok: false, erro: "Falha de conexão." }));
}
async function clbListar() {
  const r = await clbApi("clubes");
  if (r && r.ok) { CLB.lista = r.clubes || []; CLB.podeCriar = !!r.pode_criar; if (!CLB.lista.some((c) => c.id === CLB.clubeId)) CLB.clubeId = CLB.lista.length ? CLB.lista[0].id : ""; }
  else CLB.lista = CLB.lista || [];
  if (typeof montarMenu === "function" && document.querySelector("#menu")) montarMenu();
  if (tela === "conta" || tela === "clube") render();
}
async function clbCarregar() {
  if (!CLB.clubeId) return;
  CLB.carregando = true; const r = await clbApi("clube_painel", { clube_id: CLB.clubeId }); CLB.carregando = false;
  if (r && r.ok) { CLB.dados = r; CLB.erro = ""; } else CLB.erro = (r && r.erro) || "Não foi possível carregar agora.";
  if (tela === "clube") render();
}
document.addEventListener("click", (e) => { if (e.target && e.target.closest && e.target.closest("#bt-clube")) irPara("clube", ""); });
const clbProd = (id) => ((CLB.dados && CLB.dados.produtos) || []).find((p) => p.id === id);
const clbHora = (iso) => { const d = new Date(iso); return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };
const clbDia = (iso) => { const d = new Date(iso); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const clbHoje = () => clbDia(new Date().toISOString());
const clbReal = (v) => v === null || v === undefined || v === "" || isNaN(Number(v)) ? "—" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const clbNum = (v) => { const n = Number(String(v ?? "").replace(/\./g, "").replace(",", ".")); return isFinite(n) ? n : NaN; };
const clbMun = (p) => !p || !p.categoria || p.categoria === "municao";
const clbDias = (d) => d ? Math.round((new Date(d + "T12:00:00") - new Date()) / 864e5) : null;

// arquivo (foto comprimida ou PDF) -> data URL para enviar ao servidor
async function clbArquivoDataUrl(f) {
  if (!f) return null;
  if (f.type === "application/pdf") { if (f.size > 8 * 1024 * 1024) throw new Error("PDF maior que 8 MB."); return await new Promise((ok, err) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = err; r.readAsDataURL(f); }); }
  if (!/^image\//.test(f.type)) throw new Error("Envie uma foto ou um PDF.");
  const img = await new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = URL.createObjectURL(f); });
  const max = 1600, k = Math.min(1, max / Math.max(img.width, img.height));
  const cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
  cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(img.src);
  return cv.toDataURL("image/jpeg", 0.8);
}
function clbManutStatus(a) {
  const u = CLB.dados && CLB.dados.ultima_manutencao && CLB.dados.ultima_manutencao[a.id];
  if (!u) return { cls: "at", txt: "sem manutenção registrada", ult: null, vence: null };
  const vence = new Date(new Date(u.data + "T12:00:00").getTime() + (a.manutencao_dias || 180) * 864e5);
  const d = Math.round((vence - new Date()) / 864e5);
  return { cls: d < 0 ? "cr" : d <= 15 ? "at" : "ok", txt: d < 0 ? "manutenção vencida há " + -d + " dias" : "manutenção em dia (próxima " + vence.toLocaleDateString("pt-BR") + ")", ult: u, vence };
}
function clbEstoqueBaixo() {
  const D2 = CLB.dados; if (!D2) return [];
  const tot = {}; for (const s of D2.saldos || []) tot[s.produto_id] = (tot[s.produto_id] || 0) + s.caixas;
  return (D2.produtos || []).filter((p) => p.ativo !== false && p.estoque_minimo !== null && p.estoque_minimo !== undefined && (tot[p.id] || 0) <= p.estoque_minimo).map((p) => ({ p, qtd: tot[p.id] || 0 }));
}
const clbVistItens = [["funcionamento", "Funcionamento ok"], ["sem_avarias", "Sem avarias aparentes"], ["limpa", "Limpa"], ["acessorios", "Acessórios completos (carregadores, case)"]];
function clbVistHtml(prefixo, v) {
  return `<div style="display:grid;gap:6px">${clbVistItens.map(([k, t]) => `<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="${prefixo}-${k}"${v[k] ? " checked" : ""} style="width:auto;min-height:auto"> ${t}</label>`).join("")}
    <label>Carregadores<input id="${prefixo}-carregadores" inputmode="numeric" value="${esc(v.carregadores ?? "")}" style="max-width:110px"></label>
    <label>Observações da vistoria<input id="${prefixo}-obs" maxlength="400" value="${esc(v.obs || "")}" placeholder="Ex.: risco na corrediça"></label>
    <label>Foto da vistoria (opcional)<input type="file" id="${prefixo}-foto" accept="image/*" capture="environment"></label></div>`;
}
function clbVistLer(c, prefixo) { const q = (s) => c.querySelector(s); const o = {}; for (const [k] of clbVistItens) o[k] = !!(q("#" + prefixo + "-" + k) && q("#" + prefixo + "-" + k).checked); o.carregadores = q("#" + prefixo + "-carregadores") ? q("#" + prefixo + "-carregadores").value : ""; o.obs = q("#" + prefixo + "-obs") ? q("#" + prefixo + "-obs").value : ""; return o; }
const clbVistResumo = (v) => !v ? "" : clbVistItens.filter(([k]) => v[k] === false).map(([, t]) => "sem: " + t.toLowerCase()).concat(v.carregadores !== null && v.carregadores !== undefined ? [v.carregadores + " carregador(es)"] : []).concat(v.obs ? [v.obs] : []).join(" · ") || "tudo ok";

// GS1 (código com lote): ]C1/]d2 + (01)GTIN (17)validade (10)lote, com ou sem parênteses
function clbGs1(raw) {
  let s = String(raw || "").replace(/^\](C1|d2|Q3|e0)/, "");
  if (/^\(\d{2,4}\)/.test(s)) { const o = {}; s.replace(/\((\d{2,4})\)([^(]*)/g, (_, ai, v) => { o[ai] = v.trim(); }); return o["01"] || o["10"] ? { gtin: o["01"] || "", lote: (o["10"] || "").toUpperCase(), validade: o["17"] || "" } : null; }
  if (!/^01\d{14}/.test(s)) return null;
  const o = {}; let i = 0; const fixo = { "01": 14, "02": 14, "11": 6, "13": 6, "15": 6, "17": 6, "20": 2 };
  while (i < s.length) {
    if (s[i] === "\u001d") { i++; continue; }
    const ai = s.slice(i, i + 2); i += 2;
    if (fixo[ai]) { o[ai] = s.slice(i, i + fixo[ai]); i += fixo[ai]; continue; }
    let j = s.indexOf("\u001d", i); if (j < 0) j = s.length; o[ai] = s.slice(i, j); i = j;
    if (!["10", "21", "30", "37", "240", "91"].includes(ai)) break;
  }
  return { gtin: o["01"] || "", lote: (o["10"] || "").toUpperCase(), validade: o["17"] || "" };
}

// leitor de código de barras pela câmera (BarcodeDetector) ou por leitor físico/teclado
let CLB_CAM = null;
async function clbCamera(alvo, aoLer) {
  clbCameraParar();
  if (!("BarcodeDetector" in window)) { CLB.falha = "Este navegador não lê código pela câmera. Use um leitor de código (ele digita no campo) ou digite os números."; render(); return; }
  try {
    const det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e", "itf", "qr_code", "data_matrix"] });
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    const v = document.createElement("video"); v.setAttribute("playsinline", ""); v.muted = true; v.srcObject = st;
    v.style.cssText = "width:100%;max-height:300px;object-fit:cover;border-radius:12px;background:#000";
    alvo.innerHTML = ""; alvo.appendChild(v); await v.play();
    CLB_CAM = { st, ativo: true };
    const passo = async () => {
      if (!CLB_CAM || !CLB_CAM.ativo) return;
      try { const r = await det.detect(v); if (r && r.length && r[0].rawValue) { const val = r[0].rawValue; clbCameraParar(); if (navigator.vibrate) navigator.vibrate(80); aoLer(val); return; } } catch (e) {}
      setTimeout(passo, 250);
    };
    passo();
  } catch (e) { CLB.falha = "Não consegui abrir a câmera. Libere a câmera para o site ou digite o código."; clbCameraParar(); render(); }
}
function clbCameraParar() { if (CLB_CAM) { CLB_CAM.ativo = false; try { CLB_CAM.st.getTracks().forEach((t) => t.stop()); } catch (e) {} } CLB_CAM = null; }

async function clbLerCodigo(cod) {
  const S = CLB.saida; cod = String(cod || "").trim(); if (!cod) return;
  const gs = clbGs1(cod); let loteLido = "";
  if (gs && gs.gtin) { cod = gs.gtin.replace(/^0(?=\d{13}$)/, ""); loteLido = gs.lote; }
  S.codigo = cod; CLB.falha = ""; CLB.msg = "";
  const r = await clbApi("clube_codigo", { clube_id: CLB.clubeId, codigo_barras: cod });
  if (!r.ok) { CLB.falha = r.erro || "Não consegui consultar."; render(); return; }
  if (!r.produto) { S.novoProd = { codigo: r.codigo || cod, descricao: "", calibre: "", un: 50, categoria: "municao", preco: "", lote: loteLido }; S.passo = "novo"; render(); return; }
  S.produto = r.produto; S.lotes = r.lotes || [];
  S.lote = loteLido || (S.lotes.length === 1 ? S.lotes[0].lote : "");
  S.caixas = 1; S.preco = r.produto.preco !== null && r.produto.preco !== undefined ? String(r.produto.preco).replace(".", ",") : "";
  S.passo = CLB.aba === "entrada" ? "entrada" : "dados"; render();
}

// consulta do atirador (CR, código de filiado ou nome)
async function clbConsultar(termo, paraVenda) {
  termo = String(termo || "").trim(); if (termo.length < 2) return;
  const C = CLB.consulta; C.termo = termo; C.buscando = true; CLB.falha = ""; render();
  const r = await clbApi("clube_atirador_consulta", { clube_id: CLB.clubeId, termo });
  C.buscando = false;
  if (!r.ok) { CLB.falha = r.erro || "Não consegui consultar."; render(); return; }
  if (paraVenda && r.atirador) { const S = CLB.saida; S.atiradorId = r.atirador.id; S.atiradorNome = r.atirador.nome; S.atInfo = r; S.busca = ""; render(); return; }
  if (paraVenda && !r.atirador) { CLB.falha = r.lista && r.lista.length ? "Achei mais de um. Escolha pelo nome." : "Nenhum atirador do clube com esse CR ou código."; CLB.saida.busca = r.lista && r.lista.length ? termo : CLB.saida.busca; render(); return; }
  C.res = r; render();
}
async function clbInfoAt(a) {
  const r = await clbApi("clube_atirador_consulta", { clube_id: CLB.clubeId, termo: a.codigo_filiado || a.cr_numero || a.nome });
  const S = CLB.saida;
  if (r && r.ok && r.atirador && r.atirador.id === a.id && S.atiradorId === a.id) { S.atInfo = r; render(); }
}
function clbAtCard(r, compacto) {
  const a = r.atirador, A = r.atica, sit = [];
  const crVal = (A && A.cr && A.cr.validade) || a.cr_validade, crNum = a.cr_numero || (A && A.cr && A.cr.numero) || "";
  const d = clbDias(crVal);
  if (crVal) sit.push(`<span class="etiqueta ${cor(d)}">CR ${d < 0 ? "vencido" : "até " + br(crVal)}</span>`);
  else sit.push('<span class="etiqueta at">CR não informado</span>');
  const crafs = (A && A.crafs) || [];
  const linhasCraf = crafs.map((c) => { const dc = clbDias(c.validade); return `<div class="linha caca-doc"><div class="caca-topo"><div><div class="t">${esc(c.arma || "Arma")}</div><div class="pequeno">${c.acervo ? "acervo " + esc(c.acervo) : "acervo a definir"}</div></div>${c.validade ? `<span class="etiqueta ${cor(dc)}" style="white-space:nowrap">${dc < 0 ? "vencido" : "até " + br(c.validade)}</span>` : ""}</div></div>`; }).join("");
  const compras = (r.compras || []).slice(0, compacto ? 3 : 20).map((u) => { const p = clbProd(u.produto_id) || { descricao: "?" }; return `<tr><td>${clbHora(u.criado_em)}</td><td>${esc(p.descricao)}</td><td style="text-align:right">${u.caixas}</td><td style="text-align:right">${clbReal(u.valor_total)}</td></tr>`; }).join("");
  return `<div class="card"><div class="caca-topo"><div><div class="rotulo" style="color:var(--verde)">${a.codigo_filiado ? "Filiado " + esc(a.codigo_filiado) : "Atirador do clube"}</div><h3 style="margin:4px 0">${esc(a.nome)}</h3>
      <div class="pequeno">${crNum ? "CR " + esc(crNum) : "CR sem número"}${A && A.nivel ? " · nível " + A.nivel : ""}${a.assinante_id ? " · assinante do Ática" : ""}${a.ativo === false ? " · inativo" : ""}</div></div><div style="display:flex;gap:6px;flex-wrap:wrap">${sit.join("")}</div></div>
    ${A ? `<div class="pequeno" style="margin-top:8px">Habitualidades nos últimos 12 meses: <b>${A.habitualidades_12m}</b>${(A.laudos || []).length ? " · " + A.laudos.map((l) => (l.tipo === "EXAME_PSICOLOGICO" ? "psicológico" : "capacidade técnica") + (l.validade ? " até " + br(l.validade) : "")).join(" · ") : ""}</div>
      ${crafs.length ? `<div class="rotulo" style="margin-top:10px">Armas (CRAF)</div><div class="lista" style="margin-top:6px">${linhasCraf}</div>` : '<div class="pequeno" style="margin-top:8px">Nenhum CRAF no Ática.</div>'}`
      : '<div class="pequeno" style="margin-top:8px">Não é assinante do Ática: só os dados que o clube cadastrou.</div>'}
    ${compras ? `<div class="rotulo" style="margin-top:10px">Últimas compras</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;min-width:420px"><tbody>${compras}</tbody></table></div>` : ""}
  </div>`;
}

function clbSaidaHtml() {
  const S = CLB.saida, D2 = CLB.dados, venda = CLB.aba === "saida";
  if (S.passo === "ok" && S.ultimo) {
    const u = S.ultimo;
    return `<div class="card" style="text-align:center"><div style="font-size:42px;color:var(--verde)">✓</div><h3 style="margin:4px 0">${u.tipo === "entrada" ? "Entrada registrada" : "Venda registrada"}</h3>
      <p class="pequeno">${esc(u.prod)}${u.lote ? " · lote " + esc(u.lote) : ""} · ${u.caixas} un.${u.atirador ? " · " + esc(u.atirador) : ""}${u.valor !== null && u.valor !== undefined ? " · " + clbReal(u.valor) + " (" + esc(u.pag || "") + ")" : ""} · ${esc(CLB.caixa)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px"><button class="btn" id="cl-proxima">Próxima leitura</button><button class="btn sec" id="cl-desfazer">Desfazer</button></div>
      <p class="pequeno" style="margin-top:8px">Dá para desfazer nos primeiros 5 minutos.</p></div>`;
  }
  if (S.passo === "novo") {
    const n = S.novoProd, mun = n.categoria === "municao";
    return `<div class="card"><div class="rotulo">Código novo: ${esc(n.codigo)}</div><p class="pequeno">Esse código ainda não está no clube.</p>
      ${(() => { const semCod = (CLB.dados.produtos || []).filter((x) => x.ativo !== false && String(x.codigo_barras || "").startsWith("INT")); return semCod.length ? `<div class="card" style="margin-top:10px"><div class="rotulo">É um destes produtos já cadastrados?</div><p class="pequeno">Ligue este código ao produto uma vez e as próximas leituras já reconhecem.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><select id="cl-vinc-prod" style="flex:1;min-width:200px">${semCod.map((x) => `<option value="${x.id}">${esc(x.descricao)}</option>`).join("")}</select><button class="btn" id="cl-vinc-ok">Ligar código</button></div></div><div class="pequeno" style="margin-top:10px">Ou cadastre como produto novo:</div>` : ""; })()}
      <div style="display:grid;gap:10px;margin-top:10px">
        <label>Tipo<select id="cl-np-cat">${Object.entries(CLB_CAT).map(([k, t]) => `<option value="${k}"${k === n.categoria ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Descrição<input id="cl-np-desc" maxlength="120" placeholder="${mun ? "Ex.: 9mm Luger 124gr ETPP" : "Ex.: Protetor auricular"}" value="${esc(n.descricao)}"></label>
        ${mun ? `<label>Calibre<input id="cl-np-cal" maxlength="40" placeholder="Ex.: 9mm" value="${esc(n.calibre)}"></label>` : ""}
        <label>${mun ? "Cartuchos por caixa" : "Unidades por embalagem"}<input id="cl-np-un" inputmode="numeric" value="${esc(n.un)}"></label>
        <label>Preço de venda (R$ por ${mun ? "caixa" : "unidade"})<input id="cl-np-preco" inputmode="decimal" placeholder="Ex.: 189,90" value="${esc(n.preco)}"></label>
        ${CLB.falha ? `<div class="aviso critico"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="cl-np-ok">Cadastrar e continuar</button><button class="btn sec" id="cl-cancela">Cancelar</button></div></div></div>`;
  }
  if (S.passo === "dados" || S.passo === "entrada") {
    const p = S.produto, ent = S.passo === "entrada", mun = clbMun(p);
    const ats = (D2.atiradores || []).filter((a) => a.ativo !== false);
    const q = S.busca.trim().toLowerCase();
    const sug = q.length >= 2 ? ats.filter((a) => a.nome.toLowerCase().includes(q) || (a.codigo_filiado || "").toLowerCase() === q || (a.cr_numero || "") === q).slice(0, 6) : [];
    const pu = clbNum(S.preco), total = isFinite(pu) ? pu * (S.caixas || 0) : null;
    return `<div class="card"><div class="rotulo" style="color:var(--verde)">${esc(CLB_CAT[p.categoria || "municao"] || "Produto")} identificado</div><h3 style="margin:4px 0">${esc(p.descricao)}</h3><div class="pequeno">Código ${esc(p.codigo_barras)}${mun ? " · caixa com " + p.unidades_caixa : ""}${p.preco !== null && p.preco !== undefined ? " · " + clbReal(p.preco) : ""}</div></div>
      <div class="card" style="margin-top:12px;display:grid;gap:12px">
        <label>Lote${mun ? "" : " (opcional)"}${S.lotes.length ? ` <span class="pequeno">(em estoque: ${S.lotes.map((l) => esc(l.lote) + " = " + l.caixas).join(", ")})</span>` : ""}
          <div style="display:flex;gap:8px"><input id="cl-lote" maxlength="60" autocapitalize="characters" value="${esc(S.lote)}" style="flex:1"><button class="btn sec" id="cl-lote-cam" type="button" aria-label="Ler lote pela câmera">Câmera</button></div></label>
        <div id="cl-cam-lote"></div>
        <div><div class="pequeno">Quantidade (${mun ? "caixas" : "unidades"})</div><div style="display:flex;align-items:center;gap:12px;margin-top:6px"><button class="btn sec" id="cl-menos" aria-label="Diminuir" style="min-width:56px;font-size:22px">−</button><input id="cl-cx" inputmode="numeric" value="${S.caixas}" style="text-align:center;font-size:24px;font-weight:700;max-width:110px"><button class="btn sec" id="cl-mais" aria-label="Aumentar" style="min-width:56px;font-size:22px">+</button></div>
          ${mun ? `<div class="pequeno" style="margin-top:4px">${(S.caixas || 0) * p.unidades_caixa} cartuchos</div>` : ""}</div>
        ${ent ? "" : `<div style="display:flex;gap:10px;flex-wrap:wrap"><label style="flex:1;min-width:140px">Preço unitário (R$)<input id="cl-preco" inputmode="decimal" value="${esc(S.preco)}" placeholder="0,00"></label>
          <label style="flex:1;min-width:160px">Pagamento<select id="cl-pag">${CLB_PAG.map((f) => `<option${f === S.pagamento ? " selected" : ""}>${f}</option>`).join("")}</select></label><label style="flex:1 1 100%">Comprovante do pagamento (opcional)<input type="file" id="cl-comp" accept="image/*,application/pdf"></label>${S.comprovante ? `<div class="pequeno" style="flex:1 1 100%">Comprovante anexado ✓ · <a href="#" id="cl-comp-x">remover</a></div>` : ""}</div>
          <div style="font-size:20px;font-weight:700">Total: ${total === null ? "—" : clbReal(total)}</div>
        <label>Atirador (nome, CR ou código de filiado)<div style="display:flex;gap:8px"><input id="cl-at" maxlength="120" placeholder="Digite ou leia a carteirinha" value="${esc(S.atiradorId ? S.atiradorNome : S.busca)}" autocomplete="off" style="flex:1"><button class="btn sec" id="cl-at-cam" type="button">Carteirinha</button></div></label>
        <div id="cl-cam-at"></div>
        ${S.atiradorId ? `<div class="pequeno">Selecionado: <b>${esc(S.atiradorNome)}</b> · <a href="#" id="cl-at-limpa">trocar</a></div>${S.atInfo && S.atInfo.atirador ? clbAtCard(S.atInfo, true) : ""}` : sug.length ? `<div class="lista">${sug.map((a) => `<button class="linha caca-doc" data-at="${a.id}" style="text-align:left;width:100%"><div class="t">${esc(a.nome)}</div><div class="pequeno">${a.codigo_filiado ? "filiado " + esc(a.codigo_filiado) + " · " : ""}${a.cr_numero ? "CR " + esc(a.cr_numero) + " · " : ""}${a.assinante_id ? "assinante do Ática" : "cadastrado no clube"}</div></button>`).join("")}</div>` : q.length >= 3 ? '<div class="pequeno">Não achou? Ao registrar, o nome digitado vira um atirador novo do clube.</div>' : ""}`}
        ${CLB.falha ? `<div class="aviso critico"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="cl-registrar"${S.enviando ? " disabled" : ""}>${S.enviando ? "Registrando…" : ent ? "Registrar entrada" : "Registrar venda"}</button><button class="btn sec" id="cl-cancela">Cancelar</button></div>
      </div>`;
  }
  return `<div class="card"><div class="caca-topo"><div class="rotulo">${venda ? "Venda" : "Entrada de estoque"}</div>${venda ? `<label class="pequeno" style="display:flex;align-items:center;gap:6px">Caixa<input id="cl-caixa" maxlength="30" value="${esc(CLB.caixa)}" style="max-width:130px;min-height:34px"></label>` : ""}</div>
    <p class="pequeno" style="margin:6px 0 10px">Leia o código de barras da embalagem pela câmera ou com o leitor, ou digite os números. Se o código trouxer o lote, ele já vem preenchido.</p>
    <div id="cl-cam"></div>
    <div style="display:flex;gap:8px;margin-top:10px"><input id="cl-codigo" placeholder="Código de barras" style="flex:1" autocomplete="off"><button class="btn sec" id="cl-buscar">OK</button></div>
    <button class="btn" id="cl-abrir-cam" style="margin-top:10px;width:100%">Abrir câmera</button>
    ${(() => { const ps = ((CLB.dados && CLB.dados.produtos) || []).filter((x) => x.ativo !== false && x.categoria !== "municao"); return ps.length ? `<div class="pequeno" style="margin-top:12px">Munição: leia sempre a caixa (o lote vai para o relatório). Outros produtos — escolha:</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${ps.map((x) => `<button class="btn sec" data-escolher="${esc(x.codigo_barras)}" style="min-height:34px;padding:4px 10px">${esc(x.descricao.replace(/^Munição /, ""))}</button>`).join("")}</div>` : ""; })()}
    ${CLB.falha ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}</div>`;
}

function clbConsultaHtml() {
  const C = CLB.consulta, r = C.res;
  return `<div class="card"><div class="rotulo">Consultar atirador</div>
    <p class="pequeno" style="margin:6px 0 10px">Digite ou leia o número do CR, o código de filiado (carteirinha) ou o nome. Aparece a situação do CR, as armas, a habitualidade (se for assinante do Ática) e as últimas compras.</p>
    <div style="display:flex;gap:8px"><input id="cl-q" value="${esc(C.termo)}" placeholder="CR, código de filiado ou nome" style="flex:1" autocomplete="off"><button class="btn" id="cl-q-ok"${C.buscando ? " disabled" : ""}>${C.buscando ? "…" : "Buscar"}</button></div>
    <button class="btn sec" id="cl-q-cam" style="margin-top:10px;width:100%">Ler carteirinha pela câmera</button><div id="cl-cam-q" style="margin-top:8px"></div>
    ${CLB.falha ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}</div>
    ${r ? (r.atirador ? `<div style="margin-top:14px">${clbAtCard(r, false)}</div><button class="btn" id="cl-q-vender" style="margin-top:10px">Vender para ${esc(r.atirador.nome.split(" ")[0])}</button>`
      : r.lista && r.lista.length ? `<div class="card" style="margin-top:14px"><div class="rotulo">Mais de um encontrado</div><div class="lista" style="margin-top:8px">${r.lista.map((a) => `<button class="linha caca-doc" data-q="${esc(a.codigo_filiado || a.cr_numero || a.nome)}" style="text-align:left;width:100%"><div class="t">${esc(a.nome)}</div><div class="pequeno">${a.codigo_filiado ? "filiado " + esc(a.codigo_filiado) : ""}${a.cr_numero ? " · CR " + esc(a.cr_numero) : ""}</div></button>`).join("")}</div></div>`
      : '<div class="vazio" style="margin-top:14px">Nenhum atirador do clube encontrado. Cadastre na aba Atiradores com o CR e o código de filiado.</div>') : ""}`;
}

function clbEstoqueHtml() {
  const D2 = CLB.dados, sal = (D2.saldos || []).filter((s) => s.caixas !== 0);
  const baixo = clbEstoqueBaixo();
  return (baixo.length ? `<div class="aviso critico" style="margin-bottom:12px"><span class="pequeno"><b>Estoque baixo:</b> ${baixo.map((x) => esc(x.p.descricao) + " (" + x.qtd + " de mínimo " + x.p.estoque_minimo + ")").join(" · ")}</span></div>` : "") + `<div class="card"><div class="caca-topo"><div class="rotulo">Estoque por lote</div><button class="btn sec" id="cl-ir-entrada" style="min-height:36px;padding:6px 12px">+ Entrada</button></div>
    ${sal.length ? `<div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;min-width:520px"><thead><tr><th style="text-align:left">Produto</th><th style="text-align:left">Lote</th><th style="text-align:right">Qtd.</th><th style="text-align:right">Cartuchos</th></tr></thead><tbody>${sal.sort((a, b) => ((clbProd(a.produto_id) || {}).descricao || "") > ((clbProd(b.produto_id) || {}).descricao || "") ? 1 : -1).map((s) => { const p = clbProd(s.produto_id) || { descricao: "?", unidades_caixa: 0 }; return `<tr><td>${esc(p.descricao)}</td><td>${esc(s.lote)}</td><td style="text-align:right;font-weight:600${s.caixas < 0 ? ";color:var(--vermelho)" : s.caixas <= 3 ? ";color:var(--amarelo)" : ""}">${s.caixas}</td><td style="text-align:right">${clbMun(p) ? s.caixas * p.unidades_caixa : "—"}</td></tr>`; }).join("")}</tbody></table></div>` : '<div class="vazio" style="margin-top:8px">Nada em estoque ainda. Lance a primeira entrada lendo o código das embalagens.</div>'}</div>
    <div class="card" style="margin-top:14px"><div class="rotulo">Últimos registros</div>
    ${(D2.ultimas || []).length ? `<div class="lista" style="margin-top:8px">${D2.ultimas.slice(0, 40).map((u) => { const p = clbProd(u.produto_id) || { descricao: "?" }; return `<div class="linha caca-doc"${u.cancelado_em ? ' style="opacity:.5"' : ""}><div class="caca-topo"><div><div class="t">${u.tipo === "entrada" ? "Entrada" : esc(u.atirador_nome || "Venda")}</div><div class="pequeno">${esc(p.descricao)} · lote ${esc(u.lote)} · ${u.caixas} un.${u.valor_total !== null && u.valor_total !== undefined ? " · " + clbReal(u.valor_total) : ""}${u.caixa ? " · " + esc(u.caixa) : ""}${u.operador ? " · por " + esc(u.operador.split(" ")[0]) : ""}${u.cancelado_em ? " · desfeito" : ""}</div></div><span class="etiqueta ${u.tipo === "entrada" ? "ok" : ""}" style="white-space:nowrap">${clbHora(u.criado_em)}</span></div>${!u.cancelado_em && D2.papel === "gestor" ? `<button class="btn sec" data-desf="${u.id}" style="min-height:32px;padding:4px 10px;margin-top:6px">Desfazer</button>` : ""}</div>`; }).join("")}</div>` : '<div class="vazio" style="margin-top:8px">Nenhum registro ainda.</div>'}</div>`;
}

function clbProdutosHtml() {
  const D2 = CLB.dados, g = D2.papel === "gestor", f = CLB.form && CLB.form.tipo === "produto" ? CLB.form : null;
  const ps = D2.produtos || [];
  return `<div class="card"><div class="caca-topo"><div class="rotulo">Produtos do clube (${ps.length})</div>${g ? '<button class="btn sec" id="cl-novo-prod" style="min-height:36px;padding:6px 12px">+ Produto</button>' : ""}</div>
    <p class="pequeno" style="margin:6px 0 0">Munição, acessórios, alvos e serviços (taxa de pista, aluguel de arma). Produtos sem código de barras recebem um código interno.</p>
    ${f ? `<div style="display:grid;gap:10px;margin-top:10px">
      <label>Tipo<select id="cl-p-cat">${Object.entries(CLB_CAT).map(([k, t]) => `<option value="${k}"${k === (f.categoria || "municao") ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <label>Código de barras<input id="cl-p-cod" maxlength="60" value="${esc(f.codigo_barras || "")}"${f.id ? " disabled" : ' placeholder="Deixe vazio para gerar um código interno"'}></label>
      <label>Descrição<input id="cl-p-desc" maxlength="120" value="${esc(f.descricao || "")}"></label>
      <label>Calibre (munição)<input id="cl-p-cal" maxlength="40" value="${esc(f.calibre || "")}"></label>
      <label>Unidades por embalagem<input id="cl-p-un" inputmode="numeric" value="${esc(f.unidades_caixa || (f.categoria && f.categoria !== "municao" ? 1 : 50))}"></label>
      <label>Estoque mínimo (alerta quando chegar nele)<input id="cl-p-min" inputmode="numeric" value="${f.estoque_minimo ?? ""}" placeholder="Ex.: 10"></label>
      <label>Preço de venda (R$)<input id="cl-p-preco" inputmode="decimal" value="${f.preco !== null && f.preco !== undefined ? esc(String(f.preco).replace(".", ",")) : ""}"></label>
      <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="cl-p-ativo"${f.ativo === false ? "" : " checked"} style="width:auto;min-height:auto"> Ativo para venda</label>
      <div style="display:flex;gap:8px"><button class="btn" id="cl-p-ok">Salvar</button><button class="btn sec" id="cl-f-x">Cancelar</button></div></div>` : ""}
    ${ps.length ? `<div style="overflow-x:auto;margin-top:10px"><table style="width:100%;border-collapse:collapse;min-width:520px"><thead><tr><th style="text-align:left">Produto</th><th style="text-align:left">Tipo</th><th style="text-align:right">Preço</th><th style="text-align:right">Mínimo</th><th></th></tr></thead><tbody>${ps.map((p) => `<tr${p.ativo === false ? ' style="opacity:.5"' : ""}><td>${esc(p.descricao)}<div class="pequeno">${esc(p.codigo_barras)}${p.calibre ? " · " + esc(p.calibre) : ""}</div></td><td>${esc(CLB_CAT[p.categoria || "municao"] || "")}</td><td style="text-align:right">${clbReal(p.preco)}</td><td style="text-align:right">${p.estoque_minimo ?? "—"}</td><td style="text-align:right">${g ? `<button class="btn sec" data-ed-prod="${p.id}" style="min-height:32px;padding:4px 10px">Editar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="vazio" style="margin-top:10px">Nenhum produto ainda. Ao ler um código novo na venda ou na entrada, o cadastro é pedido na hora.</div>'}</div>`;
}

// importação de atiradores por planilha (CSV do Excel/Google Planilhas): nome, código de filiado, CR, validade do CR, WhatsApp
const clbSemAc = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
function clbCsvLinhas(txt) {
  txt = String(txt || "").replace(/^﻿/, "");
  const prim = txt.split(/\r?\n/)[0] || "", sep = (prim.match(/;/g) || []).length >= (prim.match(/,/g) || []).length ? ";" : (prim.includes("\t") ? "\t" : ",");
  const out = []; let lin = [], campo = "", aspas = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (aspas) { if (ch === '"') { if (txt[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += ch; continue; }
    if (ch === '"') aspas = true; else if (ch === sep) { lin.push(campo); campo = ""; } else if (ch === "\n" || ch === "\r") { if (ch === "\r" && txt[i + 1] === "\n") i++; lin.push(campo); out.push(lin); lin = []; campo = ""; } else campo += ch;
  }
  if (campo !== "" || lin.length) { lin.push(campo); out.push(lin); }
  return out.filter((l) => l.some((c) => String(c).trim() !== ""));
}
function clbCsvAtiradores(txt) {
  const L = clbCsvLinhas(txt); if (L.length < 2) return { itens: [], colunas: [] };
  const cab = L[0].map(clbSemAc);
  const acha = (...ns) => cab.findIndex((c) => ns.some((n) => c === n || c.includes(n)));
  const iNome = acha("nome"), iFil = acha("filiado", "matricula", "codigo", "carteirinha", "associado"), iCr = acha("numero do cr", "n cr", "cr numero", "cr"), iVal = acha("validade", "vencimento"), iW = acha("whatsapp", "celular", "telefone", "fone");
  const data = (v) => { v = String(v || "").trim(); let m = v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/); if (m) { const a = m[3].length === 2 ? "20" + m[3] : m[3]; return a + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0"); } m = v.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : ""; };
  const pega = (l, i) => (i >= 0 ? String(l[i] || "").trim() : "");
  const itens = L.slice(1).map((l) => ({ nome: pega(l, iNome), codigo_filiado: pega(l, iFil), cr_numero: pega(l, iCr), cr_validade: data(pega(l, iVal)), whatsapp: pega(l, iW) })).filter((x) => x.nome.length >= 3);
  return { itens, colunas: [["nome", iNome], ["código de filiado", iFil], ["CR", iCr], ["validade do CR", iVal], ["WhatsApp", iW]].filter((c) => c[1] >= 0).map((c) => c[0]) };
}
function clbModeloCsv() { clbBaixar("modelo-atiradores.csv", [["Nome", "Código de filiado", "Número do CR", "Validade do CR", "WhatsApp"], ["Fulano de Tal", "1234", "000123456", "31/12/2027", "(17) 99999-9999"]]); }

function clbAtiradoresHtml() {
  const D2 = CLB.dados, f = CLB.form && CLB.form.tipo === "atirador" ? CLB.form : null;
  return `<div class="card"><div class="caca-topo"><div class="rotulo">Atiradores do clube (${(D2.atiradores || []).length})</div><div style="display:flex;gap:6px;flex-wrap:wrap">${D2.papel === "gestor" ? '<button class="btn sec" id="cl-importar" style="min-height:36px;padding:6px 12px">Puxar do Ática</button><button class="btn sec" id="cl-imp-plan" style="min-height:36px;padding:6px 12px">Importar planilha</button>' : ""}<button class="btn sec" id="cl-novo-at" style="min-height:36px;padding:6px 12px">+ Atirador</button></div></div>
    <p class="pequeno" style="margin:6px 0 0">"Puxar do Ática" traz os assinantes que informaram este clube na ficha. O código de filiado é o da carteirinha do clube (pode ter código de barras ou QR).</p>
    ${CLB.imp ? `<div class="card" style="margin-top:10px"><div class="rotulo">Importar atiradores por planilha</div>
      <p class="pequeno" style="margin:6px 0 8px">Salve a planilha do clube como CSV (no Excel: Arquivo › Salvar como › CSV) com as colunas Nome, Código de filiado, Número do CR, Validade do CR e WhatsApp. Quem já existe (mesmo código, CR ou nome) é atualizado; quem tem conta no Ática pelo WhatsApp fica ligado ao Ática. <a href="#" id="cl-imp-modelo">Baixar modelo</a></p>
      <input type="file" id="cl-imp-arq" accept=".csv,text/csv,.txt">
      ${CLB.imp.itens ? `<div class="pequeno" style="margin-top:8px">${CLB.imp.itens.length} atirador(es) lido(s) · colunas reconhecidas: ${esc(CLB.imp.colunas.join(", ") || "nenhuma")}</div>
        ${CLB.imp.itens.length ? `<div style="overflow-x:auto;margin-top:6px"><table style="width:100%;border-collapse:collapse;min-width:460px"><tbody>${CLB.imp.itens.slice(0, 5).map((x) => `<tr><td>${esc(x.nome)}</td><td>${esc(x.codigo_filiado)}</td><td>${esc(x.cr_numero)}</td><td>${x.cr_validade ? br(x.cr_validade) : ""}</td><td>${esc(x.whatsapp)}</td></tr>`).join("")}</tbody></table></div>${CLB.imp.itens.length > 5 ? `<div class="pequeno">… e mais ${CLB.imp.itens.length - 5}.</div>` : ""}` : ""}` : ""}
      ${CLB.imp.res ? `<div class="aviso info" style="margin-top:8px"><span class="pequeno">Importação concluída: ${CLB.imp.res.novos} novo(s), ${CLB.imp.res.atualizados} atualizado(s), ${CLB.imp.res.ligados_atica} ligado(s) ao Ática.</span></div>` : ""}
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">${CLB.imp.itens && CLB.imp.itens.length && !CLB.imp.res ? `<button class="btn" id="cl-imp-ok"${CLB.imp.enviando ? " disabled" : ""}>${CLB.imp.enviando ? "Importando…" : "Importar " + CLB.imp.itens.length}</button>` : ""}<button class="btn sec" id="cl-imp-x">Fechar</button></div></div>` : ""}
    ${f ? `<div style="display:grid;gap:10px;margin-top:10px"><label>Nome<input id="cl-f-nome" maxlength="120" value="${esc(f.nome || "")}"></label>
      <label>Código de filiado<input id="cl-f-fil" maxlength="40" autocapitalize="characters" value="${esc(f.codigo_filiado || "")}"></label>
      <label>Número do CR<input id="cl-f-cr" maxlength="40" value="${esc(f.cr_numero || "")}"></label>
      <label>Validade do CR<input id="cl-f-crv" type="date" value="${esc(f.cr_validade || "")}"></label>
      <label>WhatsApp (opcional)<input id="cl-f-wpp" inputmode="tel" value="${esc(f.whatsapp || "")}"></label>
      <div style="display:flex;gap:8px"><button class="btn" id="cl-f-ok">Salvar</button><button class="btn sec" id="cl-f-x">Cancelar</button></div></div>` : ""}
    ${(D2.atiradores || []).length ? `<div class="lista" style="margin-top:10px">${D2.atiradores.map((a) => `<div class="linha caca-doc"><div class="caca-topo"><div><div class="t">${esc(a.nome)}</div><div class="pequeno">${a.codigo_filiado ? "filiado " + esc(a.codigo_filiado) + " · " : ""}${a.cr_numero ? "CR " + esc(a.cr_numero) + " · " : ""}${a.assinante_id ? "assinante do Ática" : "cadastrado no clube"}${a.ativo === false ? " · inativo" : ""}</div></div><button class="btn sec" data-ed-at="${a.id}" style="min-height:32px;padding:4px 10px">Editar</button></div></div>`).join("")}</div>` : '<div class="vazio" style="margin-top:10px">Nenhum atirador ainda.</div>'}</div>`;
}

function clbAcervoHtml() {
  const D2 = CLB.dados, f = CLB.form && CLB.form.tipo === "arma" ? CLB.form : null, g = D2.papel === "gestor", M = CLB.manut, H = CLB.hist;
  const comQuem = (id) => (D2.alugueis_abertos || []).find((x) => x.arma_id === id);
  return `<div class="card"><div class="caca-topo"><div class="rotulo">Acervo do clube (${(D2.armas || []).length})</div>${g ? '<button class="btn sec" id="cl-nova-arma" style="min-height:36px;padding:6px 12px">+ Arma</button>' : ""}</div>
    ${f ? `<div style="display:grid;gap:10px;margin-top:10px"><label>Descrição<input id="cl-a-desc" maxlength="120" placeholder="Ex.: Pistola Taurus G2C" value="${esc(f.descricao || "")}"></label><label>Calibre<input id="cl-a-cal" maxlength="40" value="${esc(f.calibre || "")}"></label><label>Número de série<input id="cl-a-serie" maxlength="60" value="${esc(f.numero_serie || "")}"></label><label>Validade do CRAF<input id="cl-a-craf" type="date" value="${esc(f.craf_validade || "")}"></label>
      <label>Manutenção a cada (dias)<input id="cl-a-mdias" inputmode="numeric" value="${esc(f.manutencao_dias || 180)}"></label>
      <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="cl-a-alug"${f.para_aluguel ? " checked" : ""} style="width:auto;min-height:auto"> Disponível para aluguel</label>
      <label>Valor do aluguel (R$)<input id="cl-a-valor" inputmode="decimal" value="${f.valor_aluguel !== null && f.valor_aluguel !== undefined ? esc(String(f.valor_aluguel).replace(".", ",")) : ""}"></label>
      <label>Observação<input id="cl-a-obs" maxlength="200" value="${esc(f.observacao || "")}"></label><div style="display:flex;gap:8px"><button class="btn" id="cl-a-ok">Salvar</button><button class="btn sec" id="cl-f-x">Cancelar</button></div></div>` : ""}
    ${M ? `<div class="card" style="margin-top:10px"><div class="rotulo">Registrar manutenção · ${esc(M.arma)}</div><div style="display:grid;gap:10px;margin-top:8px">
      <label>Data<input id="cl-mn-data" type="date" value="${M.data}"></label>
      <label>Tipo<select id="cl-mn-tipo">${[["preventiva", "Preventiva"], ["limpeza", "Limpeza"], ["corretiva", "Corretiva (conserto)"], ["troca_pecas", "Troca de peças"], ["vistoria", "Vistoria"]].map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></label>
      <label>O que foi feito<input id="cl-mn-desc" maxlength="500"></label><label>Responsável (armeiro/oficina)<input id="cl-mn-resp" maxlength="120"></label>
      <label>Evidência: foto ou PDF (nota, laudo do armeiro)<input type="file" id="cl-mn-arq" accept="image/*,application/pdf"></label>
      ${CLB.falha ? `<div class="aviso critico"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}
      <div style="display:flex;gap:8px"><button class="btn" id="cl-mn-ok"${M.enviando ? " disabled" : ""}>${M.enviando ? "Salvando…" : "Salvar manutenção"}</button><button class="btn sec" id="cl-mn-x">Cancelar</button></div></div></div>` : ""}
    ${H ? `<div class="card" style="margin-top:10px"><div class="caca-topo"><div class="rotulo">Histórico de manutenção · ${esc(H.arma)}</div><button class="btn sec" id="cl-hi-x" style="min-height:32px;padding:4px 10px">Fechar</button></div>${H.lista ? (H.lista.length ? `<div class="lista" style="margin-top:8px">${H.lista.map((x) => `<div class="linha caca-doc"><div class="caca-topo"><div><div class="t">${br(x.data)} · ${esc(x.tipo.replace("_", " "))}</div><div class="pequeno">${esc(x.descricao || "")}${x.responsavel ? " · " + esc(x.responsavel) : ""}</div></div>${x.link ? `<a class="btn sec" href="${esc(x.link)}" target="_blank" rel="noopener" style="min-height:32px;padding:4px 10px">Evidência</a>` : '<span class="pequeno">sem evidência</span>'}</div></div>`).join("")}</div>` : '<div class="vazio" style="margin-top:8px">Nenhuma manutenção registrada.</div>') : '<div class="pequeno" style="margin-top:8px">Carregando…</div>'}</div>` : ""}
    ${(D2.armas || []).length ? `<div class="lista" style="margin-top:10px">${D2.armas.map((a) => { const d = clbDias(a.craf_validade), ms = clbManutStatus(a), al = comQuem(a.id); return `<div class="linha caca-doc"><div class="caca-topo"><div><div class="t">${esc(a.descricao)}</div><div class="pequeno">${esc(a.calibre || "")}${a.numero_serie ? " · série " + esc(a.numero_serie) : ""}${a.craf_validade ? " · CRAF até " + br(a.craf_validade) : ""}${a.para_aluguel ? " · aluguel " + clbReal(a.valor_aluguel) : ""}</div>
        <div class="pequeno" style="margin-top:4px"><span class="etiqueta ${ms.cls}">${ms.txt}</span>${ms.ult ? " última: " + br(ms.ult.data) + " (" + esc(ms.ult.tipo.replace("_", " ")) + ")" : ""}${al ? ` <span class="etiqueta at">com ${esc(al.atirador_nome || "atirador")} desde ${clbHora(al.retirada_em)}</span>` : ""}</div></div>${d !== null ? `<span class="etiqueta ${cor(d)}" style="white-space:nowrap">${prazo(d)}</span>` : ""}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn sec" data-mn="${a.id}" style="min-height:32px;padding:4px 10px">+ Manutenção</button><button class="btn sec" data-hi="${a.id}" style="min-height:32px;padding:4px 10px">Histórico</button>${g ? `<button class="btn sec" data-ed-arma="${a.id}" style="min-height:32px;padding:4px 10px">Editar</button>` : ""}</div></div>`; }).join("")}</div>` : '<div class="vazio" style="margin-top:10px">Nenhuma arma do clube cadastrada.</div>'}</div>`;
}

// ---------- aluguel de arma do clube com vistoria ----------
function clbAluguelHtml() {
  const D2 = CLB.dados, A = CLB.aluguel, abertos = D2.alugueis_abertos || [];
  const arma = (id) => (D2.armas || []).find((x) => x.id === id) || { descricao: "?" };
  const ocupadas = new Set(abertos.map((x) => x.arma_id));
  const livres = (D2.armas || []).filter((a) => a.para_aluguel && a.ativo !== false && !ocupadas.has(a.id));
  if (A.devolver) {
    const al = abertos.find((x) => x.id === A.devolver) || {};
    return `<div class="card"><div class="rotulo">Devolução · ${esc(arma(al.arma_id).descricao)}</div><p class="pequeno" style="margin:6px 0 10px">Com ${esc(al.atirador_nome || "")} desde ${al.retirada_em ? clbHora(al.retirada_em) : ""}. Na saída: ${esc(clbVistResumo(al.vistoria_saida))}.</p>
      ${clbVistHtml("cl-vd", A.vist)}
      ${CLB.falha ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}
      <div style="display:flex;gap:8px;margin-top:12px"><button class="btn" id="cl-dv-ok"${A.enviando ? " disabled" : ""}>${A.enviando ? "Registrando…" : "Registrar devolução"}</button><button class="btn sec" id="cl-al-x">Cancelar</button></div></div>`;
  }
  if (A.passo === "novo") {
    const a = arma(A.armaId), ms = A.armaId ? clbManutStatus(a) : null;
    const ats = (D2.atiradores || []).filter((x) => x.ativo !== false), q = A.busca.trim().toLowerCase();
    const sug = q.length >= 2 && !A.atiradorId ? ats.filter((x) => x.nome.toLowerCase().includes(q) || (x.codigo_filiado || "").toLowerCase() === q || (x.cr_numero || "") === q).slice(0, 6) : [];
    return `<div class="card" style="display:grid;gap:10px"><div class="rotulo">Novo aluguel</div>
      <label>Arma<select id="cl-al-arma"><option value="">Escolha…</option>${livres.map((x) => `<option value="${x.id}"${x.id === A.armaId ? " selected" : ""}>${esc(x.descricao)}${x.calibre ? " · " + esc(x.calibre) : ""}</option>`).join("")}</select></label>
      ${ms && ms.cls === "cr" ? `<div class="aviso critico"><span class="pequeno">Atenção: ${esc(ms.txt)}.</span></div>` : ""}
      <label>Atirador (nome, CR ou código de filiado)<input id="cl-al-at" maxlength="120" value="${esc(A.atiradorId ? A.atiradorNome : A.busca)}" autocomplete="off"></label>
      ${A.atiradorId ? `<div class="pequeno">Selecionado: <b>${esc(A.atiradorNome)}</b> · <a href="#" id="cl-al-at-x">trocar</a></div>` : sug.length ? `<div class="lista">${sug.map((x) => `<button class="linha caca-doc" data-al-at="${x.id}" style="text-align:left;width:100%"><div class="t">${esc(x.nome)}</div><div class="pequeno">${x.codigo_filiado ? "filiado " + esc(x.codigo_filiado) : ""}${x.cr_numero ? " · CR " + esc(x.cr_numero) : ""}</div></button>`).join("")}</div>` : ""}
      <div class="rotulo" style="margin-top:4px">Vistoria na retirada</div>${clbVistHtml("cl-vs", A.vist)}
      <div style="display:flex;gap:10px;flex-wrap:wrap"><label style="flex:1;min-width:140px">Valor (R$)<input id="cl-al-valor" inputmode="decimal" value="${esc(A.valor)}"></label><label style="flex:1;min-width:160px">Pagamento<select id="cl-al-pag">${CLB_PAG.map((x) => `<option${x === A.pagamento ? " selected" : ""}>${x}</option>`).join("")}</select></label><label style="flex:1 1 100%">Comprovante do pagamento (opcional)<input type="file" id="cl-al-comp" accept="image/*,application/pdf"></label>${A.comprovante ? `<div class="pequeno" style="flex:1 1 100%">Comprovante anexado ✓ · <a href="#" id="cl-al-comp-x">remover</a></div>` : ""}</div>
      ${CLB.falha ? `<div class="aviso critico"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}
      <div style="display:flex;gap:8px"><button class="btn" id="cl-al-ok"${A.enviando ? " disabled" : ""}>${A.enviando ? "Registrando…" : "Registrar retirada"}</button><button class="btn sec" id="cl-al-x">Cancelar</button></div></div>`;
  }
  const H = A.hist;
  return `<div class="card"><div class="caca-topo"><div class="rotulo">Armas alugadas agora (${abertos.length})</div><button class="btn" id="cl-al-novo" style="min-height:36px;padding:6px 12px"${livres.length ? "" : " disabled"}>+ Aluguel</button></div>
    ${CLB.msg ? "" : livres.length ? "" : '<p class="pequeno" style="margin-top:6px">Nenhuma arma livre para aluguel. Marque "Disponível para aluguel" na arma, na aba Acervo.</p>'}
    ${abertos.length ? `<div class="lista" style="margin-top:8px">${abertos.map((x) => `<div class="linha caca-doc"><div class="caca-topo"><div><div class="t">${esc(arma(x.arma_id).descricao)}</div><div class="pequeno">${esc(x.atirador_nome || "")} · desde ${clbHora(x.retirada_em)}${x.valor !== null && x.valor !== undefined ? " · " + clbReal(x.valor) : ""} · saída: ${esc(clbVistResumo(x.vistoria_saida))}</div></div><button class="btn" data-dv="${x.id}" style="min-height:32px;padding:4px 10px">Devolver</button></div></div>`).join("")}</div>` : '<div class="vazio" style="margin-top:8px">Nenhuma arma fora agora.</div>'}</div>
    <div class="card" style="margin-top:14px"><div class="caca-topo"><div class="rotulo">Histórico de aluguéis</div><button class="btn sec" id="cl-al-hist" style="min-height:36px;padding:6px 12px">${CLB.dados.papel === "gestor" ? "Últimos 30 dias" : "Hoje"}</button></div>
    ${H ? (H.length ? `<div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;min-width:620px"><thead><tr><th style="text-align:left">Retirada</th><th style="text-align:left">Arma</th><th style="text-align:left">Atirador</th><th style="text-align:left">Devolução</th><th style="text-align:left">Vistorias</th><th style="text-align:right">Valor</th><th style="text-align:left">Pagamento</th></tr></thead><tbody>${H.map((x) => `<tr><td>${clbHora(x.retirada_em)}</td><td>${esc(arma(x.arma_id).descricao)}</td><td>${esc(x.atirador_nome || "")}</td><td>${x.devolvido_em ? clbHora(x.devolvido_em) : '<span class="etiqueta at">fora</span>'}</td><td class="pequeno">saída: ${esc(clbVistResumo(x.vistoria_saida))}${x.vistoria_devolucao ? "<br>volta: " + esc(clbVistResumo(x.vistoria_devolucao)) : ""}${x.foto_saida ? ` <a href="#" data-arq="${esc(x.foto_saida)}">foto saída</a>` : ""}${x.foto_devolucao ? ` <a href="#" data-arq="${esc(x.foto_devolucao)}">foto volta</a>` : ""}</td><td style="text-align:right">${clbReal(x.valor)}</td><td>${esc(x.forma_pagamento || "—")}${x.comprovante ? ` · <a href="#" data-arq="${esc(x.comprovante)}">comprovante</a>` : ""}</td></tr>`).join("")}</tbody></table></div><button class="btn sec" id="cl-al-csv" style="margin-top:8px;min-height:36px;padding:6px 12px">Planilha</button>` : '<div class="vazio" style="margin-top:8px">Nenhum aluguel no período.</div>') : ""}</div>`;
}

// ---------- vendas: fechamento por dia, caixa, produto, filiado e forma de pagamento ----------
function clbVendasAgrupar(X) {
  const pr = (id) => X.produtos.find((p) => p.id === id) || { descricao: "?", calibre: "", codigo_barras: "" };
  const soma = (chave) => { const m = new Map(); for (const v of X.vendas) { const k = chave(v); const o = m.get(k) || { k, qtd: 0, valor: 0, n: 0 }; o.qtd += v.caixas; o.valor += Number(v.valor_total || 0); o.n += 1; m.set(k, o); } return [...m.values()].sort((a, b) => b.valor - a.valor || (a.k > b.k ? 1 : -1)); };
  return {
    pr,
    total: X.vendas.reduce((s, v) => s + Number(v.valor_total || 0), 0),
    qtd: X.vendas.reduce((s, v) => s + v.caixas, 0),
    semPreco: X.vendas.filter((v) => v.valor_total === null || v.valor_total === undefined).length,
    dia: soma((v) => clbDia(v.criado_em)).sort((a, b) => (a.k > b.k ? 1 : -1)),
    caixa: soma((v) => v.caixa || "Sem caixa"),
    produto: soma((v) => pr(v.produto_id).descricao),
    filiado: soma((v) => (v.codigo_filiado ? v.codigo_filiado + " – " : "") + (v.atirador_nome || "Sem atirador")),
    pagamento: soma((v) => v.forma_pagamento || "Não informado"),
  };
}
function clbVendasHtml() {
  const V = CLB.vendas, g = CLB.dados.papel === "gestor";
  if (!V.de) { V.de = clbHoje(); V.ate = clbHoje(); }
  const X = V.dados, G = X ? clbVendasAgrupar(X) : null;
  const tab = (titulo, linhas, rot) => `<div class="card" style="margin-top:14px"><div class="rotulo">${titulo}</div>${linhas.length ? `<div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;min-width:420px"><thead><tr><th style="text-align:left">${rot}</th><th style="text-align:right">Vendas</th><th style="text-align:right">Qtd.</th><th style="text-align:right">Valor</th></tr></thead><tbody>${linhas.map((l) => `<tr><td>${esc(rot === "Dia" ? br(l.k) : l.k)}</td><td style="text-align:right">${l.n}</td><td style="text-align:right">${l.qtd}</td><td style="text-align:right;font-weight:600">${clbReal(l.valor)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="vazio" style="margin-top:8px">Nada.</div>'}</div>`;
  return `<div class="card"><div class="rotulo">Vendas</div>
    <p class="pequeno" style="margin:6px 0 10px">Fechamento do dia ou do período, por caixa, produto, filiado e forma de pagamento. ${g ? "" : "Como operador, você vê as vendas de hoje."}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end"><label>De<input id="cl-v-de" type="date" value="${V.de}"${g ? "" : " disabled"}></label><label>Até<input id="cl-v-ate" type="date" value="${V.ate}"${g ? "" : " disabled"}></label><button class="btn" id="cl-v-ok"${V.gerando ? " disabled" : ""}>${V.gerando ? "Gerando…" : "Ver vendas"}</button></div>
    ${CLB.falha ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}</div>
    ${X ? `<div class="card" style="margin-top:14px"><div class="caca-topo"><div><div class="rotulo">${br(X.de)}${X.de !== X.ate ? " a " + br(X.ate) : ""}</div><div style="font-size:26px;font-weight:700;margin-top:4px">${clbReal(G.total)}</div><div class="pequeno">${X.vendas.length} venda(s) · ${G.qtd} unidade(s)${G.semPreco ? " · " + G.semPreco + " sem preço" : ""}</div></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sec" id="cl-v-pdf" style="min-height:36px;padding:6px 12px">PDF</button><button class="btn sec" id="cl-v-csv" style="min-height:36px;padding:6px 12px">Planilha</button></div></div></div>
      ${tab("Por forma de pagamento", G.pagamento, "Pagamento")}${tab("Por caixa", G.caixa, "Caixa")}${tab("Por produto", G.produto, "Produto")}${tab("Por filiado", G.filiado, "Filiado")}${X.de !== X.ate ? tab("Por dia", G.dia, "Dia") : ""}
      <div class="card" style="margin-top:14px"><div class="rotulo">Vendas uma a uma</div><div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;min-width:620px"><thead><tr><th style="text-align:left">Hora</th><th style="text-align:left">Produto</th><th style="text-align:left">Filiado</th><th style="text-align:right">Total</th><th style="text-align:left">Pagamento</th><th style="text-align:left">Comprovante</th></tr></thead><tbody>${X.vendas.map((v) => `<tr><td>${clbHora(v.criado_em)}</td><td>${esc(G.pr(v.produto_id).descricao)} · ${v.caixas}</td><td>${esc(v.atirador_nome || "")}</td><td style="text-align:right">${clbReal(v.valor_total)}</td><td>${esc(v.forma_pagamento || "—")}</td><td>${v.comprovante ? `<a href="#" data-arq="${esc(v.comprovante)}">ver</a>` : '<span class="pequeno">—</span>'}</td></tr>`).join("")}</tbody></table></div></div>` : ""}`;
}
function clbBaixar(nome, linhas) {
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const csv = "﻿" + linhas.map((l) => l.map(q).join(";")).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const clbN2 = (v) => v === null || v === undefined || v === "" ? "" : Number(v).toFixed(2).replace(".", ",");
function clbVendasCsv(X) {
  const G = clbVendasAgrupar(X), L = [["VENDAS " + br(X.de) + " a " + br(X.ate)], ["Total (R$)", clbN2(G.total)], []];
  const bloco = (t, rot, arr, dia) => { L.push([t], [rot, "Vendas", "Quantidade", "Valor (R$)"]); for (const l of arr) L.push([dia ? br(l.k) : l.k, l.n, l.qtd, clbN2(l.valor)]); L.push([]); };
  bloco("POR FORMA DE PAGAMENTO", "Pagamento", G.pagamento); bloco("POR CAIXA", "Caixa", G.caixa); bloco("POR PRODUTO", "Produto", G.produto); bloco("POR FILIADO", "Filiado", G.filiado); bloco("POR DIA", "Dia", G.dia, true);
  L.push(["TODAS AS VENDAS"], ["Data e hora", "Caixa", "Operador", "Filiado", "CR", "Atirador", "Produto", "Calibre", "Código", "Lote", "Quantidade", "Preço unitário (R$)", "Total (R$)", "Pagamento", "Comprovante"]);
  for (const v of X.vendas) { const p = G.pr(v.produto_id); L.push([clbHora(v.criado_em), v.caixa || "", v.operador || "", v.codigo_filiado || "", v.cr_numero || "", v.atirador_nome || "", p.descricao, p.calibre || "", p.codigo_barras || "", v.lote, v.caixas, clbN2(v.preco_unit), clbN2(v.valor_total), v.forma_pagamento || "", v.comprovante ? "anexado" : ""]); }
  clbBaixar("vendas-" + X.de + "-a-" + X.ate + ".csv", L);
}
function clbVendasPdf(X) {
  const G = clbVendasAgrupar(X);
  const t = (titulo, rot, arr, dia) => `<h2>${titulo}</h2><table><tr><th>${rot}</th><th>Vendas</th><th>Qtd.</th><th>Valor</th></tr>${arr.map((l) => `<tr><td>${esc(dia ? br(l.k) : l.k)}</td><td class="n">${l.n}</td><td class="n">${l.qtd}</td><td class="n">${clbReal(l.valor)}</td></tr>`).join("") || '<tr><td colspan="4">Sem vendas.</td></tr>'}</table>`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Vendas ${br(X.de)} a ${br(X.ate)}</title><style>body{font:12px/1.4 Arial,sans-serif;color:#111;margin:24px}h1{font-size:18px;margin:0}h2{font-size:14px;margin:18px 0 6px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#eee}td.n{text-align:right}.p{color:#555}.tot{font-size:20px;font-weight:700;margin-top:10px}</style></head><body>
    <h1>Fechamento de vendas</h1><div class="p">${esc(X.clube.nome)}${X.clube.cidade ? " – " + esc(X.clube.cidade) : ""} · ${br(X.de)}${X.de !== X.ate ? " a " + br(X.ate) : ""} · gerado em ${new Date().toLocaleString("pt-BR")} pelo Ática</div>
    <div class="tot">Total: ${clbReal(G.total)} · ${X.vendas.length} venda(s)</div>
    ${t("Por forma de pagamento", "Pagamento", G.pagamento)}${t("Por caixa", "Caixa", G.caixa)}${t("Por produto", "Produto", G.produto)}${t("Por filiado", "Filiado", G.filiado)}${X.de !== X.ate ? t("Por dia", "Dia", G.dia, true) : ""}
    <h2>Todas as vendas</h2><table><tr><th>Data e hora</th><th>Caixa</th><th>Filiado</th><th>Produto</th><th>Lote</th><th>Qtd.</th><th>Total</th><th>Pagamento</th></tr>${X.vendas.map((v) => `<tr><td>${clbHora(v.criado_em)}</td><td>${esc(v.caixa || "")}</td><td>${esc((v.codigo_filiado ? v.codigo_filiado + " – " : "") + (v.atirador_nome || ""))}</td><td>${esc(G.pr(v.produto_id).descricao)}</td><td>${esc(v.lote)}</td><td class="n">${v.caixas}</td><td class="n">${clbReal(v.valor_total)}</td><td>${esc(v.forma_pagamento || "")}</td></tr>`).join("") || '<tr><td colspan="8">Sem vendas.</td></tr>'}</table>
    <p class="p" style="margin-top:28px">Conferido por: ______________________________________ &nbsp;&nbsp; Data: ____/____/______</p></body></html>`;
  const w = window.open("", "_blank");
  if (!w) { CLB.falha = "O navegador bloqueou a janela do PDF. Libere pop-ups para o site ou use a planilha."; render(); return; }
  w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 400);
}

// ---------- relatório de munição (Exército) ----------
function clbRelatorioHtml() {
  const R = CLB.rel;
  if (!R.de) { const h = new Date(); const ini = new Date(h.getFullYear(), h.getMonth() - 1, 1), fim = new Date(h.getFullYear(), h.getMonth(), 0); const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); R.de = iso(ini); R.ate = iso(fim); }
  const X = R.dados;
  return `<div class="card"><div class="rotulo">Relatório de munição do período</div>
    <p class="pequeno" style="margin:6px 0 10px">Junta entradas e saídas por lote e por atirador. Sai em PDF (para imprimir ou anexar) e em planilha.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end"><label>De<input id="cl-r-de" type="date" value="${R.de}"></label><label>Até<input id="cl-r-ate" type="date" value="${R.ate}"></label><button class="btn" id="cl-r-ok"${R.gerando ? " disabled" : ""}>${R.gerando ? "Gerando…" : "Gerar relatório"}</button></div>
    <div class="aviso info" style="margin-top:12px"><span class="pequeno">Modelo provisório. Antes de enviar ao Exército, confira se os campos batem com o formulário exigido pela sua região militar.</span></div>
    ${CLB.falha ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}</div>
    ${X ? `<div class="card" style="margin-top:14px"><div class="caca-topo"><div class="rotulo">${br(X.de)} a ${br(X.ate)}</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sec" id="cl-r-pdf" style="min-height:36px;padding:6px 12px">PDF</button><button class="btn sec" id="cl-r-csv" style="min-height:36px;padding:6px 12px">Planilha</button></div></div>
      ${clbRelTabela(X)}<p class="pequeno" style="margin-top:8px">${X.saidas.length} saída(s) e ${X.entradas.length} entrada(s) no período.</p></div>` : ""}`;
}
function clbRelLinhas(X) {
  const pr = (id) => X.produtos.find((p) => p.id === id) || { descricao: "?", calibre: "", unidades_caixa: 0 };
  return X.resumo.map((r) => { const p = pr(r.produto_id); return { p, lote: r.lote, ini: r.inicial, ent: r.entradas, sai: r.saidas, fim: r.inicial + r.entradas - r.saidas }; }).filter((l) => clbMun(l.p)).sort((a, b) => (a.p.descricao + a.lote > b.p.descricao + b.lote ? 1 : -1));
}
function clbRelTabela(X) {
  const L = clbRelLinhas(X);
  if (!L.length) return '<div class="vazio" style="margin-top:8px">Sem movimento nem saldo nesse período.</div>';
  return `<div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;min-width:620px"><thead><tr><th style="text-align:left">Munição</th><th style="text-align:left">Lote</th><th style="text-align:right">Saldo inicial</th><th style="text-align:right">Entradas</th><th style="text-align:right">Saídas</th><th style="text-align:right">Saldo final</th></tr></thead><tbody>${L.map((l) => `<tr><td>${esc(l.p.descricao)}</td><td>${esc(l.lote)}</td><td style="text-align:right">${l.ini}</td><td style="text-align:right">${l.ent}</td><td style="text-align:right">${l.sai}</td><td style="text-align:right;font-weight:600">${l.fim}</td></tr>`).join("")}</tbody></table></div><p class="pequeno" style="margin-top:6px">Valores em caixas.</p>`;
}
function clbRelCsv(X) {
  const pr = (id) => X.produtos.find((p) => p.id === id) || { descricao: "?", calibre: "", unidades_caixa: 0, codigo_barras: "" };
  const linhas = [["RESUMO POR LOTE"], ["Munição", "Calibre", "Código", "Lote", "Saldo inicial (cx)", "Entradas (cx)", "Saídas (cx)", "Saldo final (cx)", "Saldo final (cartuchos)"]];
  for (const l of clbRelLinhas(X)) linhas.push([l.p.descricao, l.p.calibre, l.p.codigo_barras, l.lote, l.ini, l.ent, l.sai, l.fim, l.fim * l.p.unidades_caixa]);
  linhas.push([], ["SAÍDAS POR ATIRADOR"], ["Data e hora", "Atirador", "Munição", "Calibre", "Lote", "Caixas", "Cartuchos", "Operador"]);
  for (const s of X.saidas) { const p = pr(s.produto_id); if (!clbMun(p)) continue; linhas.push([clbHora(s.criado_em), s.atirador_nome, p.descricao, p.calibre, s.lote, s.caixas, s.caixas * p.unidades_caixa, s.operador]); }
  linhas.push([], ["ENTRADAS"], ["Data e hora", "Munição", "Lote", "Caixas", "Operador"]);
  for (const s of X.entradas) { const p = pr(s.produto_id); if (!clbMun(p)) continue; linhas.push([clbHora(s.criado_em), p.descricao, s.lote, s.caixas, s.operador]); }
  clbBaixar("relatorio-municao-" + X.de + "-a-" + X.ate + ".csv", linhas);
}
function clbRelPdf(X) {
  const pr = (id) => X.produtos.find((p) => p.id === id) || { descricao: "?", calibre: "", unidades_caixa: 0 };
  const L = clbRelLinhas(X);
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório de munição ${br(X.de)} a ${br(X.ate)}</title><style>body{font:12px/1.4 Arial,sans-serif;color:#111;margin:24px}h1{font-size:18px;margin:0}h2{font-size:14px;margin:18px 0 6px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#eee}td.n{text-align:right}.p{color:#555}</style></head><body>
    <h1>Relatório de movimentação de munição</h1><div class="p">${esc(X.clube.nome)}${X.clube.cidade ? " – " + esc(X.clube.cidade) : ""} · Período: ${br(X.de)} a ${br(X.ate)} · Gerado em ${new Date().toLocaleString("pt-BR")} pelo Ática</div>
    <h2>Resumo por lote (em caixas)</h2><table><tr><th>Munição</th><th>Lote</th><th>Saldo inicial</th><th>Entradas</th><th>Saídas</th><th>Saldo final</th><th>Cartuchos (final)</th></tr>${L.map((l) => `<tr><td>${esc(l.p.descricao)}</td><td>${esc(l.lote)}</td><td class="n">${l.ini}</td><td class="n">${l.ent}</td><td class="n">${l.sai}</td><td class="n">${l.fim}</td><td class="n">${l.fim * l.p.unidades_caixa}</td></tr>`).join("")}</table>
    <h2>Saídas por atirador</h2><table><tr><th>Data e hora</th><th>Atirador</th><th>Munição</th><th>Lote</th><th>Caixas</th><th>Cartuchos</th><th>Operador</th></tr>${X.saidas.filter((s) => clbMun(pr(s.produto_id))).map((s) => { const p = pr(s.produto_id); return `<tr><td>${clbHora(s.criado_em)}</td><td>${esc(s.atirador_nome || "")}</td><td>${esc(p.descricao)}</td><td>${esc(s.lote)}</td><td class="n">${s.caixas}</td><td class="n">${s.caixas * p.unidades_caixa}</td><td>${esc(s.operador || "")}</td></tr>`; }).join("") || '<tr><td colspan="7">Sem saídas no período.</td></tr>'}</table>
    <p class="p" style="margin-top:28px">Responsável: ______________________________________ &nbsp;&nbsp; Data: ____/____/______</p></body></html>`;
  const w = window.open("", "_blank");
  if (!w) { CLB.falha = "O navegador bloqueou a janela do PDF. Libere pop-ups para o site ou use a planilha."; render(); return; }
  w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 400);
}

function renderClube(c) {
  const topo = (t, s) => `<button class="voltar-hub" id="cl-volta">‹ Conta</button><div class="topo"><div><h2>${t}</h2><p>${s}</p></div></div>`;
  const volta = () => { const b = c.querySelector("#cl-volta"); if (b) b.onclick = () => { clbCameraParar(); irPara("conta", ""); }; };
  if (CLB.lista === null) { clbListar(); c.innerHTML = topo("Clube de tiro", "Carregando…") + '<div class="card"><span class="carregando"></span>Carregando…</div>'; return volta(); }
  if (!CLB.lista.length || CLB.novo) {
    c.innerHTML = topo("Clube de tiro", "Estoque, vendas pelo celular, consulta de atiradores e relatórios.") + (CLB.podeCriar ? `<div class="card"><div class="rotulo">Cadastrar clube parceiro</div><div style="display:grid;gap:10px;margin-top:10px"><label>Nome do clube<input id="cl-c-nome" maxlength="120"></label><label>Cidade<input id="cl-c-cid" maxlength="80"></label><label>Outros nomes (separe por vírgula)<input id="cl-c-ap" maxlength="200" placeholder="Ex.: ADTM, Associação de Tiro de Mirassol"></label>${CLB.falha ? `<div class="aviso critico"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="cl-c-ok">Cadastrar clube</button>${CLB.lista.length ? '<button class="btn sec" id="cl-c-x">Cancelar</button>' : ""}</div><p class="pequeno">Depois de cadastrar, inclua o gestor do clube na aba Equipe (pelo WhatsApp dele no Ática).</p></div></div>` : '<div class="vazio">Você ainda não está em nenhum clube. Peça ao gestor do clube para incluir seu WhatsApp na equipe.</div>');
    volta();
    if (c.querySelector("#cl-c-x")) c.querySelector("#cl-c-x").onclick = () => { CLB.novo = false; render(); };
    if (c.querySelector("#cl-c-ok")) c.querySelector("#cl-c-ok").onclick = async () => { const r = await clbApi("clube_criar", { nome: c.querySelector("#cl-c-nome").value, cidade: c.querySelector("#cl-c-cid").value, apelidos: c.querySelector("#cl-c-ap").value }); if (r.ok) { CLB.falha = ""; CLB.novo = false; CLB.clubeId = r.id; guardar.set("cac_clube", r.id); CLB.lista = null; CLB.dados = null; } else CLB.falha = r.erro; render(); };
    return;
  }
  if (!CLB.dados || CLB.dados.clube.id !== CLB.clubeId) { if (!CLB.carregando && !CLB.erro) clbCarregar(); c.innerHTML = topo("Clube de tiro", "Carregando…") + (CLB.erro ? `<div class="aviso critico"><span class="pequeno">${esc(CLB.erro)}</span></div><button class="btn sec" id="cl-de-novo">Tentar de novo</button>` : '<div class="card"><span class="carregando"></span>Carregando…</div>'); if (c.querySelector("#cl-de-novo")) c.querySelector("#cl-de-novo").onclick = () => { CLB.erro = ""; render(); }; return volta(); }
  const D2 = CLB.dados, g = D2.papel === "gestor";
  const abas = [["saida", "Venda"], ["entrada", "Entrada"], ["consulta", "Consulta"], ["vendas", "Vendas"], ["estoque", "Estoque" + (clbEstoqueBaixo().length ? " ⚠" : "")], ["aluguel", "Aluguel"], ["produtos", "Produtos"], ["atiradores", "Atiradores"], ["acervo", "Acervo"]].concat(g ? [["relatorio", "Relatório munição"], ["equipe", "Equipe"]] : []);
  if (!abas.some((a) => a[0] === CLB.aba)) CLB.aba = "saida";
  const seletor = CLB.lista.length > 1 || CLB.podeCriar ? `<select id="cl-sel" style="max-width:260px">${CLB.lista.map((k) => `<option value="${k.id}"${k.id === CLB.clubeId ? " selected" : ""}>${esc(k.nome)}</option>`).join("")}${CLB.podeCriar ? '<option value="__novo">+ Cadastrar outro clube</option>' : ""}</select>` : "";
  let corpo = "";
  if (CLB.aba === "saida" || CLB.aba === "entrada") corpo = clbSaidaHtml();
  else if (CLB.aba === "consulta") corpo = clbConsultaHtml();
  else if (CLB.aba === "vendas") corpo = clbVendasHtml();
  else if (CLB.aba === "estoque") corpo = clbEstoqueHtml();
  else if (CLB.aba === "produtos") corpo = clbProdutosHtml();
  else if (CLB.aba === "aluguel") corpo = clbAluguelHtml();
  else if (CLB.aba === "atiradores") corpo = clbAtiradoresHtml();
  else if (CLB.aba === "acervo") corpo = clbAcervoHtml();
  else if (CLB.aba === "relatorio") corpo = clbRelatorioHtml();
  else if (CLB.aba === "equipe") corpo = `<div class="card"><div class="rotulo">Quem pode registrar</div><p class="pequeno" style="margin:6px 0 10px">Operadores registram vendas e entradas. Gestores também veem os relatórios, mexem em preços, cadastram armas e montam a equipe. A pessoa precisa ter conta no Ática.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><label style="flex:1;min-width:180px">WhatsApp<input id="cl-m-wpp" inputmode="tel" placeholder="(17) 99999-9999"></label><label>Papel<select id="cl-m-papel"><option value="operador">Operador</option><option value="gestor">Gestor</option></select></label><button class="btn" id="cl-m-ok">Incluir</button></div>
      ${CLB.falha ? `<div class="aviso critico" style="margin-top:10px"><span class="pequeno">${esc(CLB.falha)}</span></div>` : ""}
      ${(D2.membros || []).length ? `<div class="lista" style="margin-top:10px">${D2.membros.map((m) => `<div class="linha caca-doc"><div class="caca-topo"><div><div class="t">${esc(m.nome)}</div><div class="pequeno">${m.papel === "gestor" ? "Gestor" : "Operador"} · final ${esc(m.final)}</div></div><button class="btn sec" data-rem="${m.assinante_id}" style="min-height:32px;padding:4px 10px">Remover</button></div></div>`).join("")}</div>` : '<div class="vazio" style="margin-top:10px">Ninguém incluído ainda.</div>'}</div>`;
  c.innerHTML = topo(esc(D2.clube.nome), "Clube de tiro · " + (g ? "gestor" : "operador") + " · " + esc(CLB.caixa)) + (seletor ? `<div style="margin-bottom:10px">${seletor}</div>` : "") +
    `<div class="ip-fator ad-filtros" style="margin-bottom:12px">${abas.map(([k, t]) => `<button data-cla="${k}" class="${CLB.aba === k ? "on" : ""}">${t}</button>`).join("")}</div>` +
    (CLB.msg ? `<div class="aviso info" style="margin-bottom:10px"><span class="pequeno">${esc(CLB.msg)}</span></div>` : "") + corpo;
  volta();
  const q = (s) => c.querySelector(s), S = CLB.saida;
  c.querySelectorAll("[data-cla]").forEach((b) => b.onclick = () => { clbCameraParar(); CLB.aba = b.dataset.cla; CLB.falha = ""; CLB.msg = ""; CLB.form = null; CLB.imp = null; CLB.manut = null; CLB.hist = null; CLB.aluguel.passo = "lista"; CLB.aluguel.devolver = null; if (CLB.aba === "saida" || CLB.aba === "entrada") { S.passo = "ler"; S.produto = null; } render(); });
  if (q("#cl-sel")) q("#cl-sel").onchange = (e) => { if (e.target.value === "__novo") { CLB.novo = true; render(); return; } CLB.clubeId = e.target.value; guardar.set("cac_clube", CLB.clubeId); CLB.dados = null; CLB.vendas.dados = null; CLB.consulta.res = null; render(); };
  if (q("#cl-caixa")) q("#cl-caixa").onchange = () => { CLB.caixa = q("#cl-caixa").value.trim() || "Caixa 1"; guardar.set("cac_caixa", CLB.caixa); render(); };
  // leitura do código
  if (q("#cl-abrir-cam")) q("#cl-abrir-cam").onclick = () => { CLB.falha = ""; q("#cl-abrir-cam").style.display = "none"; clbCamera(q("#cl-cam"), (v) => clbLerCodigo(v)); };
  if (q("#cl-codigo")) { const inp = q("#cl-codigo"); setTimeout(() => { try { inp.focus(); } catch (e) {} }, 50); inp.onkeydown = (e) => { if (e.key === "Enter") clbLerCodigo(inp.value); }; q("#cl-buscar").onclick = () => clbLerCodigo(inp.value); }
  if (q("#cl-cancela")) q("#cl-cancela").onclick = () => { clbCameraParar(); S.passo = "ler"; S.produto = null; S.atiradorId = ""; S.atInfo = null; S.busca = ""; CLB.falha = ""; render(); };
  if (q("#cl-np-cat")) q("#cl-np-cat").onchange = () => { const n = S.novoProd; n.descricao = q("#cl-np-desc").value; n.preco = q("#cl-np-preco").value; n.categoria = q("#cl-np-cat").value; n.un = n.categoria === "municao" ? 50 : 1; render(); };
  c.querySelectorAll("[data-escolher]").forEach((b) => b.onclick = () => clbLerCodigo(b.dataset.escolher));
  if (q("#cl-vinc-ok")) q("#cl-vinc-ok").onclick = async () => { const n = S.novoProd; const r = await clbApi("clube_produto_vincular", { clube_id: CLB.clubeId, id: q("#cl-vinc-prod").value, codigo_barras: n.codigo }); if (!r.ok) { CLB.falha = r.erro; render(); return; } await clbCarregar(); const lote = n.lote; await clbLerCodigo(n.codigo); if (lote) { S.lote = lote; render(); } };
  if (q("#cl-np-ok")) q("#cl-np-ok").onclick = async () => { const n = S.novoProd; n.descricao = q("#cl-np-desc").value; n.calibre = q("#cl-np-cal") ? q("#cl-np-cal").value : ""; n.un = q("#cl-np-un").value; n.preco = q("#cl-np-preco").value; const r = await clbApi("clube_produto_salvar", { clube_id: CLB.clubeId, codigo_barras: n.codigo, descricao: n.descricao, calibre: n.calibre, unidades_caixa: n.un, categoria: n.categoria, preco: n.preco }); if (!r.ok) { CLB.falha = r.erro; render(); return; } await clbCarregar(); const lote = n.lote; await clbLerCodigo(n.codigo); if (lote) { S.lote = lote; render(); } };
  const lerCampos = () => { if (q("#cl-lote")) S.lote = q("#cl-lote").value.trim().toUpperCase(); if (q("#cl-cx")) S.caixas = Math.max(1, parseInt(q("#cl-cx").value, 10) || 1); if (q("#cl-at") && !S.atiradorId) S.busca = q("#cl-at").value; if (q("#cl-preco")) S.preco = q("#cl-preco").value; if (q("#cl-pag")) S.pagamento = q("#cl-pag").value; };
  if (q("#cl-menos")) { q("#cl-menos").onclick = () => { lerCampos(); S.caixas = Math.max(1, S.caixas - 1); render(); }; q("#cl-mais").onclick = () => { lerCampos(); S.caixas += 1; render(); }; q("#cl-cx").onchange = () => { lerCampos(); render(); }; }
  if (q("#cl-preco")) q("#cl-preco").onchange = () => { lerCampos(); render(); };
  if (q("#cl-pag")) q("#cl-pag").onchange = () => { lerCampos(); };
  if (q("#cl-lote-cam")) q("#cl-lote-cam").onclick = () => { lerCampos(); clbCamera(q("#cl-cam-lote"), (v) => { const gs = clbGs1(v); S.lote = (gs && gs.lote ? gs.lote : String(v)).trim().toUpperCase(); render(); }); };
  if (q("#cl-at-cam")) q("#cl-at-cam").onclick = () => { lerCampos(); clbCamera(q("#cl-cam-at"), (v) => clbConsultar(v, true)); };
  if (q("#cl-at")) { const a = q("#cl-at"); a.oninput = () => { if (S.atiradorId) return; const pos = a.selectionStart; lerCampos(); render(); const n = c.querySelector("#cl-at"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }; a.onkeydown = (e) => { if (e.key === "Enter" && !S.atiradorId) { e.preventDefault(); lerCampos(); clbConsultar(a.value, true); } }; }
  c.querySelectorAll("[data-at]").forEach((b) => b.onclick = () => { lerCampos(); const a = D2.atiradores.find((x) => x.id === b.dataset.at); S.atiradorId = a.id; S.atiradorNome = a.nome; S.atInfo = null; render(); clbInfoAt(a); });
  if (q("#cl-at-limpa")) q("#cl-at-limpa").onclick = (e) => { e.preventDefault(); lerCampos(); S.atiradorId = ""; S.atiradorNome = ""; S.atInfo = null; S.busca = ""; render(); };
  if (q("#cl-registrar")) q("#cl-registrar").onclick = async () => {
    lerCampos(); const ent = S.passo === "entrada", mun = clbMun(S.produto);
    if (!S.lote && mun) { CLB.falha = "Informe o lote."; render(); return; }
    const lote = S.lote || "ÚNICO";
    if (!ent && !S.atiradorId && S.busca.trim().length < 3) { CLB.falha = "Informe o atirador."; render(); return; }
    const pu = clbNum(S.preco);
    if (!ent && S.preco !== "" && !isFinite(pu)) { CLB.falha = "Preço inválido."; render(); return; }
    S.enviando = true; CLB.falha = ""; render();
    const r = await clbApi("clube_movimento", { clube_id: CLB.clubeId, tipo: ent ? "entrada" : "saida", produto_id: S.produto.id, lote, caixas: S.caixas, atirador_id: S.atiradorId || undefined, atirador_nome: S.atiradorId ? undefined : S.busca, preco_unit: ent || S.preco === "" ? undefined : pu, forma_pagamento: ent ? undefined : S.pagamento, comprovante: ent ? undefined : S.comprovante || undefined, caixa: CLB.caixa });
    S.enviando = false;
    if (!r.ok) { CLB.falha = r.erro || "Não deu certo."; render(); return; }
    S.ultimo = { id: r.id, tipo: ent ? "entrada" : "saida", prod: S.produto.descricao, lote, caixas: S.caixas, atirador: r.atirador_nome, valor: ent || S.preco === "" ? null : Math.round(pu * S.caixas * 100) / 100, pag: S.pagamento };
    S.passo = "ok"; S.atiradorId = ""; S.atInfo = null; S.busca = ""; S.comprovante = null; clbCarregar(); render();
  };
  if (q("#cl-proxima")) q("#cl-proxima").onclick = () => { S.passo = "ler"; S.produto = null; render(); };
  if (q("#cl-desfazer")) q("#cl-desfazer").onclick = async () => { const r = await clbApi("clube_movimento_cancelar", { clube_id: CLB.clubeId, id: S.ultimo.id }); if (r.ok) { CLB.msg = "Registro desfeito."; S.passo = "ler"; clbCarregar(); } else CLB.falha = r.erro; render(); };
  // consulta
  if (q("#cl-q")) { const inp = q("#cl-q"); inp.onkeydown = (e) => { if (e.key === "Enter") clbConsultar(inp.value); }; q("#cl-q-ok").onclick = () => clbConsultar(inp.value); }
  if (q("#cl-q-cam")) q("#cl-q-cam").onclick = () => { CLB.falha = ""; q("#cl-q-cam").style.display = "none"; clbCamera(q("#cl-cam-q"), (v) => clbConsultar(v)); };
  c.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => clbConsultar(b.dataset.q));
  if (q("#cl-q-vender")) q("#cl-q-vender").onclick = () => { const r = CLB.consulta.res; S.atiradorId = r.atirador.id; S.atiradorNome = r.atirador.nome; S.atInfo = r; CLB.aba = "saida"; S.passo = "ler"; S.produto = null; render(); };
  // vendas
  if (q("#cl-v-ok")) q("#cl-v-ok").onclick = async () => { const V = CLB.vendas; if (g) { V.de = q("#cl-v-de").value; V.ate = q("#cl-v-ate").value; } else { V.de = clbHoje(); V.ate = clbHoje(); } V.gerando = true; CLB.falha = ""; render(); const r = await clbApi("clube_vendas", { clube_id: CLB.clubeId, de: V.de, ate: V.ate }); V.gerando = false; if (r.ok) V.dados = r; else CLB.falha = r.erro; render(); };
  if (q("#cl-v-pdf")) q("#cl-v-pdf").onclick = () => clbVendasPdf(CLB.vendas.dados);
  if (q("#cl-v-csv")) q("#cl-v-csv").onclick = () => clbVendasCsv(CLB.vendas.dados);
  // estoque
  if (q("#cl-ir-entrada")) q("#cl-ir-entrada").onclick = () => { CLB.aba = "entrada"; S.passo = "ler"; render(); };
  c.querySelectorAll("[data-desf]").forEach((b) => b.onclick = async () => { if (!confirm("Desfazer este registro?")) return; const r = await clbApi("clube_movimento_cancelar", { clube_id: CLB.clubeId, id: b.dataset.desf }); if (!r.ok) CLB.falha = r.erro; await clbCarregar(); });
  // produtos
  if (q("#cl-novo-prod")) q("#cl-novo-prod").onclick = () => { CLB.form = { tipo: "produto", categoria: "acessorio" }; render(); };
  c.querySelectorAll("[data-ed-prod]").forEach((b) => b.onclick = () => { const p = D2.produtos.find((x) => x.id === b.dataset.edProd); CLB.form = { tipo: "produto", ...p }; render(); window.scrollTo(0, 0); });
  if (q("#cl-p-ok")) q("#cl-p-ok").onclick = async () => {
    const f = CLB.form, cod = f.id ? f.codigo_barras : (q("#cl-p-cod").value.trim() || "INT" + Date.now().toString().slice(-8));
    const r = await clbApi("clube_produto_salvar", { clube_id: CLB.clubeId, codigo_barras: cod, descricao: q("#cl-p-desc").value, calibre: q("#cl-p-cal").value, unidades_caixa: q("#cl-p-un").value, categoria: q("#cl-p-cat").value, preco: q("#cl-p-preco").value, estoque_minimo: q("#cl-p-min").value, ativo: q("#cl-p-ativo").checked });
    if (!r.ok) { CLB.msg = r.erro; render(); return; } CLB.form = null; CLB.msg = "Produto salvo."; await clbCarregar();
  };
  // atiradores
  if (q("#cl-novo-at")) q("#cl-novo-at").onclick = () => { CLB.form = { tipo: "atirador" }; render(); };
  c.querySelectorAll("[data-ed-at]").forEach((b) => b.onclick = () => { const a = D2.atiradores.find((x) => x.id === b.dataset.edAt); CLB.form = { tipo: "atirador", ...a }; render(); window.scrollTo(0, 0); });
  if (q("#cl-f-x")) q("#cl-f-x").onclick = () => { CLB.form = null; render(); };
  if (q("#cl-f-ok")) q("#cl-f-ok").onclick = async () => { const r = await clbApi("clube_atirador_salvar", { clube_id: CLB.clubeId, id: CLB.form.id, nome: q("#cl-f-nome").value, whatsapp: q("#cl-f-wpp").value, codigo_filiado: q("#cl-f-fil").value, cr_numero: q("#cl-f-cr").value, cr_validade: q("#cl-f-crv").value, ativo: CLB.form.ativo }); if (!r.ok) { CLB.msg = r.erro; render(); return; } CLB.form = null; CLB.msg = ""; await clbCarregar(); };
  if (q("#cl-imp-plan")) q("#cl-imp-plan").onclick = () => { CLB.imp = {}; render(); };
  if (q("#cl-imp-x")) q("#cl-imp-x").onclick = () => { const fez = CLB.imp && CLB.imp.res; CLB.imp = null; if (fez) clbCarregar(); render(); };
  if (q("#cl-imp-modelo")) q("#cl-imp-modelo").onclick = (e) => { e.preventDefault(); clbModeloCsv(); };
  if (q("#cl-imp-arq")) q("#cl-imp-arq").onchange = async (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; let t = await f.text(); if (/\ufffd/.test(t)) { try { t = new TextDecoder("windows-1252").decode(await f.arrayBuffer()); } catch (x) {} } const r = clbCsvAtiradores(t); CLB.imp = { itens: r.itens, colunas: r.colunas }; render(); };
  if (q("#cl-imp-ok")) q("#cl-imp-ok").onclick = async () => { const I = CLB.imp; I.enviando = true; render(); const r = await clbApi("clube_atiradores_importar", { clube_id: CLB.clubeId, itens: I.itens }); I.enviando = false; if (r.ok) { I.res = r; await clbCarregar(); } else CLB.msg = r.erro; render(); };
  if (q("#cl-importar")) q("#cl-importar").onclick = async () => { const r = await clbApi("clube_importar_atica", { clube_id: CLB.clubeId }); CLB.msg = r.ok ? `${r.importados} atirador(es) trazido(s) do Ática (${r.encontrados} assinante(s) informam este clube).` : r.erro; await clbCarregar(); };
  // acervo
  if (q("#cl-nova-arma")) q("#cl-nova-arma").onclick = () => { CLB.form = { tipo: "arma" }; render(); };
  c.querySelectorAll("[data-ed-arma]").forEach((b) => b.onclick = () => { const a = D2.armas.find((x) => x.id === b.dataset.edArma); CLB.form = { tipo: "arma", ...a }; render(); window.scrollTo(0, 0); });
  if (q("#cl-a-ok")) q("#cl-a-ok").onclick = async () => { const r = await clbApi("clube_arma_salvar", { clube_id: CLB.clubeId, id: CLB.form.id, descricao: q("#cl-a-desc").value, calibre: q("#cl-a-cal").value, numero_serie: q("#cl-a-serie").value, craf_validade: q("#cl-a-craf").value, observacao: q("#cl-a-obs").value, manutencao_dias: q("#cl-a-mdias").value, para_aluguel: q("#cl-a-alug").checked, valor_aluguel: q("#cl-a-valor").value }); if (!r.ok) { CLB.msg = r.erro; render(); return; } CLB.form = null; CLB.msg = ""; await clbCarregar(); };
  // manutenção
  c.querySelectorAll("[data-mn]").forEach((b) => b.onclick = () => { const a = D2.armas.find((x) => x.id === b.dataset.mn); CLB.hist = null; CLB.manut = { armaId: a.id, arma: a.descricao, data: clbHoje() }; CLB.falha = ""; render(); window.scrollTo(0, 0); });
  if (q("#cl-mn-x")) q("#cl-mn-x").onclick = () => { CLB.manut = null; CLB.falha = ""; render(); };
  if (q("#cl-mn-ok")) q("#cl-mn-ok").onclick = async () => {
    const M = CLB.manut; let arq = null;
    try { arq = await clbArquivoDataUrl(q("#cl-mn-arq").files[0]); } catch (e) { CLB.falha = e.message || "Arquivo inválido."; render(); return; }
    const dados = { clube_id: CLB.clubeId, arma_id: M.armaId, data: q("#cl-mn-data").value, tipo: q("#cl-mn-tipo").value, descricao: q("#cl-mn-desc").value, responsavel: q("#cl-mn-resp").value, arquivo: arq };
    M.enviando = true; render(); const r = await clbApi("clube_manutencao_salvar", dados); M.enviando = false;
    if (!r.ok) { CLB.falha = r.erro; render(); return; } CLB.manut = null; CLB.falha = ""; CLB.msg = "Manutenção registrada."; await clbCarregar();
  };
  c.querySelectorAll("[data-hi]").forEach((b) => b.onclick = async () => { const a = D2.armas.find((x) => x.id === b.dataset.hi); CLB.manut = null; CLB.hist = { arma: a.descricao, lista: null }; render(); window.scrollTo(0, 0); const r = await clbApi("clube_manutencoes", { clube_id: CLB.clubeId, arma_id: a.id }); if (CLB.hist) { CLB.hist.lista = r.ok ? r.manutencoes : []; render(); } });
  if (q("#cl-hi-x")) q("#cl-hi-x").onclick = () => { CLB.hist = null; render(); };
  // aluguel
  const AL = CLB.aluguel;
  const alLer = () => { if (q("#cl-al-arma")) AL.armaId = q("#cl-al-arma").value; if (q("#cl-al-at") && !AL.atiradorId) AL.busca = q("#cl-al-at").value; if (q("#cl-al-valor")) AL.valor = q("#cl-al-valor").value; if (q("#cl-al-pag")) AL.pagamento = q("#cl-al-pag").value; if (q("#cl-vs-limpa")) AL.vist = clbVistLer(c, "cl-vs"); if (q("#cl-vd-limpa")) AL.vist = clbVistLer(c, "cl-vd"); };
  // comprovante de pagamento (venda e aluguel): lido na hora para não se perder ao redesenhar a tela
  for (const [pre, st] of [["cl", S], ["cl-al", CLB.aluguel]]) {
    const inp = q("#" + pre + "-comp");
    if (inp) inp.onchange = async () => { try { st.comprovante = await clbArquivoDataUrl(inp.files[0]); CLB.falha = ""; } catch (e) { CLB.falha = e.message || "Arquivo inválido."; } if (pre === "cl-al") alLer(); else lerCampos(); render(); };
    const x = q("#" + pre + "-comp-x"); if (x) x.onclick = (e) => { e.preventDefault(); st.comprovante = null; render(); };
  }
  if (q("#cl-al-novo")) q("#cl-al-novo").onclick = () => { Object.assign(AL, { passo: "novo", armaId: "", atiradorId: "", atiradorNome: "", busca: "", vist: { funcionamento: true, sem_avarias: true, limpa: true, acessorios: true }, valor: "", pagamento: "Pix", comprovante: null }); CLB.falha = ""; render(); };
  if (q("#cl-al-x")) q("#cl-al-x").onclick = () => { AL.passo = "lista"; AL.devolver = null; CLB.falha = ""; render(); };
  if (q("#cl-al-arma")) q("#cl-al-arma").onchange = () => { alLer(); const a = D2.armas.find((x) => x.id === AL.armaId); if (a && a.valor_aluguel !== null && a.valor_aluguel !== undefined && !AL.valor) AL.valor = String(a.valor_aluguel).replace(".", ","); render(); };
  if (q("#cl-al-at")) { const a = q("#cl-al-at"); a.oninput = () => { if (AL.atiradorId) return; const pos = a.selectionStart; alLer(); render(); const n = c.querySelector("#cl-al-at"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }; }
  c.querySelectorAll("[data-al-at]").forEach((b) => b.onclick = () => { alLer(); const a = D2.atiradores.find((x) => x.id === b.dataset.alAt); AL.atiradorId = a.id; AL.atiradorNome = a.nome; render(); });
  if (q("#cl-al-at-x")) q("#cl-al-at-x").onclick = (e) => { e.preventDefault(); alLer(); AL.atiradorId = ""; AL.atiradorNome = ""; AL.busca = ""; render(); };
  if (q("#cl-al-ok")) q("#cl-al-ok").onclick = async () => {
    alLer(); if (!AL.armaId) { CLB.falha = "Escolha a arma."; render(); return; }
    if (!AL.atiradorId && AL.busca.trim().length < 3) { CLB.falha = "Informe o atirador."; render(); return; }
    let foto = null; try { foto = await clbArquivoDataUrl(q("#cl-vs-foto").files[0]); } catch (e) { CLB.falha = e.message; render(); return; }
    AL.enviando = true; CLB.falha = ""; render();
    const r = await clbApi("clube_aluguel_abrir", { clube_id: CLB.clubeId, arma_id: AL.armaId, atirador_id: AL.atiradorId || undefined, atirador_nome: AL.atiradorId ? undefined : AL.busca, vistoria: AL.vist, foto, valor: AL.valor === "" ? undefined : clbNum(AL.valor), forma_pagamento: AL.pagamento, comprovante: AL.comprovante || undefined, caixa: CLB.caixa });
    AL.enviando = false; if (!r.ok) { CLB.falha = r.erro; render(); return; }
    AL.passo = "lista"; CLB.msg = "Retirada registrada" + (r.atirador_nome ? " com " + r.atirador_nome : "") + "."; await clbCarregar();
  };
  c.querySelectorAll("[data-dv]").forEach((b) => b.onclick = () => { AL.devolver = b.dataset.dv; AL.vist = { funcionamento: true, sem_avarias: true, limpa: true, acessorios: true }; CLB.falha = ""; render(); });
  if (q("#cl-dv-ok")) q("#cl-dv-ok").onclick = async () => {
    alLer(); let foto = null; try { foto = await clbArquivoDataUrl(q("#cl-vd-foto").files[0]); } catch (e) { CLB.falha = e.message; render(); return; }
    AL.enviando = true; render(); const r = await clbApi("clube_aluguel_devolver", { clube_id: CLB.clubeId, id: AL.devolver, vistoria: AL.vist, foto }); AL.enviando = false;
    if (!r.ok) { CLB.falha = r.erro; render(); return; } AL.devolver = null; CLB.msg = r.avaria ? "Devolução registrada COM AVARIA. Registre a manutenção na aba Acervo." : "Devolução registrada."; await clbCarregar();
  };
  if (q("#cl-al-hist")) q("#cl-al-hist").onclick = async () => { const ate = clbHoje(), de = D2.papel === "gestor" ? clbDia(new Date(Date.now() - 30 * 864e5).toISOString()) : ate; const r = await clbApi("clube_alugueis", { clube_id: CLB.clubeId, de, ate }); if (r.ok) AL.hist = r.alugueis; else CLB.falha = r.erro; render(); };
  if (q("#cl-al-csv")) q("#cl-al-csv").onclick = () => { const arma = (id) => (D2.armas.find((x) => x.id === id) || {}).descricao || ""; clbBaixar("alugueis-" + clbHoje() + ".csv", [["Retirada", "Arma", "Atirador", "Devolução", "Vistoria saída", "Vistoria devolução", "Valor (R$)", "Pagamento", "Comprovante", "Caixa"]].concat(AL.hist.map((x) => [clbHora(x.retirada_em), arma(x.arma_id), x.atirador_nome || "", x.devolvido_em ? clbHora(x.devolvido_em) : "fora", clbVistResumo(x.vistoria_saida), clbVistResumo(x.vistoria_devolucao), clbN2(x.valor), x.forma_pagamento || "", x.comprovante ? "anexado" : "", x.caixa || ""]))); };
  c.querySelectorAll("[data-arq]").forEach((b) => b.onclick = async (e) => { e.preventDefault(); const w = window.open("", "_blank"); const r = await clbApi("clube_arquivo", { clube_id: CLB.clubeId, path: b.dataset.arq }); const u = r.link || r.url; if (r.ok && u && w) w.location = u; else if (w) w.close(); });
  // relatório de munição
  if (q("#cl-r-ok")) q("#cl-r-ok").onclick = async () => { const R = CLB.rel; R.de = q("#cl-r-de").value; R.ate = q("#cl-r-ate").value; R.gerando = true; CLB.falha = ""; render(); const r = await clbApi("clube_relatorio", { clube_id: CLB.clubeId, de: R.de, ate: R.ate }); R.gerando = false; if (r.ok) R.dados = r; else CLB.falha = r.erro; render(); };
  if (q("#cl-r-pdf")) q("#cl-r-pdf").onclick = () => clbRelPdf(CLB.rel.dados);
  if (q("#cl-r-csv")) q("#cl-r-csv").onclick = () => clbRelCsv(CLB.rel.dados);
  // equipe
  if (q("#cl-m-ok")) q("#cl-m-ok").onclick = async () => { const r = await clbApi("clube_membro_salvar", { clube_id: CLB.clubeId, whatsapp: q("#cl-m-wpp").value, papel: q("#cl-m-papel").value }); if (r.ok) { CLB.falha = ""; CLB.msg = r.nome + " incluído(a)."; } else CLB.falha = r.erro; await clbCarregar(); render(); };
  c.querySelectorAll("[data-rem]").forEach((b) => b.onclick = async () => { if (!confirm("Remover essa pessoa da equipe do clube?")) return; await clbApi("clube_membro_remover", { clube_id: CLB.clubeId, assinante_id: b.dataset.rem }); await clbCarregar(); });
}
