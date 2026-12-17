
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
