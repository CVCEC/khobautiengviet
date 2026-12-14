/* Kho Báu Lời Ông Bà — ứng dụng (không cần thư viện ngoài) */
(function () {
  'use strict';
  const D = window.KHO, ART = window.ART;
  const TYPES = D.TYPES, ITEMS = D.items, TK = ['thanh-ngu', 'tuc-ngu', 'ca-dao'];
  const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const ofType = (t) => ITEMS.filter((i) => i.type === t);
  const bare = (s) => s.replace(/[.,!?;:"“”«»]/g, '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const IMG = (n) => `assets/trau-${n}.png`;
  const firstLine = (it) => it.text || it.lines[0];
  const twoLines = (it) => it.text || it.lines.slice(0, 2).join(' / ');
  const numIn = (it) => ofType(it.type).indexOf(it) + 1;
  const CV = { 'thanh-ngu': 'tn', 'tuc-ngu': 'tg', 'ca-dao': 'cd' };
  const cvars = (t) => `--c:var(--${CV[t]});--cbg:var(--${CV[t]}-bg);--cmid:var(--${CV[t]}-mid)`;
  const app = document.getElementById('app');

  /* ── song ngữ (29-11-2026): bộ mẫu báo ngôn ngữ qua TTV.ngonNgu() và sự kiện "ttv-ngon-ngu".
        Chế độ English: toàn bộ hướng dẫn, giao diện là tiếng Anh; câu bài học (thành ngữ, tục ngữ, ca dao, ví dụ, chuyện nhỏ) giữ tiếng Việt.
        Bộ mẫu nạp sau (defer) nên lúc đầu đọc tạm khoá "ttv-ngon-ngu" của bộ mẫu (chỉ đọc, không ghi). ── */
  const EN = () => {
    try { if (window.TTV && TTV.ngonNgu) return TTV.ngonNgu() === 'en'; return localStorage.getItem('ttv-ngon-ngu') === 'en'; } catch (e) { return false; }
  };
  const tr = (vi, en) => (EN() ? en : vi);
  const VI = (html) => (EN() ? `<span lang="vi">${html}</span>` : html); // bọc câu tiếng Việt khi trang ở chế độ English
  const tName = (t) => tr(TYPES[t].name, { 'thanh-ngu': 'Idioms (thành ngữ)', 'tuc-ngu': 'Proverbs (tục ngữ)', 'ca-dao': 'Folk poems (ca dao)' }[t]);
  const tOne = (t) => tr(TYPES[t].name, { 'thanh-ngu': 'Idiom', 'tuc-ngu': 'Proverb', 'ca-dao': 'Folk poem' }[t]);
  const tShort = (t) => tr(TYPES[t].short, { 'thanh-ngu': 'A short phrase that describes', 'tuc-ngu': 'One sentence, one piece of advice', 'ca-dao': 'Lục bát poem with rhyme' }[t]);
  const tDef = (t) => tr(TYPES[t].def, TYPES[t].defEn);
  const meaning = (it) => tr(esc(it.nghia), esc(it.en));

  /* ── lưu tiến độ trên máy (mỗi bạn một trình duyệt) ── */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('khobau:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('khobau:' + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  const S = { stickers: store.get('stickers', {}), stars: store.get('stars', 0), best: store.get('best', {}), sound: store.get('sound', true), played: store.get('played', 0), practice: store.get('practice', {}) };
  const save = () => { ['stickers', 'stars', 'best', 'sound', 'played', 'practice'].forEach((k) => store.set(k, S[k])); updateTop(); };
  const nStick = (t) => ITEMS.filter((i) => (!t || i.type === t) && S.stickers[i.id]).length;

  /* ── biểu tượng ── */
  const I = {
    star: (on = true) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on ? '#F2BE4A' : '#E0D5C3'}" stroke="${on ? '#B07A22' : '#CFC3AE'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    sound: (on) => on ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>` : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`,
    speak: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>`,
    sticker: (t) => `<svg class="sticker" viewBox="0 0 40 40" aria-label="${tr('Đã sưu tầm', 'Collected')}"><circle cx="20" cy="20" r="18" fill="${{ 'thanh-ngu': '#3B7443', 'tuc-ngu': '#905826', 'ca-dao': '#A24939' }[t]}" stroke="#FFFDF8" stroke-width="3"/><path d="M20 9l3.2 6.6 7.2.9-5.3 4.9 1.4 7.1L20 25l-6.5 3.5 1.4-7.1-5.3-4.9 7.2-.9z" fill="#F6D36B"/></svg>`,
    basket: (c) => `<svg viewBox="0 0 44 34" aria-hidden="true"><path d="M4 12h36l-4 20H8z" fill="${c}"/><path d="M8 12q14 -18 28 0" stroke="${c}" stroke-width="3" fill="none"/><path d="M10 18h24M11 24h22" stroke="#FFFDF8" stroke-width="2" opacity=".6"/></svg>`
  };
  const G_ICON = {
    'dien-tu': `<svg viewBox="0 0 28 28" fill="none" stroke="#3B7443" stroke-width="2.6" stroke-linecap="round"><path d="M3 20h6M12 20h4M19 20h6"/><path d="M12 24h4" stroke="#DDAA55" stroke-width="3.4"/><path d="M16 4l5 5-9 9H7v-5z" fill="#E2EED8"/></svg>`,
    'xep-chu': `<svg viewBox="0 0 28 28"><rect x="2" y="15" width="10" height="9" rx="2" fill="#C68B59"/><rect x="14" y="15" width="12" height="9" rx="2" fill="#DDAA55"/><rect x="7" y="4" width="12" height="9" rx="2" fill="#6FA86A"/></svg>`,
    'noi-cau': `<svg viewBox="0 0 28 28" fill="none" stroke-width="2.6" stroke-linecap="round"><rect x="2" y="4" width="9" height="7" rx="2" fill="#F3DFB4" stroke="#C68B59"/><rect x="17" y="17" width="9" height="7" rx="2" fill="#F9DED3" stroke="#A24939"/><path d="M11 8q8 0 6 12" stroke="#3A3B3C" stroke-dasharray="2 3"/></svg>`,
    'tham-tu': `<svg viewBox="0 0 28 28" fill="none" stroke-width="2.8" stroke-linecap="round"><circle cx="12" cy="12" r="7.5" fill="#DCEEF0" stroke="#3A3B3C"/><path d="M18 18l7 7" stroke="#C68B59" stroke-width="4"/><path d="M9 10q3-3 6 0" stroke="#7FB3D9"/></svg>`,
    'phan-loai': `<svg viewBox="0 0 28 28"><path d="M1 14h8l-1 10H2z" fill="#3B7443"/><path d="M10 14h8l-1 10h-6z" fill="#905826"/><path d="M19 14h8l-1 10h-6z" fill="#A24939"/><rect x="9" y="3" width="10" height="7" rx="2" fill="#F6D36B"/></svg>`,
    'tim-van': `<svg viewBox="0 0 28 28" fill="none" stroke-linecap="round"><path d="M4 20q10 -16 20 0" stroke="#A24939" stroke-width="2.6" stroke-dasharray="3 3"/><circle cx="4" cy="21" r="3.5" fill="#A24939"/><circle cx="24" cy="21" r="3.5" fill="#A24939"/><path d="M12 9V3l6-1v6" stroke="#3A3B3C" stroke-width="2"/></svg>`,
    'lat-the': `<svg viewBox="0 0 28 28"><rect x="3" y="6" width="12" height="16" rx="3" fill="#DDAA55" transform="rotate(-10 9 14)"/><rect x="13" y="6" width="12" height="16" rx="3" fill="#FFFDF8" stroke="#6FA86A" stroke-width="2" transform="rotate(8 19 14)"/><circle cx="19" cy="14" r="3" fill="#EE9DA9"/></svg>`
  };
  const GAMES = [
    { id: 'dien-tu', name: 'Điền từ', nameEn: 'Fill the gap', bg: 'var(--tn-bg)', desc: 'Chọn tiếng còn thiếu để câu đúng như lời ông bà.', en: 'Choose the missing word so the saying is complete.', kinds: true },
    { id: 'xep-chu', name: 'Xếp chữ', nameEn: 'Word order', bg: 'var(--tg-bg)', desc: 'Bấm các tiếng theo đúng thứ tự để xếp lại câu.', en: 'Tap the words in the right order to rebuild the saying.', kinds: true },
    { id: 'noi-cau', name: 'Nối câu', nameEn: 'Match the halves', bg: 'var(--straw-l)', desc: 'Bấm nửa đầu bên trái, rồi bấm nửa sau bên phải.', en: 'Tap a first half on the left, then its second half on the right.', kinds: true },
    { id: 'tham-tu', name: 'Thám tử tình huống', nameEn: 'Story detective', bg: 'var(--sky)', desc: 'Đọc câu chuyện nhỏ rồi chọn câu hợp nhất.', en: 'Read a short story, then choose the saying that fits it best.', kinds: true },
    { id: 'phan-loai', name: 'Phân loại', nameEn: 'Sort it out', bg: 'var(--paper-2)', desc: 'Câu này là thành ngữ, tục ngữ hay ca dao?', en: 'Is it an idiom (thành ngữ), a proverb (tục ngữ) or a folk poem (ca dao)?', kinds: false },
    { id: 'tim-van', name: 'Tìm vần', nameEn: 'Find the rhyme', bg: 'var(--cd-bg)', desc: 'Tìm tiếng có vần giống tiếng được tô màu trong thơ lục bát.', en: 'Find the word that rhymes with the highlighted word in the lục bát poem.', kinds: false },
    { id: 'lat-the', name: 'Lật thẻ', nameEn: 'Memory cards', bg: 'var(--tn-bg)', desc: 'Lật hai thẻ một lượt, ghép tranh với câu.', en: 'Flip two cards at a time and match each picture with its saying.', kinds: true }
  ];

  const gName = (g) => tr(g.name, g.nameEn);
  const gDesc = (g) => tr(g.desc, g.en);

  /* ── Trâu Con nói ("mình" – "các bạn"); lời lưu dạng cặp [vi, en] để đổi ngôn ngữ giữa chừng vẫn đúng ── */
  const SAY_EN = {
    ok: ['Great job! Correct!', 'Wonderful! I knew you could do it!', 'Exactly right! You read so well!', 'Well done! I am so happy!'],
    bad: ['Try again! Read it again slowly.', 'Try again! You are almost there, I believe in you!', 'Try again! Think a little more.']
  };
  const pickSay = (k) => { const i = Math.floor(Math.random() * SAY[k].length); return [SAY[k][i], SAY_EN[k][i]]; };
  const sayTxt = (x) => (Array.isArray(x) ? tr(x[0], x[1]) : x);
  const SAY = {
    ok: ['Giỏi quá! Các bạn đúng rồi!', 'Tuyệt vời! Mình biết các bạn làm được mà!', 'Chính xác! Các bạn đọc hiểu giỏi ghê!', 'Hay lắm! Mình vui quá đi!'],
    bad: ['Thử lại nhé! Các bạn đọc lại thật chậm nhé.', 'Thử lại nhé! Gần đúng rồi, mình tin các bạn!', 'Thử lại nhé! Các bạn nghĩ thêm chút nữa nhé.']
  };

  /* ── âm thanh nhỏ ── */
  let actx;
  function tone(freqs, dur = 0.12, type = 'sine', gap = 0.09, vol = 0.16) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime + 0.01;
      freqs.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * gap); g.gain.exponentialRampToValueAtTime(vol, t0 + i * gap + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * gap + dur);
        o.connect(g); g.connect(actx.destination); o.start(t0 + i * gap); o.stop(t0 + i * gap + dur + 0.05);
      });
    } catch (e) { /* không có âm thanh */ }
  }
  const sfx = { ok: () => tone([660, 880]), bad: () => tone([240, 190], 0.2, 'triangle'), flip: () => tone([540], 0.06, 'triangle', 0, 0.1), win: () => tone([523, 659, 784, 1047], 0.2, 'sine', 0.12), pop: () => tone([720, 960], 0.08, 'sine', 0.06, 0.12) };

  /* ── đọc to (quy tắc 7): qua bộ mẫu TTV.phat({tep, chu}). Câu đã có tệp giọng chuẩn (audio/<mã>.mp3 khai báo trong AUDIO ở data.js)
        thì phát tệp; chưa có tệp thì bộ mẫu tạm đọc bằng giọng máy. Trang không gọi giọng máy trực tiếp. ── */
  const hasAudio = (it) => !!(it && D.AUDIO && D.AUDIO[it.id]);
  const ttvPhat = (muc) => { const T = window.TTV; if (!T) return null; if (T.phat) return T.phat(muc); return T.giong && T.giong.phat ? T.giong.phat(muc) : null; };
  const ttvDung = () => { const T = window.TTV; try { if (T && T.giong && T.giong.dung) T.giong.dung(); } catch (e) { /* bỏ qua */ } };
  let voice = null;
  function speak(it) {
    if (!it) return;
    if (voice) { voice.pause(); voice.currentTime = 0; voice = null; }
    const tep = hasAudio(it) ? `audio/${it.id}.mp3` : undefined;
    if (ttvPhat(tep ? { tep, chu: it.text || it.lines.join(', ') } : { chu: it.text || it.lines.join(', ') })) return;
    if (!tep) return; // bộ mẫu chưa nạp: chỉ phát được tệp như trước
    voice = new Audio(tep);
    voice.play().catch(() => {});
  }
  /* ── ghi kết quả học lên cổng (bộ mẫu lo việc gửi; không tạo khoá localStorage mới) ── */
  const ghiKQ = (kq) => { try { if (window.TTV && TTV.ghiKetQua) TTV.ghiKetQua(kq); } catch (e) { /* bỏ qua */ } };
  /* ── kết quả từng câu (hợp đồng 26-11-2026): tu = chữ ĐÍCH trong dữ liệu, không bao giờ là chữ người học gõ ── */
  const tuDich = (s) => { s = String(s || '').normalize('NFC'); return s.length <= 30 ? s : ''; };
  const loaiLoi = (a, b, macDinh) => { let l = null; try { const T = window.TTV; l = T && T.loaiLoi ? T.loaiLoi(a, b) : null; } catch (e) { l = null; } return l || macDinh; };
  const mot = (ma, tu, dung, mang, loi) => { const c = { ma, tu: tuDich(tu), dung: !!dung, mang }; if (!dung && loi) c.loi = loi; return c; };
  const giay = (t0) => Math.round((Date.now() - (t0 || Date.now())) / 1000);
  const saoTheoTiLe = (d, m) => { const r = m ? d / m : 0; return r >= 0.9 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0; };
  const HD_LUYEN = { dien: 'dien', xep: 'xep', nghia: 'hieu', tranh: 'tranh' };

  let toastT;
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200); }
  function confetti(n = 36) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = ['#DDAA55', '#6FA86A', '#F2B28F', '#A24939', '#7FB3D9', '#F6D36B'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = rand(cols); c.style.animationDelay = Math.random() * 0.4 + 's'; c.style.animationDuration = 1.2 + Math.random() * 0.9 + 's';
      document.body.appendChild(c); setTimeout(() => c.remove(), 2600);
    }
  }

  /* ── thanh trên ── */
  function updateTop() {
    const s = document.getElementById('star-count'); if (s) s.textContent = S.stars;
    const b = document.getElementById('sound-btn'); if (b) { b.innerHTML = I.sound(S.sound); b.setAttribute('aria-label', S.sound ? tr('Tắt tiếng', 'Sound off') : tr('Bật tiếng', 'Sound on')); }
  }
  /* chữ cố định trong index.html (menu, nút sao, chân trang) và lang của trang */
  const NAV_EN = { 'trang-dau': 'Home', 'thanh-ngu': 'Idioms', 'tuc-ngu': 'Proverbs', 'ca-dao': 'Folk poems', 'tro-choi': 'Games', 'so-suu-tam': 'Collection' };
  function applyStatic() {
    const en = EN();
    document.documentElement.lang = en ? 'en' : 'vi';
    const nav = document.querySelector('.nav');
    if (nav) {
      nav.setAttribute('aria-label', tr('Mục chính', 'Main menu'));
      nav.querySelectorAll('a[data-r]').forEach((a) => { if (!a.dataset.vi) a.dataset.vi = a.textContent; a.textContent = en ? NAV_EN[a.dataset.r] : a.dataset.vi; });
    }
    const pill = document.querySelector('.tools .pill');
    if (pill) { const t = tr('Ngôi sao các bạn đã có', 'Your stars'); pill.title = t; pill.setAttribute('aria-label', t); }
    const back = document.getElementById('back-link');
    if (back) back.textContent = tr('‹ Về Trường Tiếng Việt Của Em', '‹ Back to Trường Tiếng Việt Của Em');
  }
  function setNav(route) {
    const key = route.startsWith('cau-') ? (byId[route.slice(4)] || {}).type : route.startsWith('choi-') ? 'tro-choi' : route || 'trang-dau';
    const nav = document.querySelector('.nav');
    document.querySelectorAll('.nav a').forEach((a) => { if (a.dataset.r === key) { a.setAttribute('aria-current', 'page'); if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - nav.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2; } else a.removeAttribute('aria-current'); });
  }

  /* ── học thử (khách chưa đăng nhập): cổng báo chế độ qua bộ mẫu chung; bài thử là câu "Ếch ngồi đáy giếng" (mã "tn01") ── */
  const BAI_THU = 'tn01';
  const laHocThu = () => !!(window.TTV && window.TTV.cheDoHoc && window.TTV.cheDoHoc() === 'thu');
  // Mở một câu (#cau-…) hoặc một trò chơi (#choi-…): hỏi bộ mẫu trước. Trò chơi trộn nhiều câu nên dùng mã "choi-…",
  // không bao giờ trùng bài thử: khách mở trò chơi là được mời đăng nhập. Trả false thì bộ mẫu đã hiện màn mời đăng nhập.
  const choPhep = (r) => {
    if (!(window.TTV && window.TTV.choPhepBai)) return true;
    if (r.startsWith('cau-') && byId[r.slice(4)]) return window.TTV.choPhepBai(r.slice(4));
    if (r.startsWith('choi-') && gdef(r.slice(5))) return window.TTV.choPhepBai(r);
    return true;
  };
  const nhanThu = (laBaiThu) => (laHocThu() ? (laBaiThu ? `<span class="tag-thu thu">${tr('Học thử', 'Trial lesson')}</span>` : `<span class="tag-thu khoa">${tr('Đăng nhập để học', 'Sign in to learn')}</span>`) : '');

  /* ── phần dùng chung ── */
  // Nút EN giải thích riêng: chế độ English thì phần giải thích hiện sẵn, không cần nút
  const enHid = () => (EN() ? '' : 'hidden');
  const enBtn = (id, label = 'EN') => EN() ? '' : `<button class="en-btn" data-act="en" data-target="${id}" aria-expanded="false" aria-controls="${id}" title="Giải thích bằng tiếng Anh">${label}</button>`;
  const meter = (got, total) => `<div class="meter"><div class="bar"><i style="width:${Math.round(got / total * 100)}%"></i></div><span>${got}/${total}</span></div>`;
  const cardHTML = (it) => `<a class="card" href="#cau-${it.id}" style="${cvars(it.type)}" data-text="${esc((it.text || it.lines.join(' ')).toLowerCase())}">
      <div class="pic">${ART.scene(it.id)}</div><span class="num">${numIn(it)}</span>${S.stickers[it.id] ? I.sticker(it.type) : ''}
      <div class="t"><span lang="vi">${esc(firstLine(it))}</span>${it.lines ? `<small lang="vi">${esc(it.lines[1])}${it.lines.length > 2 ? ' …' : ''}</small>` : ''}${nhanThu(it.id === BAI_THU)}</div></a>`;

  /* ── TRANG ĐẦU ── (04-12-2026, CVCEC: tên góc, phụ đề, nút "Sổ tay hướng dẫn"; bảng "Phân biệt ca dao – tục ngữ – thành ngữ";
        rồi 3 phần Ca dao · Tục ngữ · Thành ngữ. Bỏ "Ba anh em khác nhau thế nào?", "Câu hay hôm nay", "Bảy trò chơi" khỏi trang đầu;
        trò chơi vẫn ở mục "Trò chơi" (#tro-choi), hướng dẫn ở Sổ tay của cổng, guide-book/#goc-khobau) */
  const THU_TU = ['ca-dao', 'tuc-ngu', 'thanh-ngu'];
  // Hình minh hoạ tự vẽ (không vẽ Trâu Con). Màu: --c / --cbg / --cmid của từng loại và --ttv-* của bộ mẫu (lớp .pb-ic trong style.css)
  const PB_IC = {
    'ca-dao': `<svg class="pb-ic" viewBox="0 0 132 84" aria-hidden="true"><rect class="n" x="2" y="2" width="128" height="80" rx="16"/>
      ${[0, 1, 2, 3, 4, 5].map((k) => `<circle class="${k === 5 ? 'c' : 'm'}" cx="${24 + k * 12}" cy="28" r="5"/>`).join('')}
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<circle class="${k === 5 ? 'c' : 'm'}" cx="${12 + k * 12}" cy="56" r="5"/>`).join('')}
      <path class="v" d="M84 34 C 96 42, 88 46, 72 50"/><path class="v" d="M72 50 l6 -4 M72 50 l7 1"/>
      <g class="c"><ellipse cx="112" cy="40" rx="5" ry="4"/><rect x="116" y="18" width="2.6" height="22"/><path d="M118.6 18 q8 4 6 12 q-1-6-6-6z"/></g></svg>`,
    'tuc-ngu': `<svg class="pb-ic" viewBox="0 0 132 84" aria-hidden="true"><rect class="n" x="2" y="2" width="128" height="80" rx="16"/>
      <path class="k vk" d="M14 20 h76 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-50 l-12 10 v-10 h-14 a8 8 0 0 1 -8 -8 v-22 a8 8 0 0 1 8 -8z"/>
      <rect class="m" x="20" y="34" width="18" height="10" rx="4"/><rect class="m" x="42" y="34" width="14" height="10" rx="4"/><rect class="m" x="60" y="34" width="16" height="10" rx="4"/><circle class="c" cx="83" cy="41" r="3.6"/>
      <g><circle class="s" cx="113" cy="34" r="11"/><rect class="c" x="107.5" y="45" width="11" height="8" rx="2"/><path class="v" d="M113 16 v-6 M126 22 l4-4 M100 22 l-4-4"/></g></svg>`,
    'thanh-ngu': `<svg class="pb-ic" viewBox="0 0 132 84" aria-hidden="true"><rect class="n" x="2" y="2" width="128" height="80" rx="16"/>
      <rect class="c" x="40" y="10" width="52" height="20" rx="7"/><path class="v" d="M66 33 v10 M61 38 l5 6 l5 -6"/>
      <rect class="m" x="12" y="52" width="22" height="16" rx="5"/><rect class="m" x="38" y="52" width="16" height="16" rx="5"/>
      <rect class="k vk dash" x="58" y="50" width="54" height="20" rx="7"/><circle class="c" cx="119" cy="64" r="3.2"/></svg>`
  };
  const PB_HANG = [
    { vi: 'Là gì?', en: 'What is it?' },
    { vi: 'Hình thức', en: 'Form' },
    { vi: 'Dùng để làm gì?', en: 'What is it for?' },
    { vi: 'Ví dụ', en: 'Example' }
  ];
  const PB = {
    'ca-dao': {
      sub: 'Folk poem', o: [
        ['Thơ dân gian của người Việt, nhiều bài hát ru được.', 'Vietnamese folk poetry; many are sung as lullabies.'],
        ['<b>Câu thơ lục bát</b>: dòng 6 tiếng, dòng 8 tiếng, có vần.', '<b>Lục bát lines</b>: a 6-syllable line, then an 8-syllable line, linked by rhyme.'],
        ['Bày tỏ <b>tình cảm</b>: thương cha mẹ, anh em, quê hương.', 'To share <b>feelings</b>: love for parents, family and homeland.']
      ], vd: () => `<p class="pb-vd" lang="vi">Bầu ơi thương lấy bí cùng<br>Tuy rằng khác giống nhưng chung một giàn.</p>`
    },
    'tuc-ngu': {
      sub: 'Proverb', o: [
        ['Lời ông bà đúc kết từ kinh nghiệm sống.', 'Wisdom passed down by grandparents, drawn from life experience.'],
        ['<b>Câu nói trọn ý</b>: ngắn, đứng một mình được.', '<b>A complete sentence</b>: short, and it stands on its own.'],
        ['<b>Khuyên bảo</b>, dạy kinh nghiệm sống.', 'To give <b>advice</b> and pass on life lessons.']
      ], vd: () => `<p class="pb-vd" lang="vi">Có chí thì nên.</p>`
    },
    'thanh-ngu': {
      sub: 'Idiom', o: [
        ['Cụm từ cố định, có nghĩa giàu hình ảnh.', 'A fixed phrase with a picture-like meaning.'],
        ['<b>Cụm từ, chưa thành câu</b>: phải ghép vào câu của mình.', '<b>A phrase, not a full sentence</b>: you put it inside your own sentence.'],
        ['<b>Tả</b> người, tả việc cho sinh động.', 'To <b>describe</b> people and things vividly.']
      ], vd: () => `<p class="pb-vd" lang="vi">Nhanh như sóc</p><p class="pb-vd2"><span class="pb-mui" aria-hidden="true">→</span> <span lang="vi">Em chạy <span class="chip">nhanh như sóc</span>.</span></p>`
    }
  };
  const pbO = (t, k) => (k === 3 ? PB[t].vd() : tr(PB[t].o[k][0], PB[t].o[k][1]));
  const pbTen = (t) => `<span lang="vi">${TYPES[t].name}</span>${EN() ? `<small>${PB[t].sub}</small>` : ''}`;
  function phanBiet() {
    const bang = `<table class="pb-bang"><caption class="sr">${tr('Bảng phân biệt ca dao, tục ngữ, thành ngữ', 'Table: folk poem, proverb or idiom')}</caption>
      <thead><tr><td></td>${THU_TU.map((t) => `<th scope="col" style="${cvars(t)}">${PB_IC[t]}<span class="pb-ten">${pbTen(t)}</span></th>`).join('')}</tr></thead>
      <tbody>${PB_HANG.map((h, k) => `<tr><th scope="row">${tr(h.vi, h.en)}</th>${THU_TU.map((t) => `<td style="${cvars(t)}">${pbO(t, k)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const the = `<div class="pb-the">${THU_TU.map((t) => `<article class="pb-1" style="${cvars(t)}"><header>${PB_IC[t]}<h3>${pbTen(t)}</h3></header>
      <dl>${PB_HANG.map((h, k) => `<div><dt>${tr(h.vi, h.en)}</dt><dd>${pbO(t, k)}</dd></div>`).join('')}</dl></article>`).join('')}</div>`;
    const en = EN() ? '' : `<div class="en-text" id="pb-en" hidden>${THU_TU.map((t) => `<p><b>${TYPES[t].name} (${PB[t].sub.toLowerCase()}):</b> ${PB[t].o.map((x) => x[1]).join(' ')}</p>`).join('')}</div>`;
    return `<section class="section phan-biet"><div class="section-head"><h2>${tr('Phân biệt ca dao – tục ngữ – thành ngữ', 'Ca dao, tục ngữ or thành ngữ? Telling them apart')}</h2>${enBtn('pb-en')}</div>${bang}${the}${en}</section>`;
  }
  const dongCau = (it) => `<li><a class="dc" href="#cau-${it.id}" style="${cvars(it.type)}"><span class="num">${numIn(it)}</span>
      <span class="t"><span lang="vi">${esc(firstLine(it))}</span>${it.lines ? `<small lang="vi">${esc(it.lines[1])}${it.lines.length > 2 ? ' …' : ''}</small>` : ''}${nhanThu(it.id === BAI_THU)}</span>${S.stickers[it.id] ? I.sticker(it.type) : ''}</a></li>`;
  const phan = (t) => `<section class="section phan" id="phan-${t}" style="${cvars(t)}"><div class="phan-head"><div><h2>${tName(t)}</h2><p>${tShort(t)} · ${tr(`${ofType(t).length} câu`, `${ofType(t).length} sayings`)}</p></div>
      <div class="phan-cong">${meter(nStick(t), ofType(t).length)}<a class="btn small" href="#${t}">${tr('Xem tranh, tìm câu', 'Pictures and search')} ›</a></div></div>
      <ol class="ds-cau">${ofType(t).map(dongCau).join('')}</ol></section>`;
  function viewHome() {
    return `<section class="kb-bn bn2d" data-ttv-banner="kho-bau" aria-labelledby="kb-tieu-de">
        <div class="bn2d-tranh" aria-hidden="true"><svg class="bn2d-nen" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" focusable="false"><rect class="bn-troi" width="1200" height="400"/><circle class="bn-mt" cx="640" cy="80" r="44"/><g class="bn-may bn-may-troi"><rect x="90" y="58" width="150" height="38" rx="19"/><circle cx="140" cy="58" r="28"/><circle cx="188" cy="64" r="20"/><rect x="760" y="44" width="120" height="30" rx="15"/><circle cx="800" cy="44" r="21"/><circle cx="838" cy="50" r="15"/><rect x="1040" y="118" width="96" height="24" rx="12"/><circle cx="1072" cy="118" r="15"/></g><path class="bn-doi1" d="M0 316 Q160 268 330 298 T660 290 T980 296 T1200 282 V400 H0Z"/><path class="bn-doi2" d="M0 350 Q210 314 430 338 T850 332 T1200 326 V400 H0Z"/><path class="bn-doi3" d="M0 384 Q300 362 600 378 T1200 370 V400 H0Z"/></svg><div class="bn2d-cd"><svg class="bn2d-cd-svg" viewBox="0 0 560 400" focusable="false"><ellipse class="bn-doi1" cx="290" cy="374" rx="250" ry="26"/><g><path class="kb-go-dam" d="M96 372 C104 320 108 262 104 200 L144 200 C140 262 146 320 160 372Z"/><path class="bn-net kb-re" d="M84 196 C78 250 82 300 76 360 M168 200 C176 250 170 300 182 352 M58 190 C54 230 56 262 52 300 M196 196 C202 236 198 270 206 312"/><g class="kb-la"><circle cx="70" cy="160" r="60"/><circle cx="132" cy="112" r="74"/><circle cx="200" cy="158" r="58"/><circle cx="128" cy="186" r="56"/><circle cx="34" cy="196" r="36"/><circle cx="234" cy="200" r="34"/></g><g class="bn-doi3"><circle cx="104" cy="96" r="30"/><circle cx="176" cy="132" r="24"/><circle cx="58" cy="152" r="22"/><circle cx="150" cy="178" r="20"/></g></g><g class="bn-mt" opacity=".75"><path d="M318 258 L262 120 L320 132Z"/><path d="M392 256 L392 92 L436 104Z"/><path d="M466 258 L536 136 L548 180Z"/></g><path class="kb-go-dam" d="M300 262 L318 192 Q395 170 472 192 L490 262Z"/><path class="kb-go" d="M308 254 L322 200 Q395 182 468 200 L482 254Z"/><path class="bn-sao" d="M352 252 L362 190 L378 188 L368 252Z M412 252 L414 186 L430 188 L428 252Z"/><ellipse class="bn-mt" cx="395" cy="262" rx="98" ry="12"/><rect class="kb-go" x="286" y="262" width="218" height="96" rx="14"/><rect class="kb-go-dam" x="286" y="262" width="218" height="16" rx="6"/><rect class="bn-sao" x="320" y="262" width="20" height="96"/><rect class="bn-sao" x="450" y="262" width="20" height="96"/><rect class="bn-sao" x="378" y="284" width="34" height="40" rx="8"/><circle class="kb-go-dam" cx="395" cy="300" r="5"/><rect class="kb-go-dam" x="393" y="302" width="4" height="12" rx="2"/><g transform="rotate(-14 488 186)"><rect class="bn-rom" x="440" y="150" width="96" height="74" rx="6"/><rect class="bn-goc-dam" x="432" y="144" width="12" height="86" rx="6"/><rect class="bn-goc-dam" x="532" y="144" width="12" height="86" rx="6"/><path class="bn-net kb-dong-chu" d="M456 168 H520 M456 184 H512 M456 200 H522"/></g><g class="kb-xu"><circle cx="270" cy="356" r="16"/><circle cx="514" cy="352" r="14"/><circle cx="540" cy="370" r="13"/><circle cx="246" cy="376" r="12"/><circle cx="300" cy="380" r="13"/></g><g class="bn-goc-dam"><rect x="265" y="351" width="10" height="10" rx="1"/><rect x="509" y="347" width="10" height="10" rx="1"/><rect x="536" y="366" width="8" height="8" rx="1"/><rect x="242" y="372" width="8" height="8" rx="1"/><rect x="296" y="376" width="8" height="8" rx="1"/></g><g class="bn-sao bn-dong kb-lap"><path d="M262 220 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/><path d="M520 268 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M350 140 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/></g></svg><img class="bn2d-trau" src="${IMG('peeking')}" alt="" width="488" height="300" draggable="false"></div></div>
        <div class="bn2d-chu"><p class="eyebrow bn-nhan-nho">${tr('Góc đọc hiểu', 'Reading corner')} · Trường Tiếng Việt Của Em</p>
          <h1 id="kb-tieu-de" lang="vi">Kho Báu <span>Lời Ông Bà</span></h1>
          ${EN() ? '<p class="eyebrow bn-nhan-nho" style="margin-top:2px">The Treasure of Grandparents’ Sayings</p>' : ''}
          <p class="lead bn-phu">${tr('Ca dao, tục ngữ, thành ngữ là những lời hay ý đẹp ông bà để lại.', 'Vietnamese folk poems (ca dao), proverbs (tục ngữ) and idioms (thành ngữ) are wise and beautiful words passed down by our grandparents.')}</p>
          <div class="row hero-nut">${THU_TU.map((t) => `<button class="btn small toi-phan" data-act="toi-phan" data-t="${t}" style="${cvars(t)}">${tOne(t)}</button>`).join('')}
            <a class="ttv-nut-phu ttv-nut-nho so-tay" href="https://vietclass.cvcec.org/guide-book/#goc-khobau" data-ttv-so-tay="khobau">${tr('Sổ tay hướng dẫn', 'Guide book')}</a></div></div>
      </section>
      ${phanBiet()}
      ${THU_TU.map(phan).join('')}`;
  }
  const bookCard = () => `<a class="game-card" href="#so-suu-tam"><span class="gi" style="--gbg:var(--straw-l)">${I.star()}</span><span><h3>${tr('Sổ sưu tầm', 'Collection book')}</h3><p>${tr('Xem các viên ngọc, ngôi sao và huy hiệu các bạn đã có.', 'See the gems, stars and badges you have collected.')}</p></span></a>`;
  const gameCard = (g) => `<a class="game-card" href="#choi-${g.id}"><span class="gi" style="--gbg:${g.bg}">${G_ICON[g.id]}</span><span><h3>${gName(g)}</h3><p>${gDesc(g)}</p>${nhanThu(false)}${S.best[g.id] ? `<span class="best">${[1, 2, 3].map((k) => I.star(k <= S.best[g.id])).join('')}</span>` : ''}</span></a>`;

  /* ── KHO ── */
  function viewLib(t) {
    const list = ofType(t);
    return `<section class="lib-head" style="${cvars(t)}"><div><p class="crumbs"><a href="#">${tr('Trang đầu', 'Home')}</a> › ${tr('Kho báu', 'Treasure')}</p><h1>${tName(t)}</h1><p class="def">${tDef(t)}</p>
        <div class="row" style="margin-top:12px">${enBtn('lib-en')}<div style="flex:1;min-width:160px;max-width:300px">${meter(nStick(t), list.length)}</div></div>${EN() ? '' : `<p class="en-text" id="lib-en" hidden>${TYPES[t].defEn}</p>`}</div>
        <img src="${IMG(t === 'ca-dao' ? 'listening' : t === 'tuc-ngu' ? 'thinking' : 'reading')}" alt=""></section>
      <div class="lib-tools"><label class="search">${I.search}<input id="q" type="search" placeholder="${tr('Tìm câu… (ví dụ: nước, trâu)', 'Search… (e.g. nước, trâu)')}" aria-label="${tr('Tìm câu', 'Search sayings')}"></label>
        <a class="btn small" href="#choi-dien-tu" data-act="play-kho" data-kho="${t}">${tr('Chơi với kho này', 'Play with this chest')}</a></div>
      <div class="cards" id="cards">${list.map(cardHTML).join('')}</div><p class="empty" id="none" hidden>${tr('Chưa tìm thấy câu nào. Các bạn thử từ khác nhé!', 'No sayings found. Try another word!')}</p>`;
  }

  /* ── MỘT CÂU ── */
  function viewItem(id) {
    const it = byId[id]; if (!it) return viewHome();
    const list = ofType(it.type), k = list.indexOf(it), prev = list[k - 1], next = list[k + 1], en = EN();
    let say;
    if (it.lines) {
      const rh = rhymePairs(it);
      say = `<div class="poem" id="poem" lang="vi">${it.lines.map((l, li) => `<div class="ln ${l.split(' ').length === 6 ? 'l6' : 'l8'}">${l.split(' ').map((w, wi) => { const r = rh[li + ':' + wi]; return `<span class="syl${r ? ' rh' : ''}" ${r ? `style="--rh:${r}"` : ''}>${esc(w)}<span class="no">${wi + 1}</span></span>`; }).join('')}</div>`).join('')}</div>
        <p class="rh-legend counting-only">${tr('Thơ lục bát: dòng 6 tiếng, dòng 8 tiếng. Tiếng thứ 6 của dòng 6 vần với tiếng thứ 6 của dòng 8; tiếng thứ 8 lại vần với tiếng thứ 6 của dòng sau. Những tiếng cùng màu là vần với nhau.', 'Lục bát poetry: a 6-syllable line, then an 8-syllable line. Syllable 6 of the 6-syllable line rhymes with syllable 6 of the 8-syllable line; syllable 8 then rhymes with syllable 6 of the next line. Syllables of the same colour rhyme.')}</p>`;
    } else {
      // chế độ English: nghĩa tiếng Anh từng tiếng hiện sẵn
      say = `<p class="big-say" lang="vi">${esc(it.text)}</p><div class="chips${en ? ' show-en' : ''}" id="chips">${it.words.map(([vi, e]) => `<button class="chip-w" data-act="chip" aria-pressed="false"><span lang="vi">${esc(vi)}</span><small lang="en">${esc(e)}</small></button>`).join('')}</div>`;
    }
    const blocks = [];
    if (it.den) blocks.push(`<div class="blk"><h3>${tr('Nghĩa đen', 'Literal meaning')}</h3><p lang="vi">${esc(it.den)}</p></div>`);
    blocks.push(`<div class="blk main"><h3>${it.den ? tr('Nghĩa bóng', 'Figurative meaning') : tr('Ý nghĩa', 'Meaning')}</h3>${en ? `<p>${esc(it.en)}</p><p lang="vi" style="margin-top:6px">${esc(it.nghia)}</p>` : `<p>${esc(it.nghia)}</p>`}</div>`);
    if (it.hard) blocks.push(`<div class="blk"><h3>${tr('Từ khó', 'Difficult words')}</h3><ul class="hard" lang="vi">${it.hard.map(([w, m]) => `<li><b>${esc(w)}:</b> ${esc(m)}</li>`).join('')}</ul></div>`);
    blocks.push(`<div class="blk"><h3>${tr('Ví dụ', 'Example')}</h3><p lang="vi">${esc(it.vidu)}</p></div>`);
    const got = !!S.stickers[it.id];
    const wordsOn = !!en;
    return `<p class="crumbs"><a href="#">${tr('Trang đầu', 'Home')}</a> › <a href="#${it.type}">${tName(it.type)}</a> › ${tr('Câu', 'Saying')} ${k + 1}/${list.length}</p>
      <div class="detail" style="${cvars(it.type)}">
        <div class="art">${ART.scene(it.id)}</div>
        <div id="detail-body">
          <span class="kind">${tOne(it.type)}</span>
          ${say}
          <div class="row"><button class="btn small" data-act="speak" data-id="${it.id}">${I.speak} ${tr('Nghe đọc', 'Listen')}</button>${it.lines ? `<button class="btn small" data-act="count" aria-pressed="false">${tr('Đếm tiếng &amp; tìm vần', 'Count syllables &amp; find rhymes')}</button>` : `<button class="btn small" data-act="all-en" aria-pressed="${wordsOn}">${wordsOn ? tr('Ẩn nghĩa từng tiếng', 'Hide word meanings') : tr('Hiện nghĩa từng tiếng', 'Show word meanings')}</button>`}${enBtn('item-en', 'English')}</div>
          <div class="en-text" id="item-en" ${enHid()}><p>${esc(it.en)}</p><p style="margin-top:6px"><b>Similar in English:</b> ${esc(it.enEq)}</p></div>
          <div class="blocks">${blocks.join('')}</div>
          <div class="collect" id="collect">${collectInner(it, got)}</div>
          <nav class="pager" aria-label="${tr('Chuyển câu', 'Sayings')}">${prev ? `<a class="btn small" href="#cau-${prev.id}">${tr('‹ Câu trước', '‹ Previous')}</a>` : '<span></span>'}${next ? `<a class="btn small" href="#cau-${next.id}">${tr('Câu sau ›', 'Next ›')}</a>` : `<a class="btn small" href="#tro-choi">${tr('Chơi trò chơi ›', 'Play games ›')}</a>`}</nav>
        </div>
      </div>`;
  }
  const collectInner = (it, got) => {
    const best = S.practice[it.id] || 0;
    return `<img src="${IMG(got ? 'thumbs-up' : 'peeking')}" alt=""><div class="txt"><b>${tr('Luyện tập 4 bài nhỏ', '4 short exercises')}</b>
      <span class="sub">${P_STEPS.map(pName).join(' · ')}</span>
      <span class="sub">${got ? tr('Câu này đã có trong Sổ sưu tầm. Luyện lại để nhớ lâu hơn nhé!', 'This saying is already in your Collection book. Practise again to remember it longer!') : tr('Đọc xong rồi? Các bạn làm 4 bài nhỏ để cất câu này vào Sổ sưu tầm nhé!', 'Finished reading? Do 4 short exercises to keep this saying in your Collection book!')}</span>
      ${best ? `<span class="mini-stars" aria-label="${tr(`Kết quả tốt nhất ${best} sao`, `Best result: ${best} star${best > 1 ? 's' : ''}`)}">${[1, 2, 3].map((k) => I.star(k <= best)).join('')}</span>` : ''}</div>
      <button class="btn primary" data-act="p-open" data-id="${it.id}">${got ? tr('Luyện lại', 'Practise again') : tr('Bắt đầu luyện tập', 'Start practising')}</button>`;
  };

  /* ── LUYỆN TẬP sau mỗi câu: Điền từ · Xếp câu · Hiểu nghĩa · Chọn tranh ── */
  const P_STEPS = [
    { key: 'dien', name: 'Điền từ', nameEn: 'Fill the gap', ask: 'Chọn tiếng còn thiếu trong câu.', en: 'Choose the missing word.' },
    { key: 'xep', name: 'Xếp câu', nameEn: 'Word order', ask: 'Bấm các tiếng theo đúng thứ tự để xếp lại câu.', en: 'Tap the words in the right order to rebuild the saying.' },
    { key: 'nghia', name: 'Hiểu nghĩa', nameEn: 'Meaning', ask: 'Câu này có nghĩa là gì? Chọn cách giải thích đúng.', en: 'What does this saying mean? Choose the correct explanation.' },
    { key: 'tranh', name: 'Chọn tranh', nameEn: 'Pick the picture', ask: 'Tranh nào đúng với câu này?', en: 'Which picture matches this saying?' }
  ];
  const pName = (s) => tr(s.name, s.nameEn);
  const PART = { dong: ['Dòng đầu của bài ca dao', 'The first line of the folk poem'], nua: ['Nửa đầu của câu', 'The first half of the saying'] };
  const lastSentence = (s) => { const p = s.split(/(?<=[.!?])\s+/); return p[p.length - 1]; };
  const shortMeaning = (it) => (it.lines ? lastSentence(it.nghia) : it.nghia);
  function distract(it, n) {
    const ok = ITEMS.filter((o) => o.id !== it.id && !o.tags.some((t) => it.tags.includes(t)));
    return shuffle(ok.filter((o) => o.type === it.type)).concat(shuffle(ok.filter((o) => o.type !== it.type))).slice(0, n);
  }
  const orderSource = (it) => (it.lines ? it.lines[0] : it.text.split(' ').length <= 9 ? it.text : it.halves[0]);
  let P = null;
  function newPractice(id) {
    const it = byId[id], ans = bare(tokAt(it, it.blank.at)), target = orderSource(it).split(' ').map(bare);
    let tiles; do { tiles = shuffle(target.map((t) => ({ t }))); } while (tiles.length > 1 && tiles.every((x, k) => x.t === target[k]));
    P = {
      id, step: 0, score: 0, first: true, solved: false, wrong: new Set(), loi: null, done: false, stars: 0, t0: Date.now(),
      dien: { ans, opts: shuffle([ans, ...it.blank.opts]) },
      xep: { target, tiles, ans: [], part: it.lines ? 'dong' : orderSource(it) !== it.text ? 'nua' : '' },
      nghia: shuffle([it, ...distract(it, 2)]).map((o) => ({ id: o.id, t: shortMeaning(o), en: o.en })),
      tranh: shuffle([it.id, ...distract(it, 2).map((o) => o.id)]),
      say: ['Mình cùng luyện tập nhé! Các bạn đọc thật kỹ rồi chọn nha.', 'Let’s practise together! Read carefully, then choose.'], mood: 'reading'
    };
  }
  const sayingHTML = (it) => (it.lines ? it.lines.map((l) => `<span class="ln">${esc(l)}</span>`).join('') : esc(it.text));
  function practiceHTML() {
    const it = byId[P.id], st = P_STEPS[P.step], list = ofType(it.type), next = list[list.indexOf(it) + 1], en = EN();
    const steps = `<ol class="steps">${P_STEPS.map((s, k) => `<li class="${P.done || k < P.step ? 'done' : k === P.step ? 'on' : ''}"><b>${k + 1}</b> ${pName(s)}</li>`).join('')}</ol>`;
    let body;
    if (P.done) {
      body = `<div class="end"><img src="${IMG(P.stars === 3 ? 'cheer' : 'thumbs-up')}" alt="Trâu Con"><h2>${P.stars === 3 ? tr('Xuất sắc! Các bạn đúng hết ngay lần đầu!', 'Excellent! You got everything right the first time!') : P.stars === 2 ? tr('Giỏi lắm! Các bạn hoàn thành rồi!', 'Well done! You finished!') : tr('Hoàn thành rồi! Luyện lại để được 3 sao nhé!', 'Finished! Practise again to get 3 stars!')}</h2>
        <div class="stars">${[1, 2, 3].map((k) => I.star(k <= P.stars)).join('')}</div>
        <p>${tr(`Câu <b lang="vi">${esc(firstLine(it))}</b> đã nằm trong Sổ sưu tầm của các bạn.`, `<b lang="vi">${esc(firstLine(it))}</b> is now in your Collection book.`)}</p>
        <div class="row"><button class="btn" data-act="p-again">${tr('Luyện lại', 'Practise again')}</button>${next ? `<button class="btn primary" data-act="p-go" data-id="${next.id}">${tr('Sang câu sau ›', 'Next saying ›')}</button>` : `<button class="btn primary" data-act="p-go" data-id="">${tr(`Về kho ${esc(TYPES[it.type].name)}`, `Back to ${tName(it.type)}`)}</button>`}<button class="btn" data-act="p-close">${tr('Đóng', 'Close')}</button></div></div>`;
    } else {
      const head = en ? `<div class="px-ask"><p>${st.en}</p></div>` : `<div class="px-ask"><p>${st.ask}</p>${enBtn('px-en')}</div><p class="en-text" id="px-en" hidden>${st.en}</p>`;
      let q = '';
      if (st.key === 'dien') {
        const lines = (it.lines || [it.text]).map((l, li) => `<span class="ln">${l.split(' ').map((w, wi) => li === it.blank.at[0] && wi === it.blank.at[1] ? `<span class="blank${P.solved ? ' filled' : ''}">${P.solved ? esc(w) : '&nbsp;'}</span>` : esc(w)).join(' ')}</span>`).join('');
        q = `<p class="q-text${it.lines ? ' poem-q' : ''}" lang="vi">${lines}</p><div class="opts" lang="vi">${P.dien.opts.map((o) => `<button class="opt${P.wrong.has(o) ? ' wrong' : ''}${P.solved && o === P.dien.ans ? ' right' : ''}" data-act="p-ans" data-v="${esc(o)}" ${P.solved || P.wrong.has(o) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
      } else if (st.key === 'xep') {
        const x = P.xep;
        q = `${x.part ? `<p class="px-note">${tr(...PART[x.part])}</p>` : ''}<div class="tiles answer${P.solved ? ' ok' : ''}" id="px-ansrow" aria-label="${tr('Câu của các bạn', 'Your sentence')}">${x.ans.map((k, pos) => `<button class="tile in" lang="vi" data-act="p-untile" data-pos="${pos}" ${P.solved ? 'disabled' : ''}>${esc(x.tiles[k].t)}</button>`).join('') || `<span class="px-hint">${tr('Bấm các tiếng bên dưới…', 'Tap the words below…')}</span>`}</div>
          ${P.solved ? '' : `<div class="tiles" lang="vi">${x.tiles.map((t, k) => `<button class="tile${x.ans.includes(k) ? ' used' : ''}" data-act="p-tile" data-k="${k}">${esc(t.t)}</button>`).join('')}</div>
          <div class="next-row"><button class="btn small" data-act="p-hint">${tr('Gợi ý một tiếng', 'Show one word')}</button></div>`}`;
      } else if (st.key === 'nghia') {
        // chế độ English: các cách giải thích bằng tiếng Anh (người học chưa đọc được lời giải thích tiếng Việt)
        q = `<p class="q-text${it.lines ? ' poem-q' : ''}" lang="vi">${sayingHTML(it)}</p><div class="opts col">${P.nghia.map((o) => `<button class="opt long${P.wrong.has(o.id) ? ' wrong' : ''}${P.solved && o.id === it.id ? ' right' : ''}" ${en ? '' : 'lang="vi" '}data-act="p-ans" data-v="${o.id}" ${P.solved || P.wrong.has(o.id) ? 'disabled' : ''}>${esc(en ? o.en : o.t)}</button>`).join('')}</div>`;
      } else {
        q = `<p class="q-text${it.lines ? ' poem-q' : ''}" lang="vi">${sayingHTML(it)}</p><div class="pics">${P.tranh.map((id, k) => `<button class="pic-opt${P.wrong.has(id) ? ' wrong' : ''}${P.solved && id === it.id ? ' right' : ''}" data-act="p-ans" data-v="${id}" aria-label="${tr('Tranh', 'Picture')} ${k + 1}" ${P.solved || P.wrong.has(id) ? 'disabled' : ''}>${ART.scene(id)}</button>`).join('')}</div>`;
      }
      body = `${head}<div class="px-q">${q}</div>
        ${P.solved ? `<div class="next-row"><button class="btn primary" data-act="p-next">${P.step < 3 ? tr('Bài tiếp ›', 'Next exercise ›') : tr('Xem kết quả', 'See results')}</button></div>` : ''}
        <div class="trau-say"><img src="${IMG(P.mood)}" alt="Trâu Con"><p aria-live="polite">${esc(sayTxt(P.say))}</p></div>`;
    }
    return `<div class="px-box" role="dialog" aria-modal="true" aria-labelledby="px-title"><div class="px-head"><h2 id="px-title">${tr('Luyện tập', 'Practice')}: <span lang="vi">${esc(firstLine(it))}</span></h2><button class="px-close" data-act="p-close" aria-label="${tr('Đóng', 'Close')}">×</button></div>${steps}${body}</div>`;
  }
  function drawPx(shakeSel) {
    const px = document.getElementById('px'); px.innerHTML = practiceHTML();
    if (shakeSel) { const el = px.querySelector(shakeSel); if (el) { void el.offsetWidth; el.classList.add('shake'); } }
  }
  function openPx() {
    let px = document.getElementById('px');
    if (!px) { px = document.createElement('div'); px.id = 'px'; px.className = 'px'; document.body.appendChild(px); }
    px.hidden = false; document.documentElement.classList.add('px-open'); drawPx();
    const c = px.querySelector('.px-close'); if (c) c.focus({ preventScroll: true });
  }
  function closePx() {
    const px = document.getElementById('px'); if (px) { px.hidden = true; px.innerHTML = ''; }
    document.documentElement.classList.remove('px-open'); P = null;
    if (location.hash.startsWith('#cau-')) { const box = document.getElementById('collect'); const it = byId[location.hash.slice(5)]; if (box && it) box.innerHTML = collectInner(it, !!S.stickers[it.id]); }
  }
  function pSolve(ok, shakeSel) {
    if (ok) {
      P.solved = true; if (P.first) P.score++;
      const d = P.first ? 1 : 0;
      ghiKQ({ bai: P.id, hoatDong: HD_LUYEN[P_STEPS[P.step].key], soTroChoi: 4, diem: d, diemToiDa: 1, sao: saoTheoTiLe(d, 1), thoiGianGiay: giay(P.t0), cau: [pCau()] });
      P.say = pickSay('ok'); P.mood = rand(['cheer', 'thumbs-up']); sfx.ok(); drawPx(); }
    else { P.first = false; P.say = pickSay('bad'); P.mood = 'thinking'; sfx.bad(); drawPx(shakeSel); }
  }
  /* một câu cho bước luyện đang làm: Điền từ → viet; Xếp câu → ngu-phap (trat-tu); Hiểu nghĩa, Chọn tranh → van-hoa (nghia) */
  function pCau() {
    const it = byId[P.id], key = P_STEPS[P.step].key, ma = P.id + '-' + key;
    if (key === 'dien') return mot(ma, P.dien.ans, P.first, 'viet', P.loi || 'nghia');
    if (key === 'xep') return mot(ma, P.xep.target.join(' '), P.first, 'ngu-phap', 'trat-tu');
    return mot(ma, firstLine(it), P.first, 'van-hoa', 'nghia');
  }
  function pFinish() {
    P.done = true; P.stars = P.score === 4 ? 3 : P.score === 3 ? 2 : 1;
    if (!S.stickers[P.id]) S.stickers[P.id] = Date.now();
    S.practice[P.id] = Math.max(S.practice[P.id] || 0, P.stars); S.stars += P.stars; save();
    sfx.win(); confetti(P.stars * 15); drawPx();
  }
  function rhymePairs(it) {
    const cols = ['#F6D36B', '#B9D7A6', '#BFDCEB', '#F2C2D0'], out = {}; let c = 0;
    for (let i = 0; i < it.lines.length; i++) {
      const n = it.lines[i].split(' ').length;
      if (n === 6 && it.lines[i + 1]) { out[i + ':5'] = out[i + 1 + ':5'] = out[i + ':5'] || cols[c++ % 4]; }
      if (n === 8 && it.lines[i + 1]) { out[i + ':7'] = out[i + 1 + ':5'] = cols[c++ % 4]; }
    }
    return out;
  }

  /* ── SỔ SƯU TẦM ── */
  function viewBook() {
    const total = nStick();
    const badge = (on, title, sub, c) => `<div class="badge${on ? '' : ' off'}"><svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="21" fill="${c}"/><path d="M23 9l4 8.4 9.2 1.1-6.8 6.3 1.8 9L23 29.4l-8.2 4.4 1.8-9-6.8-6.3 9.2-1.1z" fill="#F6D36B"/></svg><div><b>${title}</b><span>${sub}</span></div></div>`;
    const msg = total === 0 ? tr('Sổ còn trống. Các bạn mở một kho báu, đọc một câu rồi làm 4 bài luyện tập nhỏ nhé.', 'Your book is still empty. Open a treasure chest, read a saying, then do its 4 short exercises.')
      : total === 60 ? tr('Các bạn đã sưu tầm đủ 60 viên ngọc! Mình tự hào về các bạn lắm!', 'You have collected all 60 gems! I am so proud of you!')
      : tr(`Các bạn đã có ${total} viên ngọc. Còn ${60 - total} viên nữa thôi!`, `You have ${total} gem${total > 1 ? 's' : ''}. Only ${60 - total} more to go!`);
    return `<section class="book-head"><img src="${IMG(total >= 30 ? 'cheer' : 'reading')}" alt=""><div><h1>${tr('Sổ sưu tầm', 'Collection book')}</h1><p>${msg}</p>
        <div class="stats"><span class="stat"><b>${total}</b>/60 ${tr('câu', 'sayings')}</span><span class="stat"><b>${S.stars}</b> ${tr('ngôi sao', 'stars')}</span><span class="stat"><b>${S.played}</b> ${tr('lượt chơi', 'rounds played')}</span></div></div></section>
      <section class="section"><div class="section-head"><h2>${tr('Huy hiệu', 'Badges')}</h2></div><div class="badges">
        ${badge(nStick('thanh-ngu') === 20, tr('Nhà thám hiểm Thành ngữ', 'Idiom Explorer'), tr('Sưu tầm đủ 20 thành ngữ', 'Collect all 20 idioms'), '#3B7443')}
        ${badge(nStick('tuc-ngu') === 20, tr('Nhà thông thái Tục ngữ', 'Proverb Sage'), tr('Sưu tầm đủ 20 tục ngữ', 'Collect all 20 proverbs'), '#905826')}
        ${badge(nStick('ca-dao') === 20, tr('Nghệ sĩ Ca dao', 'Folk Poem Artist'), tr('Sưu tầm đủ 20 ca dao', 'Collect all 20 folk poems'), '#A24939')}
        ${badge(GAMES.every((g) => S.best[g.id]), tr('Vua trò chơi', 'Game Champion'), tr('Chơi đủ cả 7 trò', 'Play all 7 games'), '#7FB3D9')}
        ${badge(S.stars >= 50, tr('Ngôi sao sáng', 'Shining Star'), tr('Đạt 50 ngôi sao', 'Earn 50 stars'), '#DDAA55')}</div></section>
      ${TK.map((t) => `<section class="section"><div class="section-head"><h2>${tName(t)}</h2><p>${nStick(t)}/20</p></div><div class="slots">${ofType(t).map((it) => S.stickers[it.id]
        ? `<a class="slot got" href="#cau-${it.id}" style="${cvars(t)}"><div class="pic">${ART.scene(it.id)}</div><div class="t" lang="vi">${esc(firstLine(it))}</div></a>`
        : `<a class="slot" href="#cau-${it.id}"><div class="pic"><span class="q">?</span></div><div class="t">${tr('Câu', 'Saying')} ${numIn(it)}</div></a>`).join('')}</div></section>`).join('')}
      <section class="section"><p style="color:var(--muted)">${tr('Tiến độ được lưu trên máy này. Đổi máy khác sẽ bắt đầu lại từ đầu.', 'Progress is saved on this device. On another device you will start from the beginning.')}</p>
        <div class="confirm" id="reset-box"><button class="btn small" data-act="reset-ask">${tr('Xoá tiến độ trên máy này', 'Clear progress on this device')}</button></div></section>`;
  }

  /* ── TRÒ CHƠI ── */
  function viewGames() {
    return `<section class="lib-head" style="--c:var(--ink);--cbg:var(--card)"><div><p class="crumbs"><a href="#">${tr('Trang đầu', 'Home')}</a> › ${tr('Trò chơi', 'Games')}</p><h1>${tr('Bảy trò chơi', 'Seven games')}</h1><p class="def">${tr('Mỗi trò có 8 đến 12 câu. Trả lời đúng ngay lần đầu được tính điểm. Hết lượt, các bạn nhận tới 3 ngôi sao.', 'Each game has 8 to 12 questions. Answers that are right the first time score a point. At the end of a round you earn up to 3 stars.')}</p></div><img src="${IMG('cheer')}" alt=""></section>
      <div class="games" style="margin-top:20px">${GAMES.map(gameCard).join('')}${bookCard()}</div>`;
  }

  let G = null; // trạng thái trò chơi đang chơi
  const gdef = (id) => GAMES.find((g) => g.id === id);
  function pool(kho, filter) { return ITEMS.filter((i) => (kho === 'all' || i.type === kho) && (!filter || filter(i))); }

  const ENG = {
    'dien-tu': {
      init(g) { g.q = pick(pool(g.kho), 10).map((it) => ({ it, opts: shuffle([bare(tokAt(it, it.blank.at)), ...it.blank.opts]) })); },
      view(g) {
        const { it, opts } = g.q[g.i], ans = bare(tokAt(it, it.blank.at));
        const lines = (it.lines || [it.text]).map((l, li) => `<span class="ln">${l.split(' ').map((w, wi) => li === it.blank.at[0] && wi === it.blank.at[1] ? `<span class="blank${g.solved ? ' filled' : ''}">${g.solved ? esc(w) : '&nbsp;'}</span>` : esc(w)).join(' ')}</span>`).join('');
        return `<div class="q-grid"><div class="q-art">${ART.scene(it.id)}</div><div><span class="kind" style="${cvars(it.type)}">${tOne(it.type)}</span><p class="q-text${it.lines ? ' poem-q' : ''}" lang="vi" style="margin-top:10px">${lines}</p>
          <div class="opts" lang="vi">${opts.map((o) => `<button class="opt${g.wrong.has(o) ? ' wrong' : ''}${g.solved && o === ans ? ' right' : ''}" data-act="ans" data-v="${esc(o)}" ${g.solved || g.wrong.has(o) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div></div></div>
          ${g.solved ? `<div class="reveal"><b>${tr('Nghĩa', 'Meaning')}:</b> ${meaning(it)}</div>${nextRow(g)}` : ''}`;
      },
      answer(g, v) { const it = g.q[g.i].it; return v === bare(tokAt(it, it.blank.at)); }
    },
    'xep-chu': {
      init(g) {
        g.q = pick(pool(g.kho, (i) => i.xep !== false && (i.lines ? true : i.text.split(' ').length <= 8)), 8).map((it) => {
          const target = (it.lines ? it.lines[0] : it.text).split(' ').map(bare);
          let tiles; do { tiles = shuffle(target.map((t, k) => ({ t, k }))); } while (tiles.length > 1 && tiles.every((x, k) => x.t === target[k]));
          return { it, target, tiles, ans: [] };
        });
      },
      view(g) {
        const q = g.q[g.i], it = q.it;
        return `<div class="q-grid"><div class="q-art">${ART.scene(it.id)}</div><div><span class="kind" style="${cvars(it.type)}">${tOne(it.type)}${it.lines ? tr(' · dòng đầu', ' · first line') : ''}</span><p style="margin-top:10px"><b>${tr('Gợi ý', 'Hint')}:</b> ${it.lines ? `${tr('Dòng sau của bài là', 'The next line of the poem is')}: <i lang="vi">${esc(it.lines[1])}</i>` : tr(esc(it.den || it.nghia), esc(it.en))}</p></div></div>
          <div class="tiles answer${g.solved ? ' ok' : ''}" id="ansrow" aria-label="${tr('Câu của các bạn', 'Your sentence')}">${q.ans.map((k, pos) => `<button class="tile in" lang="vi" data-act="untile" data-pos="${pos}" ${g.solved ? 'disabled' : ''}>${esc(q.tiles[k].t)}</button>`).join('') || `<span style="color:var(--muted);font-weight:700;padding:10px">${tr('Bấm các tiếng bên dưới…', 'Tap the words below…')}</span>`}</div>
          ${g.solved ? '' : `<div class="tiles" lang="vi">${q.tiles.map((x, k) => `<button class="tile${q.ans.includes(k) ? ' used' : ''}" data-act="tile" data-k="${k}">${esc(x.t)}</button>`).join('')}</div>`}
          ${g.solved ? `<div class="reveal"><b lang="vi">${esc(firstLine(it))}</b><br>${meaning(it)}</div>${nextRow(g)}` : `<div class="next-row"><button class="btn small" data-act="hint">${tr('Gợi ý một tiếng', 'Show one word')}</button></div>`}`;
      }
    },
    'noi-cau': {
      init(g) {
        const all = pick(pool(g.kho, (i) => !!(i.halves || i.lines)), 8);
        g.rounds = [all.slice(0, 4), all.slice(4, 8)].filter((r) => r.length);
        g.n = g.rounds.length; g.q = g.rounds; g.missed = new Set(); g.score = 0; this.round(g);
      },
      round(g) { const r = g.rounds[g.i]; g.left = r; g.right = shuffle(r); g.done = {}; g.sel = null; g.bad = null; },
      halves: (it) => it.halves || [it.lines[0], it.lines[1]],
      view(g) {
        const cols = [['var(--tn)', 'var(--tn-bg)'], ['var(--tg)', 'var(--tg-bg)'], ['var(--cd)', 'var(--cd-bg)'], ['#3D7FA6', 'var(--sky)']];
        const st = (id) => { const c = g.done[id]; return c === undefined ? '' : `style="--mc:${cols[c][0]};--mbg:${cols[c][1]}"`; };
        const fin = Object.keys(g.done).length === g.left.length;
        return `<p class="ask" style="margin-top:0">${tr(`Lượt ${g.i + 1}/${g.n}: nối ${g.left.length} cặp`, `Round ${g.i + 1}/${g.n}: match ${g.left.length} pairs`)}</p><div class="pairs" lang="vi" style="margin-top:12px">
          <div class="col">${g.left.map((it) => `<button class="p${g.done[it.id] !== undefined ? ' done' : ''}${g.sel === it.id ? ' sel' : ''}" ${st(it.id)} data-act="L" data-id="${it.id}" ${g.done[it.id] !== undefined ? 'disabled' : ''}>${esc(this.halves(it)[0])}</button>`).join('')}</div>
          <div class="col">${g.right.map((it) => `<button class="p${g.done[it.id] !== undefined ? ' done' : ''}${g.bad === it.id ? ' wrong shake' : ''}" ${st(it.id)} data-act="R" data-id="${it.id}" ${g.done[it.id] !== undefined ? 'disabled' : ''}>${esc(this.halves(it)[1])}</button>`).join('')}</div></div>
          ${fin ? nextRow(g, g.i + 1 < g.n ? tr('Lượt tiếp', 'Next round') : tr('Xem kết quả', 'See results')) : ''}`;
      }
    },
    'tham-tu': {
      init(g) {
        const P = pool(g.kho);
        g.q = pick(P, 8).map((it) => {
          const others = shuffle((g.kho === 'all' ? ITEMS : P).filter((o) => o.id !== it.id && !o.tags.some((t) => it.tags.includes(t))));
          return { it, opts: shuffle([it, ...others.slice(0, 2)]) };
        });
      },
      view(g) {
        const { it, opts } = g.q[g.i];
        return `<div class="story-h"><img src="${IMG('reading')}" alt=""><h2 style="font-size:1.2rem">${tr('Chuyện nhỏ số', 'Short story')} ${g.i + 1}</h2></div><p class="story" lang="vi">${esc(it.story)}</p>
          <p class="ask">${tr('Câu nào hợp với câu chuyện này nhất?', 'Which saying fits this story best?')}</p>
          <div class="opts col" lang="vi">${opts.map((o) => `<button class="opt long${g.wrong.has(o.id) ? ' wrong' : ''}${g.solved && o.id === it.id ? ' right' : ''}" data-act="ans" data-v="${o.id}" ${g.solved || g.wrong.has(o.id) ? 'disabled' : ''}>${esc(twoLines(o))}</button>`).join('')}</div>
          ${g.solved ? `<div class="reveal"><b>${tr('Vì sao?', 'Why?')}</b> ${meaning(it)}</div>${nextRow(g)}` : ''}`;
      },
      answer(g, v) { return v === g.q[g.i].it.id; }
    },
    'phan-loai': {
      init(g) { g.q = shuffle(TK.flatMap((t) => pick(ofType(t).filter((i) => i.sort !== false), 4))).map((it) => ({ it })); },
      whyEn: { 'thanh-ngu': 'This is an idiom (thành ngữ): a short phrase that we put inside a sentence to describe people or actions.', 'tuc-ngu': 'This is a proverb (tục ngữ): a complete sentence that gives life experience or advice.', 'ca-dao': 'This is a folk poem (ca dao): lục bát poetry with a 6-syllable line and an 8-syllable line that rhyme.' },
      why: { 'thanh-ngu': 'Đây là thành ngữ: một cụm từ ngắn, mình ghép vào câu để tả người, tả việc.', 'tuc-ngu': 'Đây là tục ngữ: một câu trọn ý, nói lên kinh nghiệm hoặc lời khuyên.', 'ca-dao': 'Đây là ca dao: thơ lục bát, có dòng 6 tiếng và dòng 8 tiếng, có vần với nhau.' },
      view(g) {
        const { it } = g.q[g.i];
        return `<p class="sort-card" lang="vi">${it.lines ? it.lines.slice(0, 2).map(esc).join('<br>') : esc(it.text)}</p>
          <div class="baskets">${TK.map((t) => `<button class="basket${g.wrong.has(t) ? ' wrong' : ''}${g.solved && t === it.type ? ' right' : ''}" style="${cvars(t)}" data-act="ans" data-v="${t}" ${g.solved || g.wrong.has(t) ? 'disabled' : ''}>${I.basket(`var(--${CV[t]})`)}${tName(t)}<small>${tShort(t)}</small></button>`).join('')}</div>
          ${g.solved ? `<div class="reveal">${tr(this.why[it.type], this.whyEn[it.type])}</div>${nextRow(g)}` : g.wrong.size ? `<div class="reveal" style="background:var(--bad-bg)">${tr('Gợi ý', 'Hint')}: ${it.lines ? tr('Câu này có hai dòng thơ, một dòng 6 tiếng và một dòng 8 tiếng.', 'It has two lines of poetry: one with 6 syllables and one with 8 syllables.') : it.type === 'tuc-ngu' ? tr('Câu này đứng một mình đã trọn ý, như một lời khuyên.', 'It is complete on its own, like a piece of advice.') : tr('Câu này là một cụm từ ngắn, mình hay ghép vào câu nói để tả.', 'It is a short phrase that we put inside a sentence to describe something.')}</div>` : ''}`;
      },
      answer(g, v) { return v === g.q[g.i].it.type; }
    },
    'tim-van': {
      init(g) { g.q = pick(ITEMS.filter((i) => i.rhyme), 8).map((it) => ({ it, opts: shuffle([bare(tokAt(it, it.rhyme.hide)), ...it.rhyme.opts]) })); },
      view(g) {
        const { it, opts } = g.q[g.i], R = it.rhyme, partner = bare(tokAt(it, R.with)), ans = bare(tokAt(it, R.hide));
        const lines = it.lines.map((l, li) => `<span class="ln">${l.split(' ').map((w, wi) => {
          if (li === R.hide[0] && wi === R.hide[1]) return `<span class="blank${g.solved ? ' filled' : ''}">${g.solved ? esc(w) : '&nbsp;'}</span>`;
          if (li === R.with[0] && wi === R.with[1]) return `<span class="hl${g.solved ? ' ok' : ''}">${esc(w)}</span>`;
          return esc(w);
        }).join(' ')}</span>`).join('');
        const rule = R.with[0] % 2 === 0 && R.hide[0] === R.with[0] + 1 ? tr('Tiếng thứ 6 của dòng 6 vần với tiếng thứ 6 của dòng 8.', 'Syllable 6 of the 6-syllable line rhymes with syllable 6 of the 8-syllable line.') : tr('Tiếng thứ 8 của dòng 8 vần với tiếng thứ 6 của dòng 6 tiếp theo.', 'Syllable 8 of the 8-syllable line rhymes with syllable 6 of the next 6-syllable line.');
        return `<div class="q-grid"><div class="q-art">${ART.scene(it.id)}</div><div><p class="q-text poem-q" lang="vi">${lines}</p></div></div>
          <p class="ask">${tr('Tiếng nào có vần giống', 'Which word rhymes with')} <span class="hl" lang="vi">${esc(partner)}</span>?</p>
          <div class="opts" lang="vi">${opts.map((o) => `<button class="opt${g.wrong.has(o) ? ' wrong' : ''}${g.solved && o === ans ? ' right' : ''}" data-act="ans" data-v="${esc(o)}" ${g.solved || g.wrong.has(o) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
          ${g.solved ? `<div class="reveal"><b lang="vi">${esc(partner)}</b> – <b lang="vi">${esc(ans)}</b>: ${rule}</div>${nextRow(g)}` : ''}`;
      },
      answer(g, v) { const it = g.q[g.i].it; return v === bare(tokAt(it, it.rhyme.hide)); }
    },
    'lat-the': {
      init(g) {
        const P = pick(pool(g.kho), 6);
        g.cards = shuffle(P.flatMap((it) => [{ id: it.id, k: 'art' }, { id: it.id, k: 'txt' }]));
        g.q = P; g.n = P.length; g.found = 0; g.moves = 0; g.up = []; g.lock = false;
      },
      view(g) {
        return `<div class="memory" id="mem">${g.cards.map((c, k) => `<button class="mcard" data-act="flip" data-k="${k}" aria-label="${tr('Thẻ', 'Card')} ${k + 1}"><span class="in"><span class="face front"><img src="${IMG('peeking')}" alt=""></span><span class="face back" lang="vi">${c.k === 'art' ? ART.scene(c.id) : esc(firstLine(byId[c.id]))}</span></span></button>`).join('')}</div>
          <p class="ask" id="moves">${tr('Số lần lật', 'Flips')}: ${g.moves}</p>`;
      }
    }
  };
  const tokAt = (it, at) => (it.lines || [it.text])[at[0]].split(' ')[at[1]];
  const nextRow = (g, label) => `<div class="next-row"><button class="btn primary" data-act="next">${label || (g.i + 1 < g.n ? tr('Câu tiếp ›', 'Next ›') : tr('Xem kết quả', 'See results'))}</button></div>`;

  function newGame(id, kho) {
    const def = gdef(id); if (!def) return;
    G = { id, kho: def.kinds ? (kho || (G && G.kho) || 'all') : 'all', i: 0, score: 0, solved: false, wrong: new Set(), first: true, say: ['Các bạn sẵn sàng chưa? Mình bắt đầu nhé!', 'Ready? Let’s begin!'], mood: 'wave', over: false, t0: Date.now() };
    ENG[id].init(G);
    if (G.n === undefined) G.n = G.q.length;
  }
  function viewGame(id) {
    if (!G || G.id !== id) newGame(id);
    const def = gdef(id);
    const pct = Math.round(((G.over ? G.n : G.i) / G.n) * 100);
    const kp = def.kinds ? `<div class="kho-pick" role="group" aria-label="${tr('Chọn kho', 'Choose a chest')}">${[['all', tr('Cả ba kho', 'All three chests')], ...TK.map((t) => [t, tName(t)])].map(([k, l]) => `<button data-act="kho" data-kho="${k}" aria-pressed="${G.kho === k}">${l}</button>`).join('')}</div>` : '';
    const label = id === 'noi-cau' ? `${tr('Lượt', 'Round')} ${Math.min(G.i + 1, G.n)}/${G.n}` : id === 'lat-the' ? tr(`Đã ghép ${G.found}/${G.n} cặp`, `Matched ${G.found}/${G.n} pairs`) : `${tr('Câu', 'Question')} ${Math.min(G.i + 1, G.n)}/${G.n}`;
    const body = G.over ? endView() : ENG[id].view(G);
    return `<section class="game"><div class="game-top"><a class="back" href="#tro-choi">${tr('‹ Trò chơi', '‹ Games')}</a><h1>${gName(def)}</h1>${enBtn('g-en')}</div>
      <p class="game-help">${gDesc(def)}</p>${EN() ? '' : `<p class="en-text" id="g-en" hidden>${def.en}</p>`}${kp}
      <div class="progress"><span id="plabel">${G.over ? tr('Xong!', 'Done!') : label}</span><div class="bar"><i id="pbar" style="width:${id === 'lat-the' ? Math.round(G.found / G.n * 100) : pct}%"></i></div><span class="sc">${I.star()} <span id="gscore">${G.score}</span></span></div>
      <div class="stage" id="stage">${body}</div>
      ${G.over ? '' : `<div class="trau-say"><img id="trau-img" src="${IMG(G.mood)}" alt="Trâu Con"><p id="say" aria-live="polite">${esc(sayTxt(G.say))}</p></div>`}</section>`;
  }
  function endView() {
    const stars = G.stars;
    const msg = stars === 3 ? tr('Tuyệt vời! Các bạn được trọn 3 ngôi sao!', 'Wonderful! You earned all 3 stars!') : stars === 2 ? tr('Giỏi lắm! Chơi thêm một lượt để lấy đủ 3 sao nhé!', 'Well done! Play one more round to get all 3 stars!') : tr('Các bạn đã cố gắng rồi! Mình đọc lại kho báu rồi chơi tiếp nhé!', 'You tried hard! Let’s read the treasure again, then play some more!');
    return `<div class="end"><img src="${IMG(stars === 3 ? 'cheer' : stars === 2 ? 'thumbs-up' : 'hiking')}" alt="Trâu Con"><h2>${msg}</h2>
      <div class="stars">${[1, 2, 3].map((k) => I.star(k <= stars)).join('')}</div>
      <p>${G.id === 'lat-the' ? tr(`Các bạn ghép xong ${G.n} cặp sau ${G.moves} lần lật.`, `You matched ${G.n} pairs in ${G.moves} flips.`) : `${tr('Đúng ngay lần đầu', 'Right the first time')}: ${G.score}/${G.scoreMax || G.n}`}</p>
      <div class="row"><button class="btn primary" data-act="again">${tr('Chơi lại', 'Play again')}</button><a class="btn" href="#tro-choi">${tr('Chọn trò khác', 'Choose another game')}</a><a class="btn" href="#so-suu-tam">${tr('Sổ sưu tầm', 'Collection book')}</a></div></div>`;
  }
  /* kết quả từng câu của một lượt chơi (Lật thẻ là trò trí nhớ nên không gửi `cau`) */
  const G_CAU = {
    'dien-tu': (q, r) => mot(q.it.id, bare(tokAt(q.it, q.it.blank.at)), r.dung, 'viet', r.loi || 'nghia'),
    'xep-chu': (q, r) => mot(q.it.id, q.target.join(' '), r.dung, 'ngu-phap', 'trat-tu'),
    'noi-cau': (it) => mot(it.id, firstLine(it), !G.missed.has(it.id), 'van-hoa', 'khac'),
    'tham-tu': (q, r) => mot(q.it.id, firstLine(q.it), r.dung, 'van-hoa', 'nghia'),
    'phan-loai': (q, r) => mot(q.it.id, firstLine(q.it), r.dung, 'van-hoa', 'khac'),
    'tim-van': (q, r) => mot(q.it.id, bare(tokAt(q.it, q.it.rhyme.hide)), r.dung, 'am-chu', 'am-van')
  };
  function cauCuaLuot() {
    const f = G_CAU[G.id]; if (!f) return null;
    try {
      const ds = G.id === 'noi-cau' ? G.rounds.flat().map((it) => f(it)) : G.q.map((q, k) => (G.kq && G.kq[k] ? f(q, G.kq[k]) : null)).filter(Boolean);
      return ds.slice(0, 40);
    } catch (e) { return null; }
  }
  /* ghi lại câu G.i lúc giải xong: đúng ngay lần đầu hay không, và loại lỗi của lần sai đầu tiên */
  function ghiCau(loi) { if (!G.kq) G.kq = []; if (!G.kq[G.i]) G.kq[G.i] = { dung: G.first, loi: G.loiDau || loi || null }; }
  function finish() {
    let ratio;
    if (G.id === 'lat-the') { G.stars = G.moves <= 10 ? 3 : G.moves <= 16 ? 2 : 1; }
    else { G.scoreMax = G.id === 'noi-cau' ? G.rounds.reduce((a, r) => a + r.length, 0) : G.n; ratio = G.score / G.scoreMax; G.stars = ratio >= 0.85 ? 3 : ratio >= 0.55 ? 2 : 1; }
    G.over = true; S.stars += G.stars; S.played += 1; S.best[G.id] = Math.max(S.best[G.id] || 0, G.stars); save();
    const toiDa = G.id === 'lat-the' ? G.n : G.scoreMax;
    const kq = { bai: 'choi-' + G.id, hoatDong: G.id, soTroChoi: 1, diem: Math.min(G.score, toiDa), diemToiDa: toiDa, sao: G.stars, thoiGianGiay: giay(G.t0) };
    const cau = cauCuaLuot(); if (cau && cau.length) kq.cau = cau;
    ghiKQ(kq);
    sfx.win(); confetti(G.stars * 18);
    render();
  }
  function feedback(ok) {
    G.say = pickSay(ok ? 'ok' : 'bad'); G.mood = ok ? rand(['cheer', 'thumbs-up']) : 'thinking';
    ok ? sfx.ok() : sfx.bad();
  }
  function rerenderStage(shakeSel) {
    app.innerHTML = viewGame(G.id);
    if (shakeSel) { const el = app.querySelector(shakeSel); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } }
  }

  /* ── xử lý bấm ── */
  const ACT = {
    'toi-phan'(el) { const p = document.getElementById(`phan-${el.dataset.t}`); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    en(el) { const t = document.getElementById(el.dataset.target); if (!t) return; t.hidden = !t.hidden; el.setAttribute('aria-expanded', String(!t.hidden)); },
    chip(el) { el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true')); sfx.flip(); },
    'all-en'(el) { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', String(on)); document.getElementById('chips').classList.toggle('show-en', on); el.textContent = on ? tr('Ẩn nghĩa từng tiếng', 'Hide word meanings') : tr('Hiện nghĩa từng tiếng', 'Show word meanings'); },
    count(el) { const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', String(on)); document.getElementById('detail-body').classList.toggle('counting', on); el.innerHTML = on ? tr('Ẩn đếm tiếng', 'Hide syllable count') : tr('Đếm tiếng &amp; tìm vần', 'Count syllables &amp; find rhymes'); },
    speak(el) { speak(byId[el.dataset.id]); },
    'p-open'(el) { newPractice(el.dataset.id); openPx(); },
    'p-close'() { closePx(); },
    'p-again'() { newPractice(P.id); drawPx(); },
    'p-go'(el) { const t = byId[P.id].type; closePx(); location.hash = el.dataset.id ? 'cau-' + el.dataset.id : t; },
    'p-ans'(el) {
      if (!P || P.solved) return; const v = el.dataset.v, key = P_STEPS[P.step].key;
      const ok = key === 'dien' ? v === P.dien.ans : v === P.id;
      if (!ok) { P.wrong.add(v); if (P.first && key === 'dien') P.loi = loaiLoi(P.dien.ans, v, 'nghia'); }
      pSolve(ok, `[data-v="${CSS.escape(v)}"]`);
    },
    'p-tile'(el) {
      const x = P.xep, k = +el.dataset.k; if (x.ans.includes(k)) return; x.ans.push(k); sfx.pop();
      if (x.ans.length === x.target.length) {
        const ok = x.ans.every((kk, p) => x.tiles[kk].t === x.target[p]);
        if (!ok) { pSolve(false, '#px-ansrow'); P.say = ['Thử lại nhé! Các bạn bấm vào tiếng ở hàng trên để gỡ ra rồi xếp lại nhé.', 'Try again! Tap a word in the top row to take it out, then put the words back in order.']; return drawPx('#px-ansrow'); }
        return pSolve(true);
      }
      drawPx();
    },
    'p-untile'(el) { P.xep.ans.splice(+el.dataset.pos, 1); drawPx(); },
    'p-hint'() {
      const x = P.xep; P.first = false;
      let p = 0; while (p < x.ans.length && x.tiles[x.ans[p]].t === x.target[p]) p++;
      x.ans.splice(p);
      const k = x.tiles.findIndex((t, kk) => t.t === x.target[p] && !x.ans.includes(kk)); if (k >= 0) x.ans.push(k);
      P.say = ['Mình gợi ý một tiếng rồi đó. Các bạn xếp tiếp nhé!', 'I placed one word for you. Keep going!']; P.mood = 'thumbs-up';
      if (x.ans.length === x.target.length) return pSolve(true);
      drawPx();
    },
    'p-next'() {
      if (P.step >= 3) return pFinish();
      P.step++; P.solved = false; P.first = true; P.wrong = new Set(); P.loi = null; P.t0 = Date.now();
      P.say = rand([['Bài tiếp theo nè!', 'Here is the next exercise!'], ['Các bạn đọc thật kỹ nhé!', 'Read carefully!'], ['Mình cùng làm bài này nhé!', 'Let’s do this one together!']]); P.mood = rand(['reading', 'listening', 'wave']);
      drawPx(); const b = document.querySelector('.px-box'); if (b) b.scrollTop = 0;
    },
    'play-kho'(el, e) { e.preventDefault(); if (!choPhep('choi-dien-tu')) return; G = null; newGame('dien-tu', el.dataset.kho); location.hash = 'choi-dien-tu'; },
    kho(el) { newGame(G.id, el.dataset.kho); render(); },
    again() { newGame(G.id, G.kho); render(); },
    ans(el) {
      if (G.solved) return; const v = el.dataset.v; const ok = ENG[G.id].answer(G, v);
      if (ok) { G.solved = true; if (G.first) G.score++; ghiCau(); feedback(true); rerenderStage(); }
      else {
        if (G.first && G.id === 'dien-tu') { const it = G.q[G.i].it; G.loiDau = loaiLoi(bare(tokAt(it, it.blank.at)), v, 'nghia'); }
        G.first = false; G.wrong.add(v); feedback(false); rerenderStage(`[data-v="${CSS.escape(v)}"]`); }
    },
    next() {
      if (G.id === 'noi-cau') { G.i++; if (G.i >= G.n) return finish(); ENG['noi-cau'].round(G); G.say = ['Lượt mới rồi! Các bạn nối tiếp nhé!', 'New round! Keep matching!']; G.mood = 'reading'; return render(); }
      G.i++; G.solved = false; G.wrong = new Set(); G.first = true; G.loiDau = null;
      if (G.i >= G.n) return finish();
      G.say = rand([['Câu tiếp theo nè!', 'Here is the next one!'], ['Các bạn đọc thật kỹ nhé!', 'Read carefully!'], ['Mình cùng thử câu này nhé!', 'Let’s try this one together!']]); G.mood = rand(['reading', 'listening', 'wave']);
      render(); document.getElementById('stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    tile(el) {
      const q = G.q[G.i], k = +el.dataset.k; if (q.ans.includes(k)) return; q.ans.push(k); sfx.pop();
      if (q.ans.length === q.target.length) {
        const ok = q.ans.every((kk, p) => q.tiles[kk].t === q.target[p]);
        if (ok) { G.solved = true; if (G.first) G.score++; ghiCau(); feedback(true); }
        else { G.first = false; feedback(false); G.say = ['Thứ tự chưa đúng. Các bạn bấm vào tiếng ở hàng trên để gỡ ra và xếp lại nhé!', 'The order is not right yet. Tap a word in the top row to take it out, then try again!']; }
        return rerenderStage(ok ? null : '#ansrow');
      }
      rerenderStage();
    },
    untile(el) { const q = G.q[G.i]; q.ans.splice(+el.dataset.pos, 1); rerenderStage(); },
    hint() {
      const q = G.q[G.i]; G.first = false;
      let p = 0; while (p < q.ans.length && q.tiles[q.ans[p]].t === q.target[p]) p++;
      q.ans.splice(p);
      const k = q.tiles.findIndex((x, kk) => x.t === q.target[p] && !q.ans.includes(kk)); if (k >= 0) q.ans.push(k);
      G.say = ['Mình gợi ý một tiếng rồi đó. Các bạn xếp tiếp nhé!', 'I placed one word for you. Keep going!']; G.mood = 'thumbs-up';
      if (q.ans.length === q.target.length) { G.solved = true; ghiCau(); feedback(true); }
      rerenderStage();
    },
    L(el) { G.sel = el.dataset.id; G.bad = null; sfx.flip(); rerenderStage(); },
    R(el) {
      if (!G.sel) { G.say = ['Các bạn bấm một ô bên trái trước nhé!', 'Tap a box on the left first!']; G.mood = 'thinking'; return rerenderStage(); }
      const id = el.dataset.id;
      if (id === G.sel) { G.done[id] = Object.keys(G.done).length % 4; if (!G.missed.has(id)) G.score++; G.sel = null; G.bad = null; feedback(true); }
      else { G.missed.add(G.sel); G.bad = id; feedback(false); }
      rerenderStage();
    },
    flip(el) {
      if (G.lock) return; const k = +el.dataset.k; if (el.classList.contains('up') || el.classList.contains('done')) return;
      el.classList.add('up'); sfx.flip(); G.up.push(k);
      if (G.up.length === 2) {
        G.moves++; const [a, b] = G.up, ca = G.cards[a], cb = G.cards[b]; const els = app.querySelectorAll('.mcard');
        document.getElementById('moves').textContent = `${tr('Số lần lật', 'Flips')}: ${G.moves}`;
        if (ca.id === cb.id && ca.k !== cb.k) {
          G.up = []; G.found++; G.score++; els[a].classList.add('done'); els[b].classList.add('done'); feedback(true);
          document.getElementById('gscore').textContent = G.score; document.getElementById('plabel').textContent = tr(`Đã ghép ${G.found}/${G.n} cặp`, `Matched ${G.found}/${G.n} pairs`); document.getElementById('pbar').style.width = Math.round(G.found / G.n * 100) + '%';
          document.getElementById('say').textContent = sayTxt(G.say); document.getElementById('trau-img').src = IMG(G.mood);
          if (G.found === G.n) setTimeout(finish, 700);
        } else {
          G.lock = true; setTimeout(() => { els[a].classList.remove('up'); els[b].classList.remove('up'); G.up = []; G.lock = false; }, 950);
          document.getElementById('say').textContent = tr('Chưa khớp rồi. Các bạn nhớ vị trí các thẻ nhé!', 'Not a match. Try to remember where the cards are!'); document.getElementById('trau-img').src = IMG('thinking');
        }
      }
    },
    'reset-ask'() { document.getElementById('reset-box').innerHTML = `<span style="font-weight:800">${tr('Xoá hết câu đã sưu tầm và ngôi sao trên máy này?', 'Clear all collected sayings and stars on this device?')}</span><button class="btn small" data-act="reset-yes" style="background:var(--bad-bg)">${tr('Xoá', 'Clear')}</button><button class="btn small" data-act="reset-no">${tr('Thôi', 'Cancel')}</button>`; },
    'reset-yes'() { S.stickers = {}; S.stars = 0; S.best = {}; S.played = 0; S.practice = {}; save(); render(); toast(tr('Đã xoá tiến độ. Mình bắt đầu lại nhé!', 'Progress cleared. Let’s start again!')); },
    'reset-no'() { render(); },
    sound() { S.sound = !S.sound; save(); if (S.sound) sfx.pop(); else { ttvDung(); if (voice) { voice.pause(); voice = null; } } }
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const f = ACT[el.dataset.act]; if (f) f(el, e);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'q') return;
    const q = e.target.value.trim().toLowerCase(); let shown = 0;
    document.querySelectorAll('#cards .card').forEach((c) => { const ok = !q || c.dataset.text.includes(q); c.hidden = !ok; if (ok) shown++; });
    document.getElementById('none').hidden = shown > 0;
  });

  /* ── điều hướng bằng #tên-trang ── */
  let veLang = null, veRoute = ''; // ngôn ngữ và màn của lần vẽ gần nhất
  function render() {
    const r = decodeURIComponent(location.hash.slice(1));
    if (!choPhep(r)) return; // khách học thử mở câu khác / trò chơi: không vẽ
    draw(r);
  }
  function draw(r) {
    veLang = EN() ? 'en' : 'vi'; veRoute = r; applyStatic();
    let html;
    if (!r || r === 'trang-dau') html = viewHome();
    else if (TK.includes(r)) html = viewLib(r);
    else if (r.startsWith('cau-')) html = viewItem(r.slice(4));
    else if (r === 'tro-choi') html = viewGames();
    else if (r === 'so-suu-tam') html = viewBook();
    else if (r.startsWith('choi-') && gdef(r.slice(5))) html = viewGame(r.slice(5));
    else html = viewHome();
    app.innerHTML = html; setNav(r); updateTop();
    /* bộ mẫu chung: màn chào có nền trời – ruộng; màn đọc và màn chơi nền kem trơn */
    if (html.includes('class="hero ttv-canh"')) document.body.removeAttribute('data-ttv-nen'); else document.body.setAttribute('data-ttv-nen', 'don-gian');
    if (window.TTV && TTV.trangTriCanh) TTV.trangTriCanh();
    /* banner ảnh Trâu Con của bộ mẫu (CVCEC 14-12-2026): trang đầu được vẽ lại bằng JS nên gọi lại sau mỗi lần vẽ */
    if (window.TTV && TTV.veBannerAnh) TTV.veBannerAnh(app);
    document.title = r.startsWith('cau-') && byId[r.slice(4)] ? `${firstLine(byId[r.slice(4)])} · Kho Báu Lời Ông Bà` : tr('Kho Báu Lời Ông Bà', 'Kho Báu Lời Ông Bà · Folk Sayings Treasure');
  }
  /* đổi ngôn ngữ: vẽ lại màn đang mở (và hộp luyện tập nếu đang mở), giữ nguyên chỗ cuộn và trạng thái bài */
  function veLaiNgonNgu(force) {
    const lang = EN() ? 'en' : 'vi';
    if (!force && lang === veLang) return;
    const y = window.scrollY;
    // vẽ lại đúng màn đang hiện (không hỏi lại quyền học thử, không mở bài đang bị bộ mẫu khoá)
    draw(veRoute); if (P) drawPx(); window.scrollTo(0, y);
    const t = document.getElementById('toast'); if (t) t.hidden = true;
  }
  document.addEventListener('ttv-ngon-ngu', () => veLaiNgonNgu(true));
  // bộ mẫu (defer) nạp xong sau app.js: kiểm tra lại ngôn ngữ một lần
  document.addEventListener('DOMContentLoaded', () => veLaiNgonNgu(false));
  window.addEventListener('load', () => veLaiNgonNgu(false));
  let lastRoute = null;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && P) closePx(); });

  /* ── chỉ xem, không sao chép: chặn chuột phải, nhấn giữ, kéo thả ảnh, lưu trang và in ── */
  const editable = (t) => t && t.closest && t.closest('input, textarea, [contenteditable="true"]');
  document.addEventListener('contextmenu', (e) => { if (!editable(e.target)) { e.preventDefault(); if (e.target.closest && e.target.closest('img, svg')) toast(tr('Tranh chỉ để xem trực tuyến, các bạn không lưu về nhé!', 'Pictures are for viewing online only. Please do not save them!')); } });
  document.addEventListener('dragstart', (e) => { if (e.target.closest && e.target.closest('img, svg, a')) e.preventDefault(); });
  document.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) { e.preventDefault(); toast(tr('Trang này chỉ để xem trực tuyến.', 'This page is for online viewing only.')); }
  });
  window.addEventListener('hashchange', () => {
    const r = location.hash.slice(1);
    if (P) closePx();
    if (!choPhep(decodeURIComponent(r))) return;
    if (r.startsWith('choi-') && (!G || G.id !== r.slice(5) || G.over)) { const k = G && G.kho; G = null; newGame(r.slice(5), k); }
    render(); if (r !== lastRoute) window.scrollTo(0, 0); lastRoute = r;
  });
  // Cổng trả lời chế độ học sau khi trang đã vẽ: kiểm tra lại câu / trò chơi đang mở, vẽ lại danh sách (nhãn học thử)
  document.addEventListener('ttv-che-do', () => {
    const r = decodeURIComponent(location.hash.slice(1));
    if (r.startsWith('cau-') || r.startsWith('choi-')) choPhep(r);
    else render();
  });
  render(); lastRoute = location.hash.slice(1);
})();
