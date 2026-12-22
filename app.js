// =========================================================================
// 日剂·此在心理 × 热红酒奇幻夜 (Editorial 35mm Film Interactive MVP)
// - 3D Twin Wooden Door Opening + Falling Snow Canvas
// - Procedural Warm Winter Waltz + Doorbell Chime + Hearth Crackle (WebAudio)
// - High-Res 1080x1440 Bespoke French Mulled Wine Label Canvas Renderer
//   with Embedded Scannable Watercolor Christmas-Tree QR Code
// - One-Tap Map Wayfinding + Friend Invite + Next-Event Retention
// =========================================================================

(function () {
  const PAGE_URL = 'https://mengdi306-glitch.github.io/riji-christmas-2026/';
  const SHOP_ADDRESS = '杭州市西湖区丰潭路257号（日剂·此在心理）';

  const MOODS = {
    unwind: {
      tag: '微醺放松',
      note: '「圣诞夜不想独自穿过冷风，那就推开丰潭路 257 号的门。不必寒暄，也不必急着变好，把这一年的风雪，交给这一杯 65℃ 的肉桂微醺与身旁的笑声。」'
    },
    tired: {
      tag: '告别疲惫',
      note: '「这一年已经跑得够远了。今晚在日剂，不必再端着体面，也不必急着回答任何问题——先捧住这杯温热的红酒，允许自己只是坐在这里，被灯光和音乐慢慢接住。」'
    },
    warmth: {
      tag: '想沾点热闹',
      note: '「不想去商场人挤人，却又舍不得圣诞夜的烟火气。今晚这里刚好有一群步调相似的人、一屋子姜饼糖霜香，和一场随时可以笑着碰杯的冬夜重逢。」'
    },
    quiet: {
      tag: '安静被陪伴',
      note: '「热闹不必喧哗，陪伴也可以很轻。窗外是杭州十二月的晚风，窗内是老电影的光束、刚拆开的礼物与不说话也自在的暖意，祝你今晚被温柔照亮。」'
    }
  };

  let currentMood = 'unwind';
  let seatNumber = localStorage.getItem('riji_xmas_no');
  if (!seatNumber) {
    seatNumber = String(Math.floor(11 + Math.random() * 24)).padStart(3, '0');
    localStorage.setItem('riji_xmas_no', seatNumber);
  }

  // ---- 1. TOAST HELPER ----
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch (_) {}
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_) {
      showToast('请长按手动复制');
    }
    ta.remove();
  }

  // ---- 1.5 EXACT 0.0px DOOR ALIGNMENT ACROSS ALL SCREEN ASPECT RATIOS ----
  function syncDoorArt() {
    const stage = document.getElementById('doorStage');
    const art = stage && stage.querySelector('.art-lock');
    if (!stage || !art) return;
    const sw = stage.clientWidth || window.innerWidth;
    const sh = stage.clientHeight || window.innerHeight;
    const imgRatio = 607 / 1080;
    let w, h;
    if (sw / sh > imgRatio) {
      w = sw + 2;
      h = w / imgRatio;
    } else {
      h = sh + 2;
      w = h * imgRatio;
    }
    art.style.width = Math.ceil(w) + 'px';
    art.style.height = Math.ceil(h) + 'px';
  }
  syncDoorArt();
  window.addEventListener('resize', syncDoorArt);

  // ---- 2. LIVE WINTER SNOW CANVAS ON DOOR OVERLAY ----
  function initSnow() {
    const canvas = document.getElementById('snowCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h;
    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = canvas.width = Math.max(300, Math.floor(rect.width * 1.5));
      h = canvas.height = Math.max(500, Math.floor(rect.height * 1.5));
    }
    resize();
    window.addEventListener('resize', resize);

    const flakes = Array.from({ length: 58 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.2 + Math.random() * 2.6,
      vx: -0.25 + Math.random() * 0.5,
      vy: 0.45 + Math.random() * 0.85,
      a: 0.3 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    }));

    let rafId = null;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += 0.015;
        f.x += f.vx + Math.sin(f.phase) * 0.35;
        f.y += f.vy;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x < -6) f.x = w + 6;
        if (f.x > w + 6) f.x = -6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 240, ${f.a})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(rafId);
  }
  const stopSnow = initSnow();

  // ---- 3. PROCEDURAL WARM WINTER CAFE AUDIO ENGINE (100% WECHAT-SAFE) ----
  const Soundscape = (function () {
    let ctx = null;
    let master = null;
    let playing = false;
    let loopTimer = null;
    let crackleNode = null;

    function ensureCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.001;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }

    function playTone(freq, start, dur, vol, type = 'sine') {
      if (!ctx || !master) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    }

    // Gentle cafe wooden door bell chime
    function playDoorChime() {
      if (!ensureCtx()) return;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(0.55, now + 0.2);
      playTone(1046.5, now + 0.04, 1.35, 0.14, 'sine');     // C6
      playTone(1318.5, now + 0.16, 1.45, 0.12, 'triangle'); // E6
      playTone(1567.98, now + 0.28, 1.6, 0.09, 'sine');     // G6
    }

    function startHearthCrackle() {
      if (!ctx || crackleNode) return;
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        // Warm low pink-ish room hiss + occasional gentle fireplace pop
        const r = Math.random();
        data[i] = (r > 0.9985 ? (Math.random() * 0.42) : (Math.random() * 2 - 1) * 0.018);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 1150;
      const g = ctx.createGain();
      g.gain.value = 0.22;
      src.connect(filt);
      filt.connect(g);
      g.connect(master);
      src.start();
      crackleNode = src;
    }

    // Soothing winter jazz-waltz music-box/Rhodes chord progression
    const chords = [
      [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
      [220.00, 261.63, 329.63, 392.00, 493.88], // Am9
      [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
      [196.00, 246.94, 293.66, 349.23, 440.00], // G9
    ];
    const melody = [523.25, 659.25, 587.33, 493.88, 440.00, 523.25, 392.00, 440.00];
    let step = 0;

    function scheduleBar() {
      if (!playing || !ctx) return;
      const now = ctx.currentTime + 0.05;
      const chord = chords[step % chords.length];
      chord.forEach((f, idx) => {
        playTone(f, now + idx * 0.11, 3.1, 0.055, 'triangle');
      });
      const m1 = melody[(step * 2) % melody.length];
      const m2 = melody[(step * 2 + 1) % melody.length];
      playTone(m1, now + 0.65, 1.5, 0.05, 'sine');
      playTone(m2, now + 1.85, 1.7, 0.045, 'sine');
      step++;
      loopTimer = setTimeout(scheduleBar, 3200);
    }

    function start() {
      if (!ensureCtx()) return;
      playing = true;
      playDoorChime();
      startHearthCrackle();
      setTimeout(() => {
        if (playing) scheduleBar();
      }, 600);
    }

    function toggle() {
      if (!ensureCtx()) return false;
      const now = ctx.currentTime;
      if (playing) {
        playing = false;
        clearTimeout(loopTimer);
        master.gain.cancelScheduledValues(now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      } else {
        playing = true;
        master.gain.cancelScheduledValues(now);
        master.gain.linearRampToValueAtTime(0.55, now + 0.4);
        scheduleBar();
      }
      return playing;
    }

    return { start, toggle };
  })();

  // ---- 4. HAUTE-COUTURE LACE ENVELOPE OPENING SEQUENCE ----
  let doorOpened = false;
  function openDoor() {
    if (doorOpened) return;
    doorOpened = true;
    const overlay = document.getElementById('doorOverlay');
    const audioBtn = document.getElementById('audioToggle');

    Soundscape.start();
    overlay.classList.add('opening');

    setTimeout(() => {
      document.body.classList.remove('locked');
      overlay.classList.add('gone');
      audioBtn.classList.remove('hidden');
      if (stopSnow) stopSnow();
      document.querySelectorAll('.reveal').forEach((el, idx) => {
        if (idx === 0) el.classList.add('in');
      });
    }, 950);
  }

  const doorTrigger = document.getElementById('doorTrigger');
  if (doorTrigger) doorTrigger.addEventListener('click', openDoor);
  const doorStageEl = document.getElementById('doorStage');
  if (doorStageEl) doorStageEl.addEventListener('click', openDoor);
  const doorBtnEl = document.getElementById('doorBtn');
  if (doorBtnEl) doorBtnEl.addEventListener('click', (e) => { e.stopPropagation(); openDoor(); });

  // Also allow gentle swipe horizontally across the door to push it open
  let touchStartX = null;
  const doorStage = document.getElementById('doorStage');
  doorStage.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  doorStage.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = Math.abs(e.changedTouches[0].clientX - touchStartX);
    if (dx > 22) openDoor();
    touchStartX = null;
  }, { passive: true });

  // Support ?open=1 query param for instant preview/screenshots
  if (new URLSearchParams(window.location.search).get('open') === '1') {
    doorOpened = true;
    document.body.classList.remove('locked');
    document.getElementById('doorOverlay').classList.add('gone');
    document.getElementById('audioToggle').classList.remove('hidden');
    if (stopSnow) stopSnow();
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  }

  // Audio toggle button
  const audioBtn = document.getElementById('audioToggle');
  audioBtn.addEventListener('click', () => {
    const isNowPlaying = Soundscape.toggle();
    audioBtn.classList.toggle('muted', !isNowPlaying);
    audioBtn.querySelector('.audio-label').textContent = isNowPlaying ? '暖灯声景' : '已静音';
  });

  // ---- 5. SCROLL REVEAL OBSERVER ----
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('in');
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  // ---- 6. REAL CAFE PHOTO & 35MM FILM LIGHTBOX ----
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  document.querySelectorAll('.cs-cell, .film-item').forEach((cell) => {
    cell.addEventListener('click', () => {
      lbImg.src = cell.dataset.full;
      lbCap.textContent = cell.dataset.cap || '';
      lightbox.classList.remove('hidden');
    });
  });
  function closeLb() { lightbox.classList.add('hidden'); }
  document.getElementById('lbClose').addEventListener('click', closeLb);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });

  // ---- 7. BESPOKE FRENCH WINE LABEL CANVAS RENDERER (1080x1440 RETINA) ----
  const qrImg = new Image();
  let qrReady = false;
  qrImg.onload = () => {
    qrReady = true;
    renderWineLabel();
  };
  qrImg.src = 'assets/art/christmas_tree_qr.jpg';

  function wrapChineseText(ctx, text, x, y, maxW, lineH) {
    const chars = Array.from(text);
    const noStart = new Set(['」', '。', '，', '、', '！', '？', '；', '：', '）']);
    let line = '';
    let cy = y;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line.length > 0 && !noStart.has(ch)) {
        ctx.fillText(line, x, cy);
        line = ch;
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
    return cy;
  }

  function renderWineLabel() {
    const canvas = document.getElementById('labelCanvas');
    const ctx = canvas.getContext('2d');
    const W = 1080;
    const H = 1440;

    // 1. Rich Claret Velvet Backdrop
    const bgGrad = ctx.createRadialGradient(W * 0.32, H * 0.18, 60, W * 0.5, H * 0.5, H * 0.85);
    bgGrad.addColorStop(0, '#781F25');
    bgGrad.addColorStop(0.55, '#541217');
    bgGrad.addColorStop(1, '#34090D');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle film-grain speckle over velvet
    ctx.fillStyle = 'rgba(255, 240, 220, 0.025)';
    for (let i = 0; i < 600; i++) {
      const gx = (i * 197) % W;
      const gy = (i * 353) % H;
      ctx.fillRect(gx, gy, 2, 2);
    }

    // Top tiny archival inscription on velvet
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232, 197, 137, 0.78)';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('RIJI · EXISTENCE PSYCHOLOGY · HANGZHOU', W / 2, 108);

    // 2. Crisp Sharp-Edged French Cotton-Paper Wine Label (NO rounded UI corners!)
    const lx = 96;
    const ly = 158;
    const lw = W - 192;
    const lh = 1080;

    ctx.save();
    ctx.shadowColor = 'rgba(12, 2, 4, 0.55)';
    ctx.shadowBlur = 54;
    ctx.shadowOffsetY = 26;
    ctx.fillStyle = '#F4ECE0';
    ctx.fillRect(lx, ly, lw, lh);
    ctx.restore();

    // Very subtle inner cotton paper blind-deboss frame (classic French wine label craft)
    ctx.strokeStyle = 'rgba(36, 22, 18, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx + 26, ly + 26, lw - 52, lh - 52);

    // Label top metadata row
    const innerX0 = lx + 64;
    const innerX1 = lx + lw - 64;
    ctx.fillStyle = '#6E1A1E';
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('CUVÉE DE NOËL', innerX0, ly + 96);
    ctx.textAlign = 'right';
    ctx.fillText(`NO. ${seatNumber} · 2026`, innerX1, ly + 96);

    ctx.strokeStyle = 'rgba(36, 22, 18, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(innerX0, ly + 122);
    ctx.lineTo(innerX1, ly + 122);
    ctx.stroke();

    // Calligraphic centerpiece title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#221410';
    ctx.font = 'italic 92px "Snell Roundhand", "Didot", Georgia, serif';
    ctx.fillText('Mulled Wine', W / 2, ly + 256);

    ctx.fillStyle = '#6E1A1E';
    ctx.font = '600 26px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText('日 剂 · 此 在 心 理 · 圣 诞 夜 限 定 私 酿', W / 2, ly + 314);

    // Subtle vintage wine ornament line
    ctx.strokeStyle = 'rgba(110, 26, 30, 0.35)';
    ctx.beginPath();
    ctx.moveTo(W / 2 - 110, ly + 354);
    ctx.lineTo(W / 2 + 110, ly + 354);
    ctx.stroke();

    // Tailored healing quote for selected mood
    const moodObj = MOODS[currentMood] || MOODS.unwind;
    ctx.fillStyle = '#36231C';
    ctx.font = '32px "Songti SC", "STSong", serif';
    ctx.textAlign = 'center';
    wrapChineseText(ctx, moodObj.note, W / 2, ly + 438, lw - 168, 56);

    // Divider before footer
    const footY = ly + 710;
    ctx.strokeStyle = 'rgba(36, 22, 18, 0.16)';
    ctx.beginPath();
    ctx.moveTo(innerX0, footY);
    ctx.lineTo(innerX1, footY);
    ctx.stroke();

    // Left footer: Recipient Name + Event Info + Warm Return Invitation
    const rawName = (document.getElementById('guestName').value || '').trim();
    const displayName = rawName || '今夜赴约的你';

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1D110D';
    ctx.font = '700 38px "Songti SC", "STSong", serif';
    ctx.fillText(`酿给：${displayName}`, innerX0, footY + 74);

    ctx.fillStyle = '#6E1A1E';
    ctx.font = '600 24px "Songti SC", "STSong", serif';
    ctx.fillText(`此刻风味：${moodObj.tag} · 65℃ 肉桂血橙`, innerX0, footY + 124);

    ctx.fillStyle = '#4A362C';
    ctx.font = '24px "Songti SC", "STSong", serif';
    ctx.fillText('12月25日 19:00 · 杭州丰潭路257号', innerX0, footY + 178);
    ctx.fillText('热红酒交换礼物 · 姜饼屋 · 圣诞剧场', innerX0, footY + 218);

    ctx.fillStyle = '#2C4639';
    ctx.font = '600 23px "Songti SC", "STSong", serif';
    ctx.fillText('★ 凭此冬夜酒标，下次再来日剂续一杯暖意', innerX0, footY + 278);
    ctx.fillStyle = '#6E1A1E';
    ctx.font = '22px "Songti SC", "STSong", serif';
    ctx.fillText('跨年场与一月沙龙优先留座', innerX0, footY + 314);

    // Right footer: Real Scannable Watercolor Christmas-Tree QR Code!
    const qrSize = 232;
    const qrX = innerX1 - qrSize;
    const qrY = footY + 46;
    if (qrReady) {
      ctx.drawImage(qrImg, qrX, qrY, qrSize, Math.round(qrSize * (qrImg.height / qrImg.width)));
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5D483D';
    ctx.font = '20px "Songti SC", "STSong", serif';
    ctx.fillText('长按点亮这棵树 · 推门入店', qrX + qrSize / 2, qrY + qrSize + 36);

    // Bottom velvet signoff
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(244, 236, 224, 0.75)';
    ctx.font = '24px "Songti SC", "STSong", serif';
    ctx.fillText('来一场不赶场的热红酒奇幻夜 · 12.25 见', W / 2, H - 96);
    ctx.fillStyle = 'rgba(229, 193, 132, 0.65)';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('DEC 25, 2026 · FENG TAN ROAD NO.257', W / 2, H - 56);

    // Push rendered dataURL to <img> for instant WeChat long-press saving!
    const outImg = document.getElementById('wineLabelImg');
    outImg.src = canvas.toDataURL('image/jpeg', 0.93);
  }

  // Bind mood tabs & brew trigger
  document.querySelectorAll('.mood-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mood-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMood = btn.dataset.mood;
      renderWineLabel();
    });
  });

  document.getElementById('guestName').addEventListener('input', () => {
    renderWineLabel();
  });

  document.getElementById('brewBtn').addEventListener('click', () => {
    seatNumber = String(Math.floor(11 + Math.random() * 28)).padStart(3, '0');
    localStorage.setItem('riji_xmas_no', seatNumber);
    renderWineLabel();
    showToast('已为你重新酿造圣诞夜限定酒标 🍷');
  });

  // Render initial label immediately (and re-render once QR finishes loading)
  renderWineLabel();

  // ---- 8. VIRAL INVITE + NEXT EVENT DRAWER + WAYFINDING ----
  document.getElementById('inviteFriendBtn').addEventListener('click', () => {
    const inviteCopy =
      `12月25日晚7点，杭州丰潭路257号「日剂·此在心理」有一场不赶场的热红酒奇幻夜🍷\n` +
      `喝热红酒交换小礼物、拼手作姜饼屋、窝着看圣诞老电影（128/人全含）。\n` +
      `推开这扇冬夜的门看看，要不要一起去？\n${PAGE_URL}`;
    copyText(inviteCopy, '已复制暖心邀约文案与链接，去微信粘贴发给朋友吧');
  });

  const nextDrawer = document.getElementById('nextDrawer');
  document.getElementById('nextEventBtn').addEventListener('click', () => {
    nextDrawer.classList.remove('hidden');
  });
  document.getElementById('drawerClose').addEventListener('click', () => {
    nextDrawer.classList.add('hidden');
  });
  nextDrawer.addEventListener('click', (e) => {
    if (e.target === nextDrawer) nextDrawer.classList.add('hidden');
  });

  document.getElementById('copyXhsBtn').addEventListener('click', () => {
    copyText('日剂·此在心理', '已复制「日剂·此在心理」，去小红书搜索即可');
  });

  document.getElementById('copyAddrBtn').addEventListener('click', () => {
    copyText(SHOP_ADDRESS, '已复制地址：杭州市西湖区丰潭路257号');
  });
})();
