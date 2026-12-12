/* Radio Rx station script: player, study timer, ambient mixer, exam countdown, Pager Pete. */
{
  const C = window.RX_CONFIG || {};
  const TIPS = window.RX_TIPS && window.RX_TIPS.length ? window.RX_TIPS : ['Beep beep. Welcome to Radio Rx.'];
  const root = document.documentElement;
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const S = {
    preset: store.get('rx-preset', 25), mode: 'focus', left: 0, running: false, focusMode: false, tip: 0,
    mix: store.get('rx-mix', { rain: 40, cafe: 0, hum: 15, fire: 25 }),
    exams: store.get('rx-exams', []),
    live: !!C.djLive,
    np: { title: 'Radio Rx', artist: 'Live 24/7', next: 'More music', listeners: '—', history: [] }
  };
  const LABELS = { rain: 'Rain on the window', cafe: 'Hospital cafeteria', hum: 'Quiet ward hum', fire: 'Fireplace crackle' };
  const total = (m) => (m === 'focus' ? S.preset * 60 : (S.preset === 45 ? 15 : 5) * 60);
  S.left = total('focus');

  /* ---------- links ---------- */
  $$('a[href="[DISCORD INVITE]"]').forEach((a) => { a.href = C.discordUrl || '#join'; if (C.discordUrl) { a.target = '_blank'; a.rel = 'noopener'; } });
  $$('a[href="[BUY ME A COFFEE LINK]"]').forEach((a) => { a.href = C.coffeeUrl || '#join'; if (C.coffeeUrl) { a.target = '_blank'; a.rel = 'noopener'; } });

  /* ---------- placeholder text ([Song title] etc.) ---------- */
  const slots = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let histIdx = 0;
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.parentElement && n.parentElement.closest('template')) continue;
    if (/\[(Song title|Artist|#|Next song|Day|Time|crew hours|Song)\]/i.test(n.nodeValue)) {
      const slot = { node: n, tpl: n.nodeValue, h: null };
      if (n.nodeValue.includes('[Song]')) slot.h = histIdx++;
      slots.push(slot);
    }
  }
  function fillSlots() {
    slots.forEach((sl) => {
      let t = sl.tpl;
      if (sl.h !== null) {
        const h = S.np.history[sl.h];
        t = t.replace('[Song]', h ? h.title : '—').replace('[Artist]', h ? h.artist : '—');
      }
      t = t.replace(/\[Song title\]/g, S.np.title).replace(/\[SONG TITLE\]/g, S.np.title.toUpperCase())
        .replace(/\[Artist\]/g, S.np.artist).replace(/\[ARTIST\]/g, S.np.artist.toUpperCase())
        .replace(/\[Next song\]/g, S.np.next).replace(/\[#\]/g, S.np.listeners)
        .replace(/\[crew hours\]/g, C.crewHours || 'so many')
        .replace(/\[Day\]/g, (C.nextShow && C.nextShow.day) || 'soon').replace(/\[DAY\]/g, ((C.nextShow && C.nextShow.day) || 'soon').toUpperCase())
        .replace(/\[Time\]/g, (C.nextShow && C.nextShow.time) || '').replace(/\[TIME\]/g, ((C.nextShow && C.nextShow.time) || '').toUpperCase());
      sl.node.nodeValue = t;
    });
  }

  /* ---------- conditional blocks ---------- */
  function conds() {
    return { notFocus: !S.focusMode, djLive: S.live, djAway: !S.live, noExams: S.exams.length === 0 };
  }

  /* ---------- render ---------- */
  function render() {
    const m = String(Math.floor(S.left / 60)).padStart(2, '0');
    const sec = String(S.left % 60).padStart(2, '0');
    const focus = S.mode === 'focus';
    const text = {
      time: m + ':' + sec,
      status: focus ? (S.running ? 'Focus block · lofi on' : 'Ready when you are') : 'Break · stretch, hydrate, upbeat songs on',
      toggleLabel: S.running ? 'Pause' : 'Start',
      focusLabel: S.focusMode ? 'Exit focus mode' : 'Focus mode',
      focusTab: 'Focus ' + S.preset,
      breakTab: 'Break ' + (S.preset === 45 ? 15 : 5),
      presetLabel: S.preset === 45 ? 'Back to 25 / 5' : 'Try 45 / 15',
      peteTip: S.note || TIPS[S.tip % TIPS.length]
    };
    $$('[data-text]').forEach((el) => { const v = text[el.dataset.text]; if (v !== undefined && el.textContent !== v) el.textContent = v; });
    root.style.setProperty('--pct', Math.round((1 - S.left / total(S.mode)) * 100));
    const cs = getComputedStyle(root);
    const sel = cs.getPropertyValue('--rx-sel').trim() || 'rgba(255,255,255,0.18)';
    const fm = cs.getPropertyValue('--rx-fm').trim() || sel;
    root.style.setProperty('--focusBg', focus ? sel : 'transparent');
    root.style.setProperty('--breakBg', focus ? 'transparent' : sel);
    root.style.setProperty('--focusModeBg', S.focusMode ? fm : 'transparent');
    const c = conds();
    $$('[data-if]').forEach((el) => { el.style.display = c[el.dataset.if] ? 'contents' : 'none'; });
    if (typeof updatePip === 'function' && (pipDoc || pipCanvas)) updatePip();
    document.title = S.running ? text.time + ' · Radio Rx' : document.title.replace(/^\d\d:\d\d · /, '');
  }

  function renderExams() {
    const host = document.querySelector('[data-for="examItems"]');
    const tpl = document.querySelector('template[data-tpl="examItems"]');
    if (!host || !tpl) return;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    host.innerHTML = S.exams.map((ex, i) => {
      const [y, mo, d] = ex.date.split('-').map(Number);
      const days = Math.round((new Date(y, mo - 1, d) - today) / 86400000);
      const label = days > 1 ? days + ' days' : days === 1 ? '1 day' : days === 0 ? 'Today' : 'Done';
      return tpl.innerHTML.replace(/__DAYS__/g, esc(label)).replace(/__NAME__/g, esc(ex.name)).replace(/__IDX__/g, i);
    }).join('');
    render();
  }

  function renderMix() {
    const host = document.querySelector('[data-for="mixItems"]');
    const tpl = document.querySelector('template[data-tpl="mixItems"]');
    if (!host || !tpl) return;
    host.innerHTML = Object.keys(LABELS).map((k) =>
      tpl.innerHTML.replace(/__ID__/g, k).replace(/__LABEL__/g, LABELS[k]).replace(/__VAL__/g, S.mix[k])).join('');
    Array.from(host.children).forEach((el, i) => el.style.setProperty('--v', S.mix[Object.keys(LABELS)[i]]));
  }

  /* ---------- ambient audio ---------- */
  const amb = {};
  function setAmbient(k, v) {
    const src = C.ambient && C.ambient[k];
    if (!src) return;
    if (!amb[k]) { amb[k] = new Audio(src); amb[k].loop = true; }
    amb[k].volume = v / 100;
    if (v > 0 && amb[k].paused) amb[k].play().catch(() => {});
    if (v === 0) amb[k].pause();
  }

  /* ---------- timer ---------- */
  let timer = null;
  function stop() { if (timer) { clearInterval(timer); timer = null; } S.running = false; }
  function setMode(mode) { stop(); S.mode = mode; S.left = total(mode); render(); }
  function tick() {
    if (S.left > 1) { S.left -= 1; render(); return; }
    S.mode = S.mode === 'focus' ? 'break' : 'focus';
    S.left = total(S.mode);
    S.tip = (S.tip + 1) % TIPS.length;
    render();
  }

  /* ---------- player ---------- */
  const audio = new Audio();
  audio.preload = 'none';
  let streamSrc = C.streamUrl || '';
  function setPlayLabel() {
    $$('button[aria-label="Play"], button[aria-label="Pause"]').forEach((b) => {
      const playing = mcPath ? mcPlaying : !audio.paused;
      b.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      const poly = b.querySelector('polygon');
      if (poly) poly.setAttribute('points', playing ? '6,5 18,5 18,19 6,19' : '7,4 20,12 7,20');
    });
  }
  /* ---------- Mixcloud show mode ---------- */
  let mc = null;
  const mcPath = (() => {
    const u = String(C.mixcloudUrl || '').trim();
    if (!u) return '';
    try { const p = new URL(u, 'https://www.mixcloud.com').pathname; return p.endsWith('/') ? p : p + '/'; } catch (e) { return ''; }
  })();
  function setupMixcloud() {
    if (!mcPath) return;
    const host = document.querySelector('[data-player]');
    if (!host) return;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'margin-top:14px;border-radius:12px;overflow:hidden';
    const frame = document.createElement('iframe');
    frame.title = 'Radio Rx show on Mixcloud';
    frame.width = '100%'; frame.height = '60'; frame.style.border = '0'; frame.allow = 'autoplay';
    frame.src = 'https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&mini=1&hide_artwork=1&feed=' + encodeURIComponent(mcPath);
    wrap.appendChild(frame);
    host.appendChild(wrap);
    S.np = { title: 'The DJ Rx show', artist: 'on Mixcloud', next: 'Full show on demand', listeners: '—', history: [] };
    fillSlots(); render();
    fetch('https://api.mixcloud.com' + mcPath).then((r) => r.json()).then((d) => {
      if (d && d.name) { S.np.title = String(d.name); S.np.artist = String((d.user && d.user.name) || 'DJ Rx') + ' on Mixcloud'; fillSlots(); render(); }
    }).catch(() => {});
    const sc = document.createElement('script');
    sc.src = 'https://widget.mixcloud.com/media/js/widgetApi.js';
    sc.onload = () => {
      try {
        const w = window.Mixcloud.PlayerWidget(frame);
        w.ready.then(() => {
          mc = w;
          w.events.play.on(() => { mcPlaying = true; setPlayLabel(); });
          w.events.pause.on(() => { mcPlaying = false; setPlayLabel(); });
          w.events.ended.on(() => { mcPlaying = false; setPlayLabel(); });
        });
      } catch (e) {}
    };
    document.head.appendChild(sc);
  }
  let mcPlaying = false;

  function togglePlay() {
    if (mcPath) {
      if (mc) { if (!audio.paused) audio.pause(); mc.togglePlay(); }
      else { S.note = 'Beep! The Mixcloud player is still loading. Try again in a second.'; render(); }
      return;
    }
    if (!streamSrc) { S.note = 'Beep! The stream is not connected yet. Add your AzuraCast link in config.js.'; render(); return; }
    if (audio.paused) { if (audio.src !== streamSrc) audio.src = streamSrc; audio.play().catch(() => {}); }
    else audio.pause();
  }
  audio.addEventListener('play', setPlayLabel);
  audio.addEventListener('pause', setPlayLabel);

  /* ---------- now playing from AzuraCast ---------- */
  async function poll() {
    if (!C.azuracastUrl || !C.stationShortcode) return;
    try {
      const r = await fetch(C.azuracastUrl.replace(/\/$/, '') + '/api/nowplaying/' + encodeURIComponent(C.stationShortcode));
      const d = await r.json();
      const song = (d.now_playing && d.now_playing.song) || {};
      const next = (d.playing_next && d.playing_next.song) || {};
      S.np = {
        title: String(song.title || 'Radio Rx'),
        artist: String(song.artist || 'Live 24/7'),
        next: String(next.title ? next.title + ' · ' + (next.artist || '') : 'More music'),
        listeners: String((d.listeners && d.listeners.current) ?? '—'),
        history: (d.song_history || []).slice(0, 3).map((h) => ({ title: String((h.song && h.song.title) || ''), artist: String((h.song && h.song.artist) || '') }))
      };
      S.live = !!(d.live && d.live.is_live);
      if (!C.streamUrl && d.station && d.station.listen_url) streamSrc = d.station.listen_url;
      fillSlots(); render();
    } catch (e) { /* offline or not set up yet: keep defaults */ }
  }


  /* ---------- pop-out timer (picture in picture) ---------- */
  function toggleTimer() {
    if (S.running) { stop(); render(); }
    else { timer = setInterval(tick, 1000); S.running = true; render(); }
  }
  const css = (n, d) => getComputedStyle(root).getPropertyValue(n).trim() || d;
  let pipDoc = null, pipVideo = null, pipCanvas = null;
  function pipText() {
    const m = String(Math.floor(S.left / 60)).padStart(2, '0') + ':' + String(S.left % 60).padStart(2, '0');
    return {
      time: m,
      mode: (S.mode === 'focus' ? 'FOCUS ' + S.preset : 'BREAK ' + (S.preset === 45 ? 15 : 5)),
      status: S.mode === 'focus' ? (S.running ? 'Focus block' : 'Paused') : 'Break: stretch and hydrate',
      np: S.np.title + ' · ' + S.np.artist,
      pct: Math.round((1 - S.left / total(S.mode)) * 100)
    };
  }
  function updatePip() {
    const t = pipText();
    if (pipDoc) {
      const q = (k) => pipDoc.querySelector('[data-pip="' + k + '"]');
      if (!q('time')) return;
      q('time').textContent = t.time; q('mode').textContent = t.mode; q('status').textContent = t.status;
      q('np').textContent = t.np; q('bar').style.width = t.pct + '%';
      q('toggle').textContent = S.running ? 'Pause' : 'Start';
    }
    if (pipCanvas) drawPipCanvas(t);
  }
  function drawPipCanvas(t) {
    const c = pipCanvas, x = c.getContext('2d'), W = c.width, H = c.height;
    const bg = css('--rx-pip-bg', '#17110F'), ink = css('--rx-pip-ink', '#F3E9DC'), acc = css('--rx-pip-accent', '#B42A33'), card = css('--rx-pip-card', '#211816'), body = css('--rx-pip-pete', '#2E211E'), scr = css('--rx-pip-screen', '#8FCB9B');
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = ink; x.textAlign = 'center';
    x.font = '600 18px sans-serif'; x.globalAlpha = 0.75; x.fillText(t.mode, W / 2, 40); x.globalAlpha = 1;
    x.font = '700 92px monospace'; x.fillText(t.time, W / 2, 132);
    x.font = '16px sans-serif'; x.globalAlpha = 0.75; x.fillText(t.status, W / 2, 162); x.globalAlpha = 1;
    x.fillStyle = card; x.fillRect(30, 178, W - 60, 10); x.fillStyle = acc; x.fillRect(30, 178, (W - 60) * t.pct / 100, 10);
    // Pager Pete
    const px = 22, py = 222;
    x.fillStyle = body; x.strokeStyle = ink; x.lineWidth = 3;
    x.beginPath(); x.roundRect(px, py, 70, 80, 16); x.fill(); x.stroke();
    x.fillStyle = scr; x.fillRect(px + 10, py + 10, 50, 32);
    x.fillStyle = '#121616'; x.fillRect(px + 22, py + 18, 7, 9); x.fillRect(px + 42, py + 18, 7, 9); x.fillRect(px + 26, py + 32, 18, 4);
    x.fillStyle = acc; x.beginPath(); x.arc(px + 22, py + 60, 5, 0, 7); x.fill();
    // bubble
    x.fillStyle = card; x.beginPath(); x.roundRect(104, 226, W - 124, 76, 14); x.fill();
    x.fillStyle = css('--rx-pip-label', '#F0787A'); x.textAlign = 'left'; x.font = '700 13px sans-serif'; x.fillText('PAGER PETE · NOW PLAYING', 118, 250);
    x.fillStyle = ink; x.font = '600 17px sans-serif';
    let line = t.np; while (x.measureText(line).width > W - 150 && line.length > 4) line = line.slice(0, -2);
    if (line !== t.np) line = line.trim() + '…';
    x.fillText(line, 118, 280);
  }
  async function popOut() {
    if (pipDoc || (pipVideo && document.pictureInPictureElement)) return;
    try {
      if ('documentPictureInPicture' in window) {
        const win = await window.documentPictureInPicture.requestWindow({ width: 340, height: 400 });
        pipDoc = win.document;
        Array.from(document.styleSheets).forEach((ss) => {
          try { const st = pipDoc.createElement('style'); st.textContent = Array.from(ss.cssRules).map((r) => r.cssText).join('\n'); pipDoc.head.appendChild(st); }
          catch (e) { if (ss.href) { const l = pipDoc.createElement('link'); l.rel = 'stylesheet'; l.href = ss.href; pipDoc.head.appendChild(l); } }
        });
        const f = css('--rx-pip-font', 'sans-serif'), tf = css('--rx-pip-timefont', 'monospace');
        pipDoc.body.style.cssText = 'margin:0;background:' + css('--rx-pip-bg', '#17110F') + ';color:' + css('--rx-pip-ink', '#F3E9DC') + ';font-family:' + f;
        const btn = 'min-height:40px;padding:0 18px;border-radius:999px;font:600 14px ' + f + ';cursor:pointer;';
        pipDoc.body.innerHTML = '<div style="box-sizing:border-box;height:100vh;padding:16px;display:flex;flex-direction:column;gap:10px">' +
          '<div data-pip="mode" style="text-align:center;font-size:13px;letter-spacing:2px;opacity:.8"></div>' +
          '<div data-pip="time" style="text-align:center;font:700 72px/1 ' + tf + '"></div>' +
          '<div data-pip="status" style="text-align:center;font-size:14px;opacity:.8"></div>' +
          '<div style="height:8px;border-radius:4px;overflow:hidden;background:' + css('--rx-pip-card', '#211816') + '"><div data-pip="bar" style="height:100%;width:0;background:' + css('--rx-pip-accent', '#B42A33') + '"></div></div>' +
          '<div style="display:flex;gap:8px;justify-content:center"><button data-pip="toggle" style="' + btn + 'border:none;background:' + css('--rx-pip-accent', '#B42A33') + ';color:' + css('--rx-pip-ink', '#F3E9DC') + '"></button><button data-pip="reset" style="' + btn + 'border:1.5px solid currentColor;background:transparent;color:inherit">Reset</button></div>' +
          '<div style="margin-top:auto;display:flex;align-items:flex-end;gap:10px"><div data-pip="pete" style="flex:none;width:84px"></div>' +
          '<div style="flex:1;min-width:0;background:' + css('--rx-pip-card', '#211816') + ';border-radius:14px 14px 14px 4px;padding:10px 12px"><div style="font-size:11px;font-weight:700;letter-spacing:1px;color:' + css('--rx-pip-label', '#F0787A') + '">PAGER PETE · NOW PLAYING</div><div data-pip="np" style="font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:anywhere"></div></div></div></div>';
        const pete = document.querySelector('svg.pp-bob');
        if (pete) { const cl = pete.cloneNode(true); cl.setAttribute('width', '84'); cl.setAttribute('height', '81'); pipDoc.querySelector('[data-pip="pete"]').appendChild(cl); }
        pipDoc.querySelector('[data-pip="toggle"]').addEventListener('click', toggleTimer);
        pipDoc.querySelector('[data-pip="reset"]').addEventListener('click', () => setMode(S.mode));
        win.addEventListener('pagehide', () => { pipDoc = null; });
        updatePip();
        return;
      }
      if (document.pictureInPictureEnabled) {
        pipCanvas = document.createElement('canvas'); pipCanvas.width = 400; pipCanvas.height = 320;
        drawPipCanvas(pipText());
        pipVideo = document.createElement('video'); pipVideo.muted = true; pipVideo.playsInline = true;
        pipVideo.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;bottom:0;left:0';
        document.body.appendChild(pipVideo);
        pipVideo.srcObject = pipCanvas.captureStream(4);
        await pipVideo.play();
        await pipVideo.requestPictureInPicture();
        pipVideo.addEventListener('leavepictureinpicture', () => { pipCanvas = null; pipVideo.remove(); pipVideo = null; });
        return;
      }
      throw new Error('unsupported');
    } catch (e) {
      pipDoc = null;
      S.note = 'Beep! This browser will not let the timer pop out. Try Chrome or Edge on a computer.';
      render();
    }
  }


  /* ---------- focus mode: timer moves to the top ---------- */
  const studyEl = document.getElementById('study');
  const studyHome = studyEl ? document.createComment('study-home') : null;
  if (studyEl) studyEl.parentNode.insertBefore(studyHome, studyEl);
  function placeTimer() {
    const top = document.getElementById('top');
    if (!studyEl || !top) return;
    if (S.focusMode) top.parentNode.insertBefore(studyEl, top);
    else studyHome.parentNode.insertBefore(studyEl, studyHome.nextSibling);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-on],[data-remove],button[aria-label="Play"],button[aria-label="Pause"]');
    if (!t) return;
    if (t.matches('button[aria-label="Play"],button[aria-label="Pause"]')) return togglePlay();
    if (t.dataset.remove !== undefined) {
      S.exams.splice(Number(t.dataset.remove), 1); store.set('rx-exams', S.exams); return renderExams();
    }
    const a = t.dataset.on;
    if (a === 'pickFocus') setMode('focus');
    else if (a === 'pickBreak') setMode('break');
    else if (a === 'reset') setMode(S.mode);
    else if (a === 'toggle') toggleTimer();
    else if (a === 'popOut') popOut();
    else if (a === 'togglePreset') { S.preset = S.preset === 45 ? 25 : 45; store.set('rx-preset', S.preset); setMode('focus'); }
    else if (a === 'toggleFocus') { S.focusMode = !S.focusMode; placeTimer(); render(); }
    else if (a === 'nextTip') { S.note = ''; S.tip = (S.tip + 1) % TIPS.length; render(); }
    else if (a === 'addExam') {
      const scope = t.parentElement;
      const name = scope.querySelector('input[type="text"]');
      const date = scope.querySelector('input[type="date"]');
      if (!name || !date || !name.value.trim() || !date.value) return;
      S.exams.push({ name: name.value.trim(), date: date.value });
      store.set('rx-exams', S.exams); name.value = ''; date.value = ''; renderExams();
    }
  });
  document.addEventListener('input', (e) => {
    const k = e.target.dataset && e.target.dataset.mix;
    if (!k) return;
    const v = Number(e.target.value);
    S.mix[k] = v; store.set('rx-mix', S.mix);
    const wrap = e.target.closest('[data-for="mixItems"] > *');
    if (wrap) { wrap.style.setProperty('--v', v); $$('[data-val]', wrap).forEach((n) => { n.textContent = v; }); }
    setAmbient(k, v);
  });

  /* ---------- start ---------- */
  renderMix(); renderExams(); fillSlots(); render(); setPlayLabel();
  setInterval(() => { S.note = ''; S.tip = (S.tip + 1) % TIPS.length; render(); }, 9000);
  if (mcPath) setupMixcloud(); else { poll(); setInterval(poll, 15000); }
}
