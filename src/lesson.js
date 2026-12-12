const DEFAULT_LESSON_VIDEO_URL = "https://pub-ec394c5237fb4fbba01e24263afd7ee5.r2.dev/video/lesson.mp4";
const DEFAULT_LESSON_POSTER_URL = "/images/lesson-cover.png";

export function renderLessonPage({ videoUrl = "", posterUrl = "", sent = false, error = "", openConsultation = false, values = {} } = {}) {
  const lessonVideoUrl = safeMediaUrl(videoUrl) || DEFAULT_LESSON_VIDEO_URL;
  const lessonPosterUrl = safeMediaUrl(posterUrl) || DEFAULT_LESSON_POSTER_URL;
  return `<!doctype html>
<html lang="kk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Халал инвестицияға 5 қадам туралы тегін сабақ.">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <title>Тегін сабақ — Халал инвестицияға 5 қадам</title>
  <style>
    :root { --ink:#222822; --muted:#4f554f; --paper:#f7eee3; --surface:#fffaf2; --green:#064638; --green-deep:#003d31; --gold:#a47b08; --gold-light:#f6d879; --lime:#dff36d; --line:rgba(6,70,56,.16); --shadow:0 25px 70px rgba(0,61,49,.18); }
    * { box-sizing:border-box; }
    html, body { margin:0; min-height:100%; }
    body { color:var(--ink); background:radial-gradient(100% 72% at 8% 8%,rgba(255,255,255,.62),transparent 48%),radial-gradient(90% 70% at 100% 46%,rgba(255,255,255,.44),transparent 48%),var(--paper); font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
    body::before { content:""; position:fixed; inset:0; pointer-events:none; opacity:.32; background:radial-gradient(75% 60% at -8% 20%,transparent 62%,rgba(180,146,98,.12) 62.3%,transparent 62.8%),radial-gradient(76% 62% at 108% 78%,transparent 62%,rgba(180,146,98,.1) 62.3%,transparent 62.8%); z-index:0; }
    button, input, textarea { font:inherit; }
    .lesson { width:min(1180px,100%); height:100svh; min-height:620px; margin:0 auto; padding:10px clamp(16px,3vw,36px) 6px; display:flex; flex-direction:column; align-items:center; justify-content:space-between; gap:7px; position:relative; z-index:1; overflow:hidden; }
    .copy { width:100%; text-align:center; position:relative; z-index:1; }
    .author { display:flex; align-items:center; justify-content:center; gap:20px; min-height:28px; color:var(--green); font-size:clamp(16px,1.7vw,20px); font-weight:700; letter-spacing:-.03em; }
    .author::before,.author::after { content:""; width:48px; height:2px; border-radius:99px; background:var(--gold); }
    .eyebrow { display:inline-flex; align-items:center; justify-content:center; min-height:34px; margin-top:5px; padding:5px 28px; border:1.5px solid var(--gold); border-radius:999px; color:var(--green); background:linear-gradient(135deg,#ffeda9,var(--gold-light)); font-size:clamp(13px,1.05vw,15px); font-weight:900; letter-spacing:.09em; text-transform:uppercase; }
    h1 { max-width:1050px; margin:5px auto 4px; font-size:clamp(38px,calc(6.6vh - 2px),62px); line-height:.84; letter-spacing:-.06em; font-weight:900; font-style:italic; }
    h1 .title-green { display:block; color:var(--green); }
    h1 .title-gold { display:block; color:var(--gold); }
    .lead { max-width:900px; margin:10px auto 5px; color:#777b77; font-size:14px; line-height:1.3; font-weight:500; }
    .button { display:inline-flex; align-items:center; justify-content:center; border:0; border-radius:999px; min-height:58px; padding:16px 24px; color:#fff; background:var(--green); box-shadow:0 17px 42px rgba(22,63,49,.24); font-weight:850; line-height:1.15; text-align:center; cursor:pointer; transition:transform .2s ease,box-shadow .2s ease; }
    .button:hover { transform:translateY(-2px); box-shadow:0 21px 48px rgba(22,63,49,.3); }
    .video-column { width:min(780px,clamp(520px,calc(177.7svh - 660px),780px),100%); min-width:0; margin-bottom:5px; display:flex; align-items:center; justify-content:center; }
    .video-shell { width:100%; padding:8px; border-radius:24px; background:#08281f; box-shadow:var(--shadow); position:relative; overflow:hidden; }
    .video-label { position:absolute; left:30px; top:30px; z-index:2; padding:9px 13px; border-radius:999px; color:#fff; background:rgba(8,23,18,.74); backdrop-filter:blur(12px); font-size:12px; font-weight:900; letter-spacing:.1em; }
    .video-shell video, .video-shell iframe { width:100%; aspect-ratio:16/9; display:block; border:0; border-radius:17px; background:#06100c; }
    .custom-video { width:100%; aspect-ratio:16/9; position:relative; overflow:hidden; border-radius:17px; background:#06100c; }
    .custom-video video { width:100%; height:100%; aspect-ratio:auto; object-fit:cover; }
    .video-play { position:absolute; inset:0; z-index:3; width:100%; border:0; display:grid; place-items:center; color:var(--green-deep); background:transparent; cursor:pointer; }
    .video-play::before { content:""; position:absolute; inset:0; background:linear-gradient(180deg,rgba(0,0,0,.04),rgba(0,0,0,.17)); transition:opacity .2s ease; }
    .video-play:hover::before { opacity:.72; }
    .video-play-icon { width:clamp(68px,9vw,92px); height:clamp(68px,9vw,92px); position:relative; display:grid; place-items:center; border:1px solid rgba(255,255,255,.58); border-radius:50%; color:var(--green-deep); background:linear-gradient(135deg,#ffeda9,var(--gold-light)); box-shadow:0 18px 46px rgba(0,0,0,.32); transition:transform .2s ease,box-shadow .2s ease; }
    .video-play:hover .video-play-icon { transform:scale(1.06); box-shadow:0 22px 56px rgba(0,0,0,.4); }
    .video-play-icon svg { width:34%; height:34%; margin-left:2%; fill:currentColor; }
    .custom-video.is-playing .video-play { display:none; }
    .video-empty { width:100%; aspect-ratio:16/9; border-radius:17px; display:grid; place-items:center; color:#fff; background:radial-gradient(circle at center,#265241,#06100c 70%); }
    .video-empty span { width:96px; height:96px; border-radius:50%; display:grid; place-items:center; background:var(--lime); color:var(--green); font-size:35px; padding-left:6px; }
    .cta-panel { width:100%; min-height:82px; padding:10px clamp(22px,4vw,52px); border-radius:22px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; color:#fff; background:linear-gradient(135deg,var(--green-deep),#00624d); box-shadow:0 18px 48px rgba(0,61,49,.2); }
    .cta-panel .button { min-width:min(420px,100%); min-height:44px; padding:9px 22px; color:#10261f; background:linear-gradient(135deg,#ffeda9,var(--gold-light)); box-shadow:0 12px 32px rgba(246,216,121,.28); font-size:clamp(15px,1.3vw,19px); }
    .cta-panel .button:hover { box-shadow:0 17px 40px rgba(246,216,121,.38); }
    .duration { margin:0; color:rgba(255,255,255,.82); font-size:clamp(14px,1.15vw,17px); font-weight:400; }
    .risk { width:100%; display:flex; justify-content:center; gap:7px; color:var(--muted); font-size:12px; line-height:1.15; text-align:center; }
    .risk strong { color:var(--ink); }
    dialog { width:min(620px,calc(100% - 28px)); max-height:min(880px,calc(100svh - 28px)); padding:0; border:0; border-radius:28px; color:var(--ink); background:var(--surface); box-shadow:0 36px 110px rgba(5,27,19,.34); overflow:hidden; }
    dialog::backdrop { background:rgba(7,24,18,.64); backdrop-filter:blur(10px); }
    .modal-scroll { max-height:min(880px,calc(100svh - 28px)); overflow-y:auto; padding:clamp(28px,5vw,54px); }
    .close { position:absolute; right:18px; top:18px; width:42px; height:42px; border:1px solid var(--line); border-radius:50%; color:var(--ink); background:rgba(255,255,255,.82); font-size:23px; line-height:1; cursor:pointer; z-index:2; }
    .modal-title { max-width:520px; margin:0 48px 16px 0; font-size:clamp(27px,3.4vw,38px); line-height:1.02; letter-spacing:-.045em; }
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
    .radio-option input { flex:0 0 auto; margin-top:4px; accent-color:var(--green); }
    .other-input { margin-top:10px; }
    .submit { width:100%; }
    .hp { position:absolute; left:-9999px; width:1px; height:1px; overflow:hidden; }
    .success { text-align:center; padding:64px 20px; }
    .success-mark { width:78px; height:78px; margin:0 auto 22px; border-radius:50%; display:grid; place-items:center; color:var(--green); background:var(--lime); font-size:36px; font-weight:900; }
    .success h2 { margin:0; font-size:34px; letter-spacing:-.04em; }
    @media (min-width:781px) and (max-height:700px) { .lesson { min-height:560px; padding-top:5px; gap:4px; } .author { min-height:23px; font-size:19px; } .eyebrow { min-height:29px; margin-top:2px; padding:3px 20px; } h1 { margin:3px auto; font-size:clamp(34px,calc(6.2vh - 2px),43px); } .lead { font-size:11px; } .video-column { width:min(620px,clamp(480px,calc(177.7svh - 620px),620px),100%); } .cta-panel { min-height:70px; padding:6px 20px; } .cta-panel .button { min-height:40px; padding:7px 18px; } }
    @media (max-width:780px) { html,body { overflow:auto; } .lesson { min-height:100svh; height:auto; overflow:visible; padding:18px 14px 14px; gap:15px; } .author { font-size:22px; } .author::before,.author::after { width:30px; } h1 { max-width:680px; margin-top:2px; font-size:clamp(36px,11vw,56px); } .lead { max-width:620px; font-size:11px; } .lead br { display:none; } .video-column { width:100%; } .cta-panel { border-radius:22px; } }
    @media (max-width:520px) { .eyebrow { min-height:38px; padding:7px 18px; } h1 { font-size:36px; } .button { width:100%; } .video-shell { padding:7px; border-radius:22px; } .video-shell video,.video-shell iframe,.video-empty { border-radius:16px; } .video-label { left:18px; top:18px; } .cta-panel { min-height:104px; padding:16px; } .risk { display:grid; gap:2px; } .modal-scroll { padding:28px 20px; } }
    @media (prefers-reduced-motion:reduce) { * { transition:none!important; } }
  </style>
</head>
<body>
  <main class="lesson">
    <section class="copy">
      <div class="author">Асқат Құрал</div>
      <div class="eyebrow">Тегін сабақ · 30 минут</div>
      <h1><span class="title-green">Халал инвестицияның</span><span class="title-gold">5 қадамы</span></h1>
      <p class="lead">Қалай 500 000 теңгемен бастап, халал акциялар арқылы ұзақ<br>мерзімде пассивті табысқа шығуға болады?</p>
    </section>
    <section class="video-column" aria-label="Сабақ видеосы">
      <div class="video-shell"><div class="video-label">Сабақ видеосы</div>${renderVideo(lessonVideoUrl, lessonPosterUrl)}</div>
    </section>
    <section class="cta-panel" aria-label="Тегін талдауға жазылу">
      <button class="button" type="button" data-open-consultation>Тегін талдауға жазылу</button>
      <p class="duration">30–40 минут · Онлайн</p>
    </section>
    <footer class="risk"><strong>Инвестицияда шығын тәуекелі бар.</strong><span>Табысқа кепілдік берілмейді.</span></footer>
  </main>
  <dialog id="consultationDialog"${error || sent || openConsultation ? " data-auto-open" : ""}>
    <button class="close" type="button" data-close-consultation aria-label="Жабу">×</button>
    <div class="modal-scroll">${sent ? renderSuccess() : renderForm(error, values)}</div>
  </dialog>
  <script>
    const dialog = document.getElementById('consultationDialog');
    const setConsultationUrl = (open) => {
      const url = new URL(window.location.href);
      if (open) url.searchParams.set('consultation', '1');
      else url.searchParams.delete('consultation');
      history.replaceState({}, '', url.pathname + url.search + url.hash);
    };
    const openDialog = () => { dialog.showModal(); setConsultationUrl(true); };
    const closeDialog = () => { dialog.close(); setConsultationUrl(false); };
    document.querySelectorAll('[data-open-consultation]').forEach((button) => button.addEventListener('click', openDialog));
    document.querySelectorAll('[data-close-consultation]').forEach((button) => button.addEventListener('click', closeDialog));
    document.querySelectorAll('[data-video-player]').forEach((player) => {
      const video = player.querySelector('video');
      const playButton = player.querySelector('[data-video-play]');
      if (!video || !playButton) return;
      playButton.addEventListener('click', async () => {
        video.muted = false;
        video.controls = true;
        try {
          await video.play();
          player.classList.add('is-playing');
        } catch {
          video.controls = true;
        }
      });
      video.addEventListener('ended', () => {
        video.currentTime = 0;
        video.controls = false;
        player.classList.remove('is-playing');
      });
    });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });
    if (dialog.hasAttribute('data-auto-open')) dialog.showModal();
  </script>
</body>
</html>`;
}

function renderForm(error, values) {
  return `<h2 class="modal-title">Асқат Құралдың 30-40 минуттық тегін разборына жазылу</h2>
    <p class="modal-intro">Анкетада 7 сұрақ бар, барлық сұраққа жауап толтыру шамамен 1-2 минут уақыт алады. Тегін созвонда жеке менімен көрісіп - инвестиция стратегиясыңызға разбор жасаймыз. Адамдарды анкета арқылы іріктеп аламын. Және менімен ұзақ мерзімді жұмыс жайында айтып беремін. Көріскенше!</p>
    ${error ? `<div class="form-error">${esc(error)}</div>` : ""}
    <form method="post" action="/consultation">
      <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <input type="hidden" name="telegramId" value="${esc(values.telegramId || "")}">
      <input type="hidden" name="campaignId" value="${esc(values.campaignId || "")}">
      <fieldset><label class="field-label" for="name">1. Аты-жөніңіз</label><input class="text-input" id="name" name="name" value="${esc(values.name || "")}" placeholder="Аты-жөніңізді жазыңыз" autocomplete="name" maxlength="80" required></fieldset>
      <fieldset><label class="field-label" for="contact">2. WhatsApp нөміріңіз</label><input class="text-input" id="contact" name="contact" value="${esc(values.contact || "")}" placeholder="+7 ___ ___ __ __" autocomplete="tel" inputmode="tel" maxlength="24" required></fieldset>
      <fieldset><label class="field-label" for="occupation">3. Немен айналысасыз?</label><input class="text-input" id="occupation" name="occupation" value="${esc(values.occupation || "")}" placeholder="Жалдамалы жұмыс, жеке кәсіп, фриланс және т.б." maxlength="120" required></fieldset>
      <fieldset><legend>4. Ай сайынғы табысыңыз қанша?</legend><div class="radio-list">
        ${radioOption("income", "under_500k", "500 000 теңгеге дейін", values.income)}
        ${radioOption("income", "500k_1m", "500 000 – 1 000 000 теңге", values.income)}
        ${radioOption("income", "1m_2m", "1 000 000 – 2 000 000 теңге", values.income)}
        ${radioOption("income", "over_2m", "2 000 000 теңгеден жоғары", values.income)}
      </div></fieldset>
      <fieldset><legend>5. Қазіргі жинағыңыз қанша?</legend><div class="radio-list">
        ${radioOption("savings", "under_500k", "500 000 теңгеге дейін", values.savings)}
        ${radioOption("savings", "500k_1m", "500 000 – 1 000 000 теңге", values.savings)}
        ${radioOption("savings", "1m_2m", "1 000 000 – 2 000 000 теңге", values.savings)}
        ${radioOption("savings", "over_2m", "2 000 000 теңгеден жоғары", values.savings)}
      </div></fieldset>
      <fieldset><label class="field-label" for="request">6. Инвестиция бойынша разборға запросыңыз қандай?</label><textarea class="text-input" id="request" name="request" rows="4" placeholder="Сұрағыңызды немесе жағдайыңызды қысқаша жазыңыз" maxlength="500" required>${esc(values.request || "")}</textarea></fieldset>
      <fieldset><legend>7. Қай қаладан боласыз?</legend><div class="radio-list">
        ${radioOption("city", "astana", "Астана", values.cityCode || values.city)}
        ${radioOption("city", "other", "Басқа қала", values.cityCode || values.city)}
      </div></fieldset>
      <button class="button submit" type="submit">Жеке разборға өтінім қалдыру</button>
    </form>`;
}

function renderSuccess() { return `<div class="success"><div class="success-mark">✓</div><h2>Өтінім қабылданды</h2></div>`; }
function radioOption(name, value, label, selected) { return `<label class="radio-option"><input type="radio" name="${name}" value="${value}"${String(value) === String(selected || "") ? " checked" : ""} required><span>${esc(label)}</span></label>`; }
function checkboxOption(name, value, label, selected) { const selectedValues = Array.isArray(selected) ? selected : []; return `<label class="radio-option"><input type="checkbox" name="${name}" value="${value}"${selectedValues.includes(value) ? " checked" : ""}><span>${esc(label)}</span></label>`; }

function renderVideo(videoUrl, posterUrl) {
  const url = safeMediaUrl(videoUrl);
  if (!url) return `<div class="video-empty"><span>▶</span></div>`;
  const youtubeId = youtubeVideoId(url);
  if (youtubeId) return `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}" title="Халал инвестицияға 5 қадам" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  const vimeoUrl = vimeoEmbedUrl(url);
  if (vimeoUrl) return `<iframe src="${esc(vimeoUrl)}" title="3-нұсқа" allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  const poster = safeMediaUrl(posterUrl);
  return `<div class="custom-video" data-video-player><video controlslist="nodownload noremoteplayback" disablepictureinpicture playsinline preload="metadata" oncontextmenu="return false"${poster ? ` poster="${esc(poster)}"` : ""}><source src="${esc(url)}" type="video/mp4">Браузеріңіз видеоны қолдамайды.</video><button class="video-play" type="button" data-video-play aria-label="Сабақ видеосын ойнату"><span class="video-play-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.3v13.4c0 .8.9 1.3 1.6.8l10-6.7a1 1 0 0 0 0-1.6l-10-6.7A1 1 0 0 0 8 5.3Z"/></svg></span></button></div>`;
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
