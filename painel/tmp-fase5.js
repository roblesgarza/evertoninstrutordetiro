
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
