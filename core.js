/* МАЯК — ядро: утилиты, хранилище демо-сессии, демо-данные, иконки, графики */
(function () {
  const U = (window.U = {});

  U.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MONTHS = ['янв.', 'февр.', 'марта', 'апр.', 'мая', 'июня', 'июля', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'];
  const MONTHS_FULL = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const pad = (n) => String(n).padStart(2, '0');
  U.date = (iso) => { const d = new Date(iso); return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
  U.dateShort = (iso) => { const d = new Date(iso); return d.getDate() + ' ' + MONTHS[d.getMonth()]; };
  U.dateLong = (iso) => { const d = new Date(iso); return d.getDate() + ' ' + MONTHS_FULL[d.getMonth()]; };
  U.time = (iso) => { const d = new Date(iso); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  U.dt = (iso) => U.date(iso) + ', ' + U.time(iso);
  U.dayKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  U.plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };
  U.fmt1 = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  U.pct = (x) => Math.round(x * 100) + '%';

  /* ---------- WHO-5: подсчёт ---------- */
  U.score = (answers) => { const raw = answers.reduce((s, v) => s + v, 0); return { raw, idx: raw * 4 }; };
  U.isLow = (idx) => idx <= M.WHO5.threshold;
  U.BINS = [
    { key: 'b1', label: '0–24', min: 0, max: 24, low: true },
    { key: 'b2', label: '28–48', min: 28, max: 48, low: true },
    { key: 'b3', label: '52–76', min: 52, max: 76, low: false },
    { key: 'b4', label: '80–100', min: 80, max: 100, low: false }
  ];
  U.STATUS = {
    new: { label: 'Новый результат', short: 'Новый', cls: 'st-new' },
    review: { label: 'На рассмотрении', short: 'На рассмотрении', cls: 'st-review' },
    reviewed: { label: 'Рассмотрен', short: 'Рассмотрен', cls: 'st-reviewed' },
    recs: { label: 'Рекомендации сформированы', short: 'Рекомендации', cls: 'st-recs' }
  };
  U.STATUS_ORDER = ['new', 'review', 'reviewed', 'recs'];

  /* ---------- Детерминированный генератор демо-данных ---------- */
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  U.TODAY = new Date(2026, 10, 4, 12, 0);
  const BASES = [3.8, 2.1, 4.4, 1.4, 3.2, 2.6, 4.0, 1.1, 3.5, 2.9, 4.6, 2.3, 3.0, 1.8, 3.9, 2.5, 4.2, 3.3, 0.9, 2.8, 3.6, 2.0, 4.1, 3.1, 1.6, 3.4];
  const ITEM_BIAS = [0.15, -0.2, 0, -0.45, 0.2];
  const REPEATS = { 2: 2, 4: 3, 6: 2, 8: 3, 12: 2, 14: 2, 16: 2, 19: 3, 22: 2, 25: 2, 10: 2 };

  function pickTechs(a, idx) {
    const t = [];
    if (a[3] <= 2 || a[1] <= 2) t.push('t1');
    if (a[4] <= 2) t.push('t8');
    if (a[0] <= 2) t.push('t6');
    if (a[2] <= 2) t.push('t3');
    if (idx <= 28) t.push('t12');
    return t.slice(0, 3);
  }

  let SEEDS = null;
  U.seeds = function () {
    if (SEEDS) return SEEDS;
    const r = rng(20261104);
    const start = new Date(2026, 8, 8, 10, 0).getTime();
    const out = [];
    BASES.forEach((base, i) => {
      const sid = 'STUDENT-' + String(i + 1).padStart(3, '0');
      const n = REPEATS[i + 1] || 1;
      let day = Math.floor(r() * 30);
      let b = base;
      for (let k = 0; k < n; k++) {
        if (k > 0) { day += 14 + Math.floor(r() * 8); b = b <= 2.2 ? b + 0.5 + r() * 0.6 : b + (r() - 0.55) * 0.8; }
        if (day > 56) day = 56 - Math.floor(r() * 2);
        const at = new Date(start + day * 864e5);
        at.setHours(9 + Math.floor(r() * 12), Math.floor(r() * 60));
        const a = ITEM_BIAS.map((bias) => Math.max(0, Math.min(5, Math.round(b + bias + (r() - 0.5) * 1.6))));
        out.push({ sid, at: at.toISOString(), a, k });
      }
    });
    out.sort((x, y) => new Date(x.at) - new Date(y.at));
    SEEDS = out.map((o, j) => {
      const s = U.score(o.a);
      const age = (U.TODAY - new Date(o.at)) / 864e5;
      let status = 'new';
      if (age > 12) status = U.isLow(s.idx) ? 'recs' : (r() < 0.7 ? 'reviewed' : 'recs');
      else if (age > 5) status = r() < 0.5 ? 'review' : (U.isLow(s.idx) ? 'recs' : 'reviewed');
      else status = r() < 0.75 ? 'new' : 'review';
      const rec = { id: 'R-' + (1001 + j), sid: o.sid, at: o.at, a: o.a, raw: s.raw, idx: s.idx, status, comment: '', note: '', rec: '', techs: [], trs: [], own: false, seed: true };
      if (status === 'recs') {
        rec.techs = pickTechs(o.a, s.idx);
        if (U.isLow(s.idx)) {
          rec.trs = [s.idx <= 28 ? 'tr4' : 'tr1'];
          rec.comment = 'Спасибо, что прошли опросник. Ваш показатель ниже порогового значения — давайте обсудим, что сейчас помогает и что мешает восстанавливаться.';
          rec.rec = M.REC_TEMPLATES[0].text + ' ' + M.REC_TEMPLATES[1].text;
          rec.note = 'Демо-заметка: обратить внимание на ответы о сне и интересе к повседневности.';
        } else {
          rec.comment = 'Показатель в пределах нормы. Хорошая работа по поддержанию ресурса.';
          rec.rec = M.REC_TEMPLATES[4].text;
        }
      }
      if (status === 'reviewed') rec.note = 'Демо-заметка: результат просмотрен, дополнительных действий не требуется.';
      if (status !== 'new') rec.updated = new Date(new Date(o.at).getTime() + (1 + r() * 3) * 864e5).toISOString();
      return rec;
    });
    return SEEDS;
  };

  /* ---------- Хранилище демо-сессии посетителя ---------- */
  const KEY = 'mayak-demo-session-v2';
  let mem = null, persistent = true;
  function fresh() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = ''; for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return { v: 2, session: 'DEMO-' + code, created: new Date().toISOString(), me: 'STUDENT-027', own: [], edits: {}, log: [], bookings: [], enroll: [], seq: 1 };
  }
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.v === 2) return s; } } catch (e) { persistent = false; }
    return null;
  }
  const S = (U.S = { state: null });
  S.init = function () { mem = load() || fresh(); S.state = mem; S.save(); };
  S.save = function () { try { localStorage.setItem(KEY, JSON.stringify(mem)); persistent = true; } catch (e) { persistent = false; } };
  S.persistent = () => persistent;
  S.reset = function () { mem = fresh(); S.state = mem; S.save(); };
  S.log = function (type, rid, text) { mem.log.unshift({ at: new Date().toISOString(), type, rid, text }); if (mem.log.length > 300) mem.log.length = 300; };

  S.records = function () {
    const list = U.seeds().map((r) => Object.assign({}, r, mem.edits[r.id] || {}));
    mem.own.forEach((r) => list.push(Object.assign({}, r, mem.edits[r.id] || {})));
    return list.sort((x, y) => new Date(y.at) - new Date(x.at));
  };
  S.record = (id) => S.records().find((r) => r.id === id);
  S.addAttempt = function (answers) {
    const s = U.score(answers);
    const id = 'R-' + (2000 + mem.seq++);
    const rec = { id, sid: mem.me, at: new Date().toISOString(), a: answers.slice(), raw: s.raw, idx: s.idx, status: 'new', comment: '', note: '', rec: '', techs: [], trs: [], own: true };
    mem.own.push(rec);
    S.log('test', id, 'Студент ' + mem.me + ' прошёл ВОЗ-5: ' + s.idx + ' из 100');
    S.save();
    return rec;
  };
  S.edit = function (id, patch) { mem.edits[id] = Object.assign({}, mem.edits[id] || {}, patch, { updated: new Date().toISOString() }); S.save(); };
  S.myRecords = () => S.records().filter((r) => r.sid === mem.me);
  S.studentHistory = (sid) => S.records().filter((r) => r.sid === sid).sort((x, y) => new Date(x.at) - new Date(y.at));
  S.addBooking = function (b) { mem.bookings.push(Object.assign({ id: 'B-' + Date.now().toString(36), created: new Date().toISOString(), who: mem.me }, b)); S.log('booking', null, 'Запись на консультацию: ' + U.dt(b.at) + ' · ' + b.format); S.save(); };
  S.cancelBooking = function (id) { mem.bookings = mem.bookings.filter((b) => b.id !== id); S.log('booking', null, 'Запись на консультацию отменена'); S.save(); };
  S.toggleEnroll = function (tr, role) {
    const i = mem.enroll.findIndex((e) => e.tr === tr && e.role === role);
    const t = M.TRAININGS.find((x) => x.id === tr);
    if (i >= 0) { mem.enroll.splice(i, 1); S.log('enroll', null, 'Заявка на тренинг «' + t.title + '» отозвана'); }
    else { mem.enroll.push({ tr, role, at: new Date().toISOString() }); S.log('enroll', null, (role === 'student' ? 'Студент ' + mem.me : 'Сотрудник') + ' подал(а) заявку на тренинг «' + t.title + '»'); }
    S.save();
  };
  S.enrolled = (tr, role) => mem.enroll.some((e) => e.tr === tr && e.role === role);
  U.SEED_BOOKINGS = [
    { id: 'SB1', at: new Date(2026, 10, 5, 11, 0).toISOString(), who: 'STUDENT-008', format: 'Очно', seed: true },
    { id: 'SB2', at: new Date(2026, 10, 6, 14, 30).toISOString(), who: 'STUDENT-019', format: 'Онлайн', seed: true },
    { id: 'SB3', at: new Date(2026, 10, 9, 10, 0).toISOString(), who: 'STUDENT-004', format: 'Очно', seed: true }
  ];
  S.bookings = () => U.SEED_BOOKINGS.concat(mem.bookings).sort((x, y) => new Date(x.at) - new Date(y.at));

  /* ---------- Аналитика ---------- */
  U.stats = function (list) {
    const n = list.length;
    const uniq = new Set(list.map((r) => r.sid)).size;
    const avg = n ? list.reduce((s, r) => s + r.idx, 0) / n : 0;
    const low = list.filter((r) => U.isLow(r.idx)).length;
    const by = {}; U.STATUS_ORDER.forEach((k) => (by[k] = 0)); list.forEach((r) => by[r.status]++);
    const bins = U.BINS.map((b) => Object.assign({}, b, { n: list.filter((r) => r.idx >= b.min && r.idx <= b.max).length }));
    const items = [0, 1, 2, 3, 4].map((i) => (n ? list.reduce((s, r) => s + r.a[i], 0) / n : 0));
    const itemsLow = [0, 1, 2, 3, 4].map((i) => (n ? list.filter((r) => r.a[i] <= 1).length / n : 0));
    return { n, uniq, avg, low, lowShare: n ? low / n : 0, by, bins, items, itemsLow };
  };
  U.weekly = function (list) {
    const start = new Date(2026, 8, 7); // понедельник
    const weeks = [];
    const now = Math.max(U.TODAY.getTime(), Date.now());
    for (let t = start.getTime(); t <= now && weeks.length < 60; t += 7 * 864e5) weeks.push({ from: new Date(t), list: [] });
    list.forEach((r) => { const w = Math.floor((new Date(r.at) - start) / (7 * 864e5)); if (weeks[w]) weeks[w].list.push(r); });
    return weeks.map((w) => ({ from: w.from, n: w.list.length, avg: w.list.length ? w.list.reduce((s, r) => s + r.idx, 0) / w.list.length : null }));
  };
  U.repeats = function (list) {
    const g = {}; list.forEach((r) => (g[r.sid] = g[r.sid] || []).push(r));
    return Object.keys(g).filter((k) => g[k].length > 1).map((k) => {
      const arr = g[k].sort((x, y) => new Date(x.at) - new Date(y.at));
      return { sid: k, first: arr[0], last: arr[arr.length - 1], n: arr.length, delta: arr[arr.length - 1].idx - arr[0].idx, own: arr.some((x) => x.own) };
    }).sort((a, b) => b.delta - a.delta);
  };

  /* ---------- Иконки (единый линейный набор) ---------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
    test: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 3.5h6v3H9z"/><path d="m9 12 2 2 4-4"/><path d="M9 17h6"/>',
    result: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l3.5-4 3 2.5L19 8"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c2.5-.4 4.4 1.2 5 4.3"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2L16.5 13l4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>',
    book: '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5Z"/><path d="M12 6v13.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    chat: '<path d="M4 5.5h16v10H10l-4.5 3.5v-3.5H4Z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
    shield: '<path d="M12 3 19 6v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6Z"/><path d="m9 12 2 2 4-4"/>',
    alert: '<path d="M12 3.5 21 19.5H3Z"/><path d="M12 10v4M12 17h.01"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    chart: '<path d="M5 20V11M10 20V5M15 20v-7M20 20V8"/>',
    pie: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12Z"/><path d="M15 3.8A8.5 8.5 0 0 1 20.2 9H15Z"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5Z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
    note: '<path d="M5 4h10l4 4v12H5Z"/><path d="M15 4v4h4M8.5 12h7M8.5 15.5h5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    logout: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    wave: '<path d="M2.5 9c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2"/><path d="M2.5 15c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4v4h4"/><path d="M12 8v4.5l3 1.5"/>',
    layers: '<path d="m12 3.5 9 4.5-9 4.5L3 8Z"/><path d="m3 12.5 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3Z"/>',
    lighthouse: '<path d="M10 3h4l1 3H9Z"/><path d="M9.2 6h5.6l1.7 15h-9Z"/><path d="M8.5 11h7M8 16h8"/><path d="M4 6.5 8 5M20 6.5 16 5"/>',
    grad: '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5Z"/><path d="M6.5 11v4.5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2V11"/><path d="M21.5 9v5"/>',
    psy: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c.8-4 3.5-6 7-6s6.2 2 7 6"/><path d="M15.5 4.5c1.5.5 2.5 1.7 2.5 3.2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4.5h4.5"/>',
    breath: '<path d="M4 12c3 0 3-5 8-5s5 5 8 5"/><path d="M4 16c3 0 3-3 8-3s5 3 8 3"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8Z"/>',
    shift: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    island: '<circle cx="12" cy="9" r="3"/><path d="M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z"/>',
    battery: '<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3M6 10.5v3"/>',
    down: '<path d="M4 6l6 6 4-4 6 6"/><path d="M20 10v4h-4"/>',
    risk: '<path d="M12 3.5 21 19.5H3Z"/><path d="M12 10v4M12 17h.01"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17.5 18Z"/><path d="M9 21l1-2M13 21l1-2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2"/>'
  };
  U.icon = (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (P[n] || P.info) + '</svg>';

  /* ---------- Графики (SVG, цвета из токенов) ---------- */
  const C = (U.C = {});
  C.tip = (t) => ' data-tip="' + U.esc(t) + '"';

  // Кольцевой индикатор результата 0–100 с отметкой порога 50
  C.gauge = function (idx, size) {
    size = size || 220;
    const r = 84, c = 2 * Math.PI * r, low = U.isLow(idx);
    const off = c * (1 - idx / 100);
    const th = (50 / 100) * 360 - 90, tr = (th * Math.PI) / 180;
    const tx1 = 110 + Math.cos(tr) * 72, ty1 = 110 + Math.sin(tr) * 72, tx2 = 110 + Math.cos(tr) * 100, ty2 = 110 + Math.sin(tr) * 100;
    return '<svg class="gauge ' + (low ? 'is-low' : 'is-ok') + '" viewBox="0 0 220 220" width="' + size + '" height="' + size + '" role="img" aria-label="Индекс благополучия ' + idx + ' из 100">' +
      '<circle cx="110" cy="110" r="' + r + '" class="g-track"/>' +
      '<circle cx="110" cy="110" r="' + r + '" class="g-val" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 110 110)" style="--c:' + c.toFixed(1) + '"/>' +
      '<line x1="' + tx1.toFixed(1) + '" y1="' + ty1.toFixed(1) + '" x2="' + tx2.toFixed(1) + '" y2="' + ty2.toFixed(1) + '" class="g-tick"/>' +
      '<text x="110" y="112" class="g-num">' + idx + '</text><text x="110" y="140" class="g-sub">из 100</text>' +
      '<text x="' + (tx2 - 4).toFixed(1) + '" y="' + (ty2 + 14).toFixed(1) + '" class="g-thr">50</text></svg>';
  };

  // Вертикальные столбцы
  C.bars = function (data, o) {
    o = o || {};
    const W = o.w || 560, H = o.h || 220, L = 34, R = 10, T = 14, B = 34;
    const max = Math.max(o.max || 0, ...data.map((d) => d.value), 1);
    const nice = Math.max(4, Math.ceil(max / 4) * 4);
    const iw = W - L - R, ih = H - T - B, bw = Math.min(56, (iw / data.length) * 0.62);
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = (nice / 4) * k, y = T + ih - (v / nice) * ih; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" class="grid"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" class="ax ax-r">' + (Number.isInteger(v) ? v : U.fmt1(v)) + '</text>'; }
    data.forEach((d, i) => {
      const cx = L + (iw / data.length) * (i + 0.5), h = (d.value / nice) * ih, y = T + ih - h;
      const rr = Math.min(4, h / 2);
      g += '<g class="hit"' + C.tip(d.tip || d.label + ': ' + d.value) + '><rect x="' + (cx - (iw / data.length) / 2) + '" y="' + T + '" width="' + iw / data.length + '" height="' + ih + '" fill="transparent"/>' +
        (h > 0 ? '<path class="bar ' + (d.cls || '') + '" d="M' + (cx - bw / 2) + ',' + (T + ih) + 'V' + (y + rr) + 'Q' + (cx - bw / 2) + ',' + y + ' ' + (cx - bw / 2 + rr) + ',' + y + 'H' + (cx + bw / 2 - rr) + 'Q' + (cx + bw / 2) + ',' + y + ' ' + (cx + bw / 2) + ',' + (y + rr) + 'V' + (T + ih) + 'Z"/>' : '') +
        (o.labels !== false && d.value > 0 ? '<text x="' + cx + '" y="' + (y - 6) + '" class="val">' + d.value + '</text>' : '') +
        '<text x="' + cx + '" y="' + (H - 12) + '" class="ax">' + U.esc(d.label) + '</text></g>';
    });
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ih) + '" y2="' + (T + ih) + '" class="base"/>';
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + U.esc(o.aria || 'Столбчатая диаграмма') + '">' + g + '</svg>';
  };

  // Линейный график 0–100 с порогом 50
  C.line = function (pts, o) {
    o = o || {};
    const W = 560, H = o.h || 220, L = 34, R = 14, T = 14, B = 34;
    const iw = W - L - R, ih = H - T - B, n = pts.length;
    const X = (i) => L + (n === 1 ? iw / 2 : (iw * i) / (n - 1)), Y = (v) => T + ih - (v / 100) * ih;
    let g = '';
    [0, 25, 50, 75, 100].forEach((v) => { g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="grid"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" class="ax ax-r">' + v + '</text>'; });
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(50) + '" y2="' + Y(50) + '" class="thr"/><text x="' + (W - R) + '" y="' + (Y(50) - 6) + '" class="ax ax-r thr-t">порог 50</text>';
    const valid = pts.map((p, i) => [p, i]).filter(([p]) => p.y != null);
    if (valid.length) {
      const d = valid.map(([p, i], k) => (k ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(p.y).toFixed(1)).join('');
      const area = d + 'L' + X(valid[valid.length - 1][1]).toFixed(1) + ',' + Y(0) + 'L' + X(valid[0][1]).toFixed(1) + ',' + Y(0) + 'Z';
      g += '<path d="' + area + '" class="area"/><path d="' + d + '" class="ln"/>';
      valid.forEach(([p, i], k) => { g += '<g class="hit"' + C.tip(p.tip) + '><rect x="' + (X(i) - iw / Math.max(n, 2) / 2) + '" y="' + T + '" width="' + iw / Math.max(n, 2) + '" height="' + ih + '" fill="transparent"/><circle cx="' + X(i) + '" cy="' + Y(p.y) + '" r="' + (k === valid.length - 1 ? 5 : 3.5) + '" class="dot' + (k === valid.length - 1 ? ' end' : '') + '"/></g>'; });
    }
    const step = Math.ceil(n / (o.maxLabels || 7));
    pts.forEach((p, i) => { if (i % step === 0 || i === n - 1) g += '<text x="' + X(i) + '" y="' + (H - 12) + '" class="ax">' + U.esc(p.label) + '</text>'; });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + U.esc(o.aria || 'Линейный график') + '">' + g + '</svg>';
  };

  // Кольцевая диаграмма
  C.donut = function (segs, center, sub) {
    const total = segs.reduce((s, x) => s + x.value, 0) || 1;
    const r = 70, cx = 90, cy = 90, sw = 22;
    let a0 = -Math.PI / 2, g = '';
    const gap = segs.filter((s) => s.value > 0).length > 1 ? 0.025 : 0;
    segs.forEach((s) => {
      if (!s.value) return;
      const a1 = a0 + (s.value / total) * Math.PI * 2;
      const s0 = a0 + gap, s1 = a1 - gap, large = s1 - s0 > Math.PI ? 1 : 0;
      const full = s.value === total;
      const path = full ? 'M' + cx + ',' + (cy - r) + 'A' + r + ',' + r + ' 0 1 1 ' + (cx - 0.01) + ',' + (cy - r) :
        'M' + (cx + r * Math.cos(s0)).toFixed(2) + ',' + (cy + r * Math.sin(s0)).toFixed(2) + 'A' + r + ',' + r + ' 0 ' + large + ' 1 ' + (cx + r * Math.cos(s1)).toFixed(2) + ',' + (cy + r * Math.sin(s1)).toFixed(2);
      g += '<path d="' + path + '" class="dseg ' + s.cls + '" stroke-width="' + sw + '"' + C.tip(s.label + ': ' + s.value + ' (' + U.pct(s.value / total) + ')') + '/>';
      a0 = a1;
    });
    return '<svg class="chart donut" viewBox="0 0 180 180" role="img" aria-label="Кольцевая диаграмма">' + g + '<text x="90" y="92" class="d-num">' + center + '</text><text x="90" y="113" class="d-sub">' + U.esc(sub || '') + '</text></svg>';
  };

  // Горизонтальные полосы (средние по утверждениям)
  C.hbars = function (rows, max, fmt) {
    return '<div class="hbars">' + rows.map((r) => '<div class="hb"' + C.tip(r.tip || r.label) + '><div class="hb-l">' + U.esc(r.label) + '</div><div class="hb-t"><div class="hb-f ' + (r.cls || '') + '" style="width:' + Math.max(1.5, (r.value / max) * 100) + '%"></div></div><div class="hb-v">' + (fmt ? fmt(r.value) : r.value) + '</div></div>').join('') + '</div>';
  };

  // Мини-спарклайн для истории студента
  C.spark = function (vals, w, h) {
    w = w || 160; h = h || 44;
    if (vals.length < 2) return '';
    const X = (i) => 4 + ((w - 8) * i) / (vals.length - 1), Y = (v) => h - 4 - (v / 100) * (h - 8);
    const d = vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join('');
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><line x1="4" x2="' + (w - 4) + '" y1="' + Y(50) + '" y2="' + Y(50) + '" class="thr"/><path d="' + d + '" class="ln"/>' + vals.map((v, i) => '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="' + (i === vals.length - 1 ? 3.5 : 2.5) + '" class="dot' + (i === vals.length - 1 ? ' end' : '') + '"/>').join('') + '</svg>';
  };
})();
