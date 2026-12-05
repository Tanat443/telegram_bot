const DEFAULT_LESSON_VIDEO_URL = "https://player.vimeo.com/video/1252811020?h=1489c9402e&autopause=0&player_id=0&app_id=58479&autoplay=1&muted=1";

export function renderLessonPage({ videoUrl = "", posterUrl = "", sent = false, error = "", values = {} } = {}) {
  const lessonVideoUrl = safeMediaUrl(videoUrl) || DEFAULT_LESSON_VIDEO_URL;
  return `<!doctype html>
<html lang="kk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Халал инвестицияға 5 қадам туралы тегін сабақ.">
  <title>Тегін сабақ — Халал инвестицияға 5 қадам</title>
  <style>
    :root { --ink:#11231c; --muted:#66716c; --paper:#f2efe6; --surface:#fffdf7; --green:#163f31; --lime:#dff36d; --orange:#ef865d; --line:rgba(17,35,28,.14); --shadow:0 30px 90px rgba(18,52,40,.16); }
    * { box-sizing:border-box; }
    html, body { margin:0; min-height:100%; }
    body { color:var(--ink); background:radial-gradient(circle at 85% 5%,rgba(223,243,109,.45),transparent 31rem),radial-gradient(circle at 0 100%,rgba(239,134,93,.16),transparent 28rem),var(--paper); font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
    body::before { content:""; position:fixed; inset:0; pointer-events:none; opacity:.18; background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.12'/%3E%3C/svg%3E"); z-index:20; }
    button, input { font:inherit; }
    .lesson { width:min(1180px,100%); min-height:100svh; margin:0 auto; padding:clamp(18px,2.3vw,34px) clamp(16px,3vw,36px) 18px; display:flex; flex-direction:column; align-items:center; gap:clamp(14px,2vh,22px); position:relative; }
    .copy { width:100%; text-align:center; position:relative; z-index:1; }
    .eyebrow { display:inline-flex; align-items:center; justify-content:center; min-height:42px; padding:9px 24px; border:1px solid rgba(22,63,49,.36); border-radius:999px; color:var(--green); background:rgba(255,253,247,.52); font-size:clamp(13px,1.1vw,16px); font-weight:900; letter-spacing:.14em; text-transform:uppercase; }
    h1 { max-width:1050px; margin:clamp(13px,1.7vh,22px) auto 10px; font-size:clamp(42px,4.8vw,70px); line-height:.94; letter-spacing:-.06em; font-weight:880; }
    h1 span { color:var(--green); }
    .lead { max-width:900px; margin:0 auto; color:var(--muted); font-size:clamp(16px,1.45vw,22px); line-height:1.35; font-weight:650; }
    .button { border:0; border-radius:999px; min-height:58px; padding:16px 24px; color:#fff; background:var(--green); box-shadow:0 17px 42px rgba(22,63,49,.24); font-weight:850; cursor:pointer; transition:transform .2s ease,box-shadow .2s ease; }
    .button:hover { transform:translateY(-2px); box-shadow:0 21px 48px rgba(22,63,49,.3); }
    .video-column { width:min(920px,calc(177.7svh - 613px),100%); min-width:0; display:flex; align-items:center; justify-content:center; }
    .video-shell { width:100%; padding:12px; border-radius:34px; background:#081712; box-shadow:var(--shadow); position:relative; overflow:hidden; }
    .video-label { position:absolute; left:30px; top:30px; z-index:2; padding:9px 13px; border-radius:999px; color:#fff; background:rgba(8,23,18,.74); backdrop-filter:blur(12px); font-size:12px; font-weight:900; letter-spacing:.1em; }
    .video-shell video, .video-shell iframe { width:100%; aspect-ratio:16/9; display:block; border:0; border-radius:24px; background:#06100c; }
    .video-empty { width:100%; aspect-ratio:16/9; border-radius:24px; display:grid; place-items:center; color:#fff; background:radial-gradient(circle at center,#265241,#06100c 70%); }
    .video-empty span { width:96px; height:96px; border-radius:50%; display:grid; place-items:center; background:var(--lime); color:var(--green); font-size:35px; padding-left:6px; }
    .cta-panel { width:100%; min-height:112px; padding:20px clamp(22px,4vw,52px); border-radius:28px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; color:#fff; background:linear-gradient(135deg,#123f30,#075943); box-shadow:0 24px 60px rgba(18,63,48,.2); }
    .cta-panel .button { min-width:min(460px,100%); color:var(--green); background:linear-gradient(135deg,#effc9d,var(--lime)); box-shadow:0 16px 38px rgba(223,243,109,.18); font-size:clamp(16px,1.4vw,20px); }
    .cta-panel .button:hover { box-shadow:0 20px 45px rgba(223,243,109,.26); }
    .duration { margin:0; color:rgba(255,255,255,.82); font-size:clamp(14px,1.15vw,17px); font-weight:750; }
    .risk { width:100%; display:flex; justify-content:center; gap:7px; color:var(--muted); font-size:12px; text-align:center; }
    .risk strong { color:var(--ink); }
    dialog { width:min(760px,calc(100% - 28px)); max-height:min(880px,calc(100svh - 28px)); padding:0; border:0; border-radius:28px; color:var(--ink); background:var(--surface); box-shadow:0 36px 110px rgba(5,27,19,.34); overflow:hidden; }
    dialog::backdrop { background:rgba(7,24,18,.64); backdrop-filter:blur(10px); }
    .modal-scroll { max-height:min(880px,calc(100svh - 28px)); overflow-y:auto; padding:clamp(28px,5vw,54px); }
    .close { position:absolute; right:18px; top:18px; width:42px; height:42px; border:1px solid var(--line); border-radius:50%; color:var(--ink); background:rgba(255,255,255,.82); font-size:23px; line-height:1; cursor:pointer; z-index:2; }
    .modal-title { max-width:620px; margin:0 48px 16px 0; font-size:clamp(29px,4vw,46px); line-height:.98; letter-spacing:-.05em; }
    .modal-intro { max-width:650px; margin:8px 0; color:var(--muted); font-size:16px; line-height:1.5; }
    .form-error { margin:20px 0; padding:13px 15px; border-radius:13px; color:#812c2c; background:#fde7df; font-weight:700; }
    form { margin-top:30px; }
    fieldset { margin:0 0 24px; padding:0; border:0; }
    legend, .field-label { display:block; width:100%; margin-bottom:10px; font-size:15px; font-weight:850; }
    .text-input { width:100%; min-height:54px; border:1px solid var(--line); border-radius:14px; color:var(--ink); background:#fff; padding:14px 16px; outline:0; }
    .text-input:focus { border-color:var(--green); box-shadow:0 0 0 3px rgba(22,63,49,.1); }
    .radio-list { display:grid; gap:9px; }
    .radio-option { display:flex; align-items:flex-start; gap:12px; padding:13px 15px; border:1px solid var(--line); border-radius:14px; background:#fff; cursor:pointer; }
    .radio-option:has(input:checked) { border-color:var(--green); background:#edf2e7; box-shadow:inset 0 0 0 1px var(--green); }
    .radio-option input { margin-top:4px; accent-color:var(--green); }
    .submit { width:100%; }
    .hp { position:absolute; left:-9999px; width:1px; height:1px; overflow:hidden; }
    .success { text-align:center; padding:64px 20px; }
    .success-mark { width:78px; height:78px; margin:0 auto 22px; border-radius:50%; display:grid; place-items:center; color:var(--green); background:var(--lime); font-size:36px; font-weight:900; }
    .success h2 { margin:0; font-size:34px; letter-spacing:-.04em; }
    @media (min-width:781px) and (max-height:820px) {
      html, body { overflow:hidden; }
      .lesson { height:100svh; min-height:0; padding:14px 28px 10px; gap:10px; }
      .eyebrow { min-height:36px; padding:6px 20px; }
      h1 { margin:8px auto 6px; font-size:clamp(36px,4vw,54px); }
      .lead { font-size:clamp(14px,1.1vw,17px); }
      .video-column { width:min(760px,calc(177.7svh - 506px),100%); }
      .video-shell { padding:8px; border-radius:26px; }
      .video-shell video,.video-shell iframe,.video-empty { border-radius:19px; }
      .cta-panel { min-height:88px; padding:12px 24px; gap:5px; }
      .cta-panel .button { min-height:46px; padding:10px 20px; }
    }
    @media (max-width:780px) { .lesson { min-height:100svh; height:auto; overflow:visible; padding:20px 14px 14px; gap:16px; } h1 { max-width:680px; font-size:clamp(38px,11vw,58px); } .lead { max-width:620px; font-size:16px; } .lead br { display:none; } .video-column { width:100%; } .cta-panel { border-radius:22px; } }
    @media (max-width:520px) { .eyebrow { min-height:38px; padding:7px 18px; } h1 { font-size:38px; } .button { width:100%; } .video-shell { padding:7px; border-radius:22px; } .video-shell video,.video-shell iframe,.video-empty { border-radius:16px; } .video-label { left:18px; top:18px; } .cta-panel { min-height:104px; padding:16px; } .risk { display:grid; gap:2px; } .modal-scroll { padding:28px 20px; } }
    @media (prefers-reduced-motion:reduce) { * { transition:none!important; } }
  </style>
</head>
<body>
  <main class="lesson">
    <section class="copy">
      <div class="eyebrow">Тегін сабақ</div>
      <h1>Алғашқы акцияңды алмас бұрын: <span>халал инвестицияға 5 қадам</span></h1>
      <p class="lead">Қалай 500 000 теңгемен бастап, халал акциялар арқылы ұзақ<br>мерзімде пассивті табысқа шуғуға болады?</p>
    </section>
    <section class="video-column" aria-label="Сабақ видеосы">
      <div class="video-shell"><div class="video-label">Сабақ видеосы</div>${renderVideo(lessonVideoUrl, posterUrl)}</div>
    </section>
    <section class="cta-panel" aria-label="Тегін консультацияға жазылу">
      <button class="button" type="button" data-open-consultation>Тегін консультацияға жазылу</button>
      <p class="duration">30–40 минут · Онлайн</p>
    </section>
    <footer class="risk"><strong>Инвестицияда шығын тәуекелі бар.</strong><span>Табысқа кепілдік берілмейді.</span></footer>
  </main>
  <dialog id="consultationDialog"${error || sent ? " data-auto-open" : ""}>
    <button class="close" type="button" data-close-consultation aria-label="Жабу">×</button>
    <div class="modal-scroll">${sent ? renderSuccess() : renderForm(error, values)}</div>
  </dialog>
  <script>
    const dialog = document.getElementById('consultationDialog');
    document.querySelectorAll('[data-open-consultation]').forEach((button) => button.addEventListener('click', () => dialog.showModal()));
    document.querySelectorAll('[data-close-consultation]').forEach((button) => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    if (dialog.hasAttribute('data-auto-open')) dialog.showModal();
  </script>
</body>
</html>`;
}

function renderForm(error, values) {
  return `<h2 class="modal-title">Халал инвестицияны неден бастау керегін бірге анықтайық</h2>
    <p class="modal-intro">Асқат Құралмен тегін консультацияға қатысу үшін қысқа сауалнаманы толтыр.</p>
    <p class="modal-intro">Мақсатыңды, тәжірибеңді және саған кедергі болып тұрған сұрақтарды талқылаймыз.</p>
    ${error ? `<div class="form-error">${esc(error)}</div>` : ""}
    <form method="post" action="/lesson/consultation">
      <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <fieldset><label class="field-label" for="name">1. Атың</label><input class="text-input" id="name" name="name" value="${esc(values.name || "")}" placeholder="Атыңды жаз" autocomplete="name" maxlength="80" required></fieldset>
      <fieldset><label class="field-label" for="contact">2. WhatsApp нөмірің</label><input class="text-input" id="contact" name="contact" value="${esc(values.contact || "")}" placeholder="+7 ___ ___ __ __" autocomplete="tel" inputmode="tel" maxlength="24" required></fieldset>
      <fieldset><legend>3. Инвестициядағы тәжірибең қандай?</legend><div class="radio-list">
        ${radioOption("experience", "none", "Әлі бастаған жоқпын", values.experience)}
        ${radioOption("experience", "account", "Брокерлік шотым бар, бірақ неден бастарымды білмеймін", values.experience)}
        ${radioOption("experience", "tried", "Инвестиция жасап көрдім, нақты жүйем жоқ", values.experience)}
        ${radioOption("experience", "portfolio", "Портфелім бар, білімімді тереңдеткім келеді", values.experience)}
      </div></fieldset>
      <fieldset><legend>4. Инвестиция арқылы қандай мақсатқа жеткің келеді?</legend><div class="radio-list">
        ${radioOption("goal", "capital", "Өзіме немесе балама ұзақ мерзімге капитал жинау", values.goal)}
        ${radioOption("goal", "halal", "Жинағымды халал жолмен инвестициялау", values.goal)}
        ${radioOption("goal", "income", "Қосымша табыс мүмкіндіктерін зерттеу", values.goal)}
        ${radioOption("goal", "manage", "Қазіргі портфелімді басқаруды үйрену", values.goal)}
      </div></fieldset>
      <button class="button submit" type="submit">Тегін консультацияға жазылу</button>
    </form>`;
}

function renderSuccess() { return `<div class="success"><div class="success-mark">✓</div><h2>Өтінім қабылданды</h2></div>`; }
function radioOption(name, value, label, selected) { return `<label class="radio-option"><input type="radio" name="${name}" value="${value}"${String(value) === String(selected || "") ? " checked" : ""} required><span>${esc(label)}</span></label>`; }

function renderVideo(videoUrl, posterUrl) {
  const url = safeMediaUrl(videoUrl);
  if (!url) return `<div class="video-empty"><span>▶</span></div>`;
  const youtubeId = youtubeVideoId(url);
  if (youtubeId) return `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}" title="Халал инвестицияға 5 қадам" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  const vimeoUrl = vimeoEmbedUrl(url);
  if (vimeoUrl) return `<iframe src="${esc(vimeoUrl)}" title="3-нұсқа" allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  const poster = safeMediaUrl(posterUrl);
  return `<video controls playsinline preload="metadata"${poster ? ` poster="${esc(poster)}"` : ""}><source src="${esc(url)}">Браузеріңіз видеоны қолдамайды.</video>`;
}

function youtubeVideoId(value) {
  try { const url = new URL(value); if (url.hostname === "youtu.be") return url.pathname.slice(1).split("/")[0]; if (url.hostname.endsWith("youtube.com")) { if (url.pathname === "/watch") return url.searchParams.get("v") || ""; if (url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2] || ""; } } catch { return ""; }
  return "";
}
function vimeoEmbedUrl(value) {
  try {
    const url = new URL(value);
    const isPlayer = url.hostname === "player.vimeo.com" && url.pathname.startsWith("/video/");
    const isPublic = /(^|\.)vimeo\.com$/.test(url.hostname) && /^\/\d+/.test(url.pathname);
    if (!isPlayer && !isPublic) return "";
    const videoId = isPlayer ? url.pathname.split("/")[2] : url.pathname.split("/")[1];
    if (!/^\d+$/.test(videoId || "")) return "";
    const embed = isPlayer ? url : new URL(`https://player.vimeo.com/video/${videoId}`);
    embed.searchParams.set("autoplay", "1");
    embed.searchParams.set("muted", "1");
    embed.searchParams.set("autopause", "0");
    embed.searchParams.set("playsinline", "1");
    embed.searchParams.set("title", "0");
    embed.searchParams.set("byline", "0");
    embed.searchParams.set("portrait", "0");
    return embed.toString();
  } catch {
    return "";
  }
}
function safeMediaUrl(value) { const url = String(value || "").trim(); return /^https?:\/\//i.test(url) || url.startsWith("/") ? url : ""; }
function esc(value) { return String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"); }
