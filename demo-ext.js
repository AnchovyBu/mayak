/* МАЯК — расширение существующего демо-режима: синтетические пользователи (студенты и преподаватели),
   хранилище пользовательских действий, уведомления психологической службе, отслеживание техник и лекций,
   агрегированная статистика. Демо-данные синтетические и детерминированные; результаты синтетических
   пользователей получены прогоном того же алгоритма воронки D.analyze, что и для живого прохождения. */
(function () {
  const S = U.S;
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const iso = (d) => d.toISOString();
  const day = (m, d, h, mi) => new Date(2026, m, d, h || 11, mi || 0);
  const H = 36e5, DAY = 864e5;

  U.POP = { student: 40, teacher: 26 };
  U.AUD = { student: { label: 'Студенты', one: 'Студент', prefix: 'STUDENT' }, teacher: { label: 'Преподаватели', one: 'Преподаватель', prefix: 'TEACHER' } };
  const pid = (aud, n) => U.AUD[aud].prefix + '-' + String(n).padStart(3, '0');
  U.ME = { student: 'STUDENT-027', teacher: 'TEACHER-025' };
  U.refNow = (u) => (u && u.own ? Date.now() : U.TODAY.getTime());

  /* ---------- Демонстрационные сценарии (ТЗ, раздел 16) ----------
     L — нагрузка по измерениям (0 — благополучно, 1 — выражено); b4 — маркеры блока 4; f — принудительные ответы. */
  const base = (v) => ({ wb: v, st: v, ex: v, ds: v, ef: v, ef2: v, se: v, rs: v, ei: v, so: v, lo: v, cp: v, er: v, sl: v, en: v, an: v, dp: v, al: v, gm: v, dg: v, fn: v, ag: v, cr: 0 });
  const PS = (o) => Object.assign({ cycles: 1, trend: 0, b4: [], ctx: [], f: {} }, o, { L: Object.assign(base(o.v != null ? o.v : 0.2), o.L || {}) });
  U.PERSONAS = {
    'STUDENT-028': PS({ n: 1, label: 'Благополучный психологический профиль', v: 0.1, cycles: 2 }),
    'STUDENT-029': PS({ n: 2, label: 'Повышенный стресс и истощение', v: 0.3, L: { wb: 0.68, st: 0.82, ex: 0.82, sl: 0.75, cp: 0.55, an: 0.55 }, cycles: 2, trend: 0.12, f: { pss10: { 1: 5, 3: 5 }, who5: { 4: 1 } } }),
    'STUDENT-030': PS({ n: 3, label: 'Выраженные показатели по трём компонентам авторского профиля выгорания', v: 0.35, L: { wb: 0.72, st: 0.7, ex: 0.86, ds: 0.86, ef: 0.86, en: 0.82, dp: 0.5, ef2: 0.6 }, f: { who5: { 5: 1 }, pss10: { 4: 2, 5: 2, 7: 2, 8: 2 } } }),
    'STUDENT-031': PS({ n: 4, label: 'Низкая самоэффективность', v: 0.25, L: { wb: 0.62, st: 0.6, ef: 0.82, ef2: 0.88, se: 0.45 }, cycles: 3, trend: -0.18, f: { pss10: { 4: 1, 5: 2, 7: 2, 8: 1 } } }),
    'STUDENT-032': PS({ n: 5, label: 'Низкая самооценка', v: 0.25, L: { wb: 0.65, st: 0.58, ef: 0.8, se: 0.9, ef2: 0.55, dp: 0.55 }, f: { ab3: { 2: 5, 5: 5 }, pss10: { 4: 2, 8: 2 }, phq9: { 6: 3 } } }),
    'STUDENT-033': PS({ n: 6, label: 'Сигналы трудностей эмоциональной регуляции', v: 0.3, L: { wb: 0.55, st: 0.78, ex: 0.62, er: 0.88, an: 0.78, ei: 0.78 }, b4: [4], f: { ab1: { 3: 5 }, pss10: { 1: 5, 3: 5, 7: 1 } } }),
    'STUDENT-034': PS({ n: 7, label: 'Недостаток социальной поддержки', v: 0.25, L: { wb: 0.62, ds: 0.72, so: 0.86, lo: 0.86, en: 0.55 }, f: { ab2: { 3: 5, 4: 4 }, who5: { 5: 2 } } }),
    'STUDENT-035': PS({ n: 8, label: 'Деструктивный маркер (поведенческий риск)', v: 0.3, L: { wb: 0.5, st: 0.62, gm: 0.72, dg: 0.78, fn: 0.7, cp: 0.72 }, b4: [1, 2, 5], ctx: ['gambling', 'scroll'] }),
    'STUDENT-036': PS({ n: 9, label: 'Потенциально непосредственная угроза (протокол безопасности)', v: 0.4, L: { wb: 0.92, st: 0.86, ex: 0.86, dp: 0.86, cr: 1, ds: 0.6 }, b4: [6], f: { phq9: { 9: 2 }, crisis: { 1: 2, 2: 2, 3: 1, 4: 0, 5: 2 } } }),
    'TEACHER-001': PS({ n: 1, label: 'Благополучный психологический профиль', v: 0.1 }),
    'TEACHER-002': PS({ n: 2, label: 'Повышенный стресс и истощение', v: 0.3, L: { wb: 0.66, st: 0.8, ex: 0.84, sl: 0.72, cp: 0.55 }, cycles: 2, trend: 0.1, f: { who5: { 4: 1 }, pss10: { 1: 5, 3: 5 } } }),
    'TEACHER-003': PS({ n: 3, label: 'Выраженные показатели по трём компонентам авторского профиля выгорания', v: 0.35, L: { wb: 0.7, st: 0.68, ex: 0.86, ds: 0.88, ef: 0.84, en: 0.8 }, f: { who5: { 5: 1 }, pss10: { 4: 2, 5: 2, 7: 2, 8: 2 } } }),
    'TEACHER-004': PS({ n: 4, label: 'Низкая самоэффективность', v: 0.25, L: { wb: 0.6, st: 0.6, ef: 0.82, ef2: 0.86 }, cycles: 2, trend: -0.15, f: { pss10: { 4: 1, 5: 2, 7: 2, 8: 1 } } }),
    'TEACHER-005': PS({ n: 5, label: 'Сигналы трудностей эмоциональной регуляции', v: 0.3, L: { wb: 0.55, st: 0.76, ex: 0.6, er: 0.86, an: 0.72, ei: 0.75 }, b4: [4], f: { ab1: { 3: 5 }, pss10: { 1: 5, 3: 5, 7: 1 } } }),
    'TEACHER-006': PS({ n: 6, label: 'Недостаток социальной поддержки', v: 0.25, L: { wb: 0.6, ds: 0.72, so: 0.86, lo: 0.84 }, f: { ab2: { 3: 5 }, who5: { 5: 2 } } }),
    'TEACHER-007': PS({ n: 7, label: 'Деструктивный маркер (поведенческий риск)', v: 0.3, L: { wb: 0.5, st: 0.66, ag: 0.78, er: 0.6 }, b4: [3, 4] })
  };

  /* ---------- Генерация ответов по «нагрузке» ---------- */
  const DIM = { who5: 'wb', pss10: 'st', brs: 'rs', cbi_s: 'ex', cbi_p: 'ex', cbi_w: 'ex', cbi_c: 'ex', ab1: 'ex', ab2: 'ds', ab3: 'ef', ab4: 'b4', gses: 'ef2', rses: 'se', cdrisc10: 'rs', hall: 'ei', mspss: 'so', dopo: 'lo', cope30: 'cp', erq: 'er', isi: 'sl', uwes9: 'en', gad7: 'an', phq9: 'dp', pgsi: 'gm', digital: 'dg', financial: 'fn', aggression: 'ag', crisis: 'cr' };
  const AV = [4, 20, 18, 30, 16, 24, 14, 26], AD = [9, 23, 6, 29, 11, 17, 3, 12, 8, 25, 13, 28];
  const DIR = { who5: () => -1, pss10: (i) => ([4, 5, 7, 8].includes(i) ? -1 : 1), cbi_w: (i) => (i === 4 ? -1 : 1), cbi_s: (i) => (i === 4 ? -1 : 1), brs: (i) => ([2, 4, 6].includes(i) ? 1 : -1), gses: () => -1, rses: (i) => ([2, 5, 6, 8, 9].includes(i) ? 1 : -1), cdrisc10: () => -1, mspss: () => -1, uwes9: () => -1, hall: () => -1,
    erq: (i) => ([2, 6, 8, 9].includes(i) ? 1 : -1), dopo: (i) => ([1, 5, 6, 14, 16, 21].includes(i) ? 1 : [4, 10].includes(i) ? -1 : [3, 7, 9, 12, 15, 17, 19, 22, 24].includes(i) ? -1 : 0), cope30: (i) => (AV.includes(i) ? 1 : AD.includes(i) ? -1 : 0) };
  function synth(code, L, r, force) {
    const I = D.INSTR[code], a = [];
    for (let i = 1; i <= I.n; i++) {
      const vals = D.optsFor(code, i - 1, {}).map((o) => o[0]).sort((x, y) => x - y), lo = vals[0], hi = vals[vals.length - 1];
      const dir = DIR[code] ? DIR[code](i) : 1; const p = dir > 0 ? L : dir < 0 ? 1 - L : 0.35 + L * 0.2;
      const target = lo + (hi - lo) * clamp(p + (r() - 0.5) * 0.34, 0, 1);
      a.push(vals.reduce((b, v) => (Math.abs(v - target) < Math.abs(b - target) ? v : b), vals[0]));
    }
    if (code === 'phq9') a[8] = 0;   // пункт 9 — только в сценарии протокола безопасности (задаётся явно)
    if (code === 'crisis') a.fill(0);
    Object.keys(force || {}).forEach((k) => (a[+k - 1] = force[k]));
    return a;
  }

  /* ---------- Прогон воронки для синтетического пользователя ---------- */
  let BASE = null;
  function who5BySid() { const m = {}; U.seeds().forEach((r) => (m[r.sid] = m[r.sid] || []).push(r)); return m; }
  function genUser(aud, n, r, w5) {
    const id = pid(aud, n), P = U.PERSONAS[id];
    const u = { id, aud, synthetic: true, persona: P ? P.label : null, personaN: P ? P.n : null, instr: [], assigns: {}, lect: {}, alerts: [], regAt: iso(day(8, 1 + Math.floor(r() * 10))) };
    const seeded = aud === 'student' && w5 && w5.length;
    const screened = P || seeded || (aud === 'teacher' && n <= 18);
    if (!screened) {
      if (r() < 0.45) { const l = M.LECT[Math.floor(r() * 4)]; u.lect[l.id] = { openedAt: iso(day(9, 5 + Math.floor(r() * 50) % 28)), done: r() < 0.5 ? [0, 1] : [], ans: {} }; }
      u.lastActive = Object.values(u.lect)[0] ? Object.values(u.lect)[0].openedAt : u.regAt; return u;
    }
    /* Измерения нагрузки */
    let L;
    if (P) L = Object.assign({}, P.L);
    else { const wi = seeded ? w5.reduce((s, x) => s + x.idx, 0) / w5.length : 30 + r() * 60; const d = clamp((88 - wi) / 72, 0.03, 0.95); L = base(0); Object.keys(L).forEach((k) => (L[k] = clamp(d + (r() - 0.5) * 0.4, 0, 1))); L.cr = 0; if (aud === 'teacher') L.ds = clamp(L.ds + 0.08, 0, 1); }
    const e = P ? 1 : 0.3 + r() * 0.6; u.engage = e;
    /* Маркеры блока 4 для случайных пользователей */
    let b4 = P ? P.b4 : [], ctx = P ? P.ctx : [];
    if (!P && L.wb > 0.62 && r() < 0.3) { b4 = [[1, 2, 4, 5][Math.floor(r() * 4)]]; if (b4[0] === 1 || b4[0] === 2) ctx = [r() < 0.6 ? 'scroll' : r() < 0.5 ? 'alcohol' : 'gambling']; }
    /* Циклы: для студентов с записями WHO-5 — по датам существующих записей */
    const cyc = seeded ? w5.map((x) => new Date(x.at)) : (() => { const k = P ? P.cycles : r() < 0.35 ? 2 : 1; const last = P ? day(9, 24 + (P.n % 8), 10 + (P.n % 6)) : new Date(2026, 8, 14 + Math.floor(r() * 45), 9 + Math.floor(r() * 9)); return Array.from({ length: k }, (_, j) => new Date(last.getTime() - (k - 1 - j) * (21 + Math.floor(r() * 6)) * DAY)); })();
    const res = [];
    /* Сценарий описывает итоговое состояние; ранние циклы строятся «назад» с учётом тренда */
    const tdims = P ? Object.keys(L).filter((x) => x !== 'cr' && L[x] > 0.25) : [];
    if (P && P.trend && cyc.length > 1) tdims.forEach((x) => (L[x] = clamp(L[x] - P.trend * (cyc.length - 1), 0, 1)));
    cyc.forEach((t0, k) => {
      if (k && P) tdims.forEach((x) => (L[x] = clamp(L[x] + P.trend, 0, 1)));
      if (k && !P) Object.keys(L).forEach((x) => { if (x !== 'cr') L[x] = clamp(L[x] + (r() - 0.55) * 0.18, 0, 1); });
      const lastCycle = k === cyc.length - 1; const forceOf = (code) => (P && P.f[code] && (lastCycle || P.trend >= 0) ? P.f[code] : null);
      let t = t0.getTime(); const push = (code, ans, extra) => { const ent = Object.assign({ code, at: iso(new Date(t)), answers: ans, res: D.scoreInstr(code, ans, {}), synthetic: true, mock: !D.isConnected(code, {}) }, extra || {}); res.push(ent); t += (0.3 + r() * 2.5) * H; return ent; };
      /* Этап 0 */
      if (seeded) { const rec = w5[k]; res.push({ code: 'who5', at: rec.at, answers: rec.a, res: D.scoreInstr('who5', rec.a, {}), synthetic: true, rid: rec.id, fromSeed: true }); t += 0.2 * H; }
      else push('who5', synth('who5', L.wb, r, forceOf('who5')));
      if (!(seeded && aud === 'student' && (n === 13 || n === 24) && k === 0)) push('pss10', synth('pss10', L.st, r, forceOf('pss10')));
      /* Блок 4 — параллельно */
      if (P || r() < 0.55 + e * 0.4) { const a = synth('ab4', clamp(L.cp * 0.35, 0, 0.42), r).map((v) => Math.min(v, 2)); b4.forEach((s) => (a[s - 1] = 3 + (r() < 0.5 ? 1 : 0))); push('ab4', a, { ctx: a[0] >= 3 ? ctx : [] }); }
      /* Воронка: проходим то, что назначает алгоритм */
      for (let it = 0; it < 6; it++) {
        const A = D.analyze(res, { aud, now: t + H, texts: {} }); if (!A) break;
        const todo = A.next.filter((p) => !res.some((x) => x.code === p.code && t - new Date(x.at) < 3 * DAY) && !['who5', 'pss10', 'ab4'].includes(p.code));
        if (!todo.length) break; let any = false;
        todo.forEach((p) => { if (p.code === 'crisis' && !(P && P.L.cr)) return; if (!P && r() > e) return; any = true;
          const code = p.code; let ans = synth(code, L[DIM[code]] != null ? L[DIM[code]] : 0.3, r, forceOf(code));
          if (/^ab[123]$/.test(code) || ['digital', 'financial', 'aggression'].includes(code)) ans = ans.map((v) => (P ? v : Math.min(v, L[DIM[code]] > 0.6 ? 5 : 3)));
          push(code, ans); });
        if (!any) break;
      }
      /* Маршрут: техники, лекции, уведомления */
      const A = D.analyze(res, { aud, now: t, texts: {} }); if (!A) return;
      D.route(A, Object.keys(u.assigns)).techs.forEach((tt, j) => {
        const rec = new Date(t + H * (1 + j)); const a = { tid: tt.tid, need: tt.need, rec: iso(rec), by: 'auto', reason: D.NEEDS[tt.need] ? D.NEEDS[tt.need].title : 'Профилактика', trigger: (A.trajectories.find((x) => x.needs.includes(tt.need)) || {}).title || A.fired.filter((f) => (f.needs || []).includes(tt.need)).map((f) => f.id).join(', ') || 'Профилактический уровень', ratings: [], count: 0 };
        const x = r();
        if (x < e * 0.8) { a.openedAt = iso(new Date(rec.getTime() + DAY * (1 + r() * 3))); a.startedAt = a.openedAt; a.count = 1 + (r() < e * 0.6 ? 1 + Math.floor(r() * 3) : 0); a.completedAt = iso(new Date(new Date(a.startedAt).getTime() + DAY * (a.count - 1) * 3 + 6e5)); if (r() < 0.75) a.ratings.push(clamp(Math.round(3 + e * 2 + (r() - 0.5) * 1.5), 1, 5)); if (r() < 0.3) a.feedback = ['Помогло перед экзаменом', 'Стало легче засыпать', 'Сложно выделить время, но полезно', 'Понравилось, буду повторять'][Math.floor(r() * 4)]; }
        else if (x < e * 0.8 + 0.15) { a.openedAt = iso(new Date(rec.getTime() + DAY * 2)); a.startedAt = a.openedAt; }
        else if (x < e * 0.8 + 0.3) a.openedAt = iso(new Date(rec.getTime() + DAY * 3));
        u.assigns[a.tid] = a;
      });
      D.route(A, []).lectures.forEach((lid) => {
        if (u.lect[lid]) return; const x = r(), Lc = M.lect(lid), at = new Date(t + DAY * (1 + r() * 5));
        if (x < e * 0.9) { const k2 = x < e * 0.55 ? Lc.ch.length : 1 + Math.floor(r() * (Lc.ch.length - 1)); u.lect[lid] = { rec: iso(new Date(t)), openedAt: iso(at), startedAt: iso(at), done: Array.from({ length: k2 }, (_, i) => i), ans: {}, completedAt: k2 === Lc.ch.length ? iso(new Date(at.getTime() + DAY * 2)) : null, rating: k2 === Lc.ch.length && r() < 0.7 ? clamp(Math.round(3.5 + e * 1.5), 1, 5) : null }; }
        else u.lect[lid] = { rec: iso(new Date(t)) };
      });
      if (A.critical) {
        const trig = res.filter((x) => (x.code === 'ab4' && (x.res.signals || []).length) || (x.code === 'phq9' && x.res.safety) || (x.code === 'crisis' && x.res.urgent)).pop();
        const at = trig ? trig.at : iso(new Date(t)); const age = (U.TODAY - new Date(at)) / DAY;
        if (!u.alerts.some((a) => a.at === at)) u.alerts.push({ id: 'AL-' + id + '-' + (k + 1), uid: id, at, kind: A.safety ? 'safety' : 'critical', prio: A.safety ? 'Срочно' : 'Высокий', text: A.signals.filter((s) => s.kind !== 'attention').map((s) => s.text).join('; '), status: age > 14 ? 'closed' : age > 4 ? 'consult' : age > 1 ? 'contacted' : 'new', synthetic: true });
      }
    });
    u.instr = res.filter((x) => !(aud === 'student' && x.code === 'who5' && x.fromSeed));
    u.simInstr = res;
    if (aud === 'student' && !seeded) u.personaW5 = res.filter((x) => x.code === 'who5');
    const dates = [u.regAt].concat(res.map((x) => x.at), Object.values(u.assigns).flatMap((a) => [a.openedAt, a.completedAt]), Object.values(u.lect).flatMap((l) => [l.openedAt, l.completedAt])).filter(Boolean).sort();
    u.lastActive = dates[dates.length - 1];
    return u;
  }
  U.baseUsers = function () {
    if (BASE) return BASE;
    /* Синтетическая база строится одинаково при любом положении переключателя демо-макетов */
    const st = S.state, prev = st ? st.mockOff : undefined; if (st) st.mockOff = false;
    const r = rng(77017), w5 = who5BySid(); BASE = {};
    try {
      for (let n = 1; n <= U.POP.student; n++) { if (n === 27) continue; const id = pid('student', n); BASE[id] = genUser('student', n, r, w5[id]); }
      for (let n = 1; n <= U.POP.teacher; n++) { if (n === 25) continue; BASE[pid('teacher', n)] = genUser('teacher', n, r); }
    } finally { if (st) st.mockOff = prev; }
    return BASE;
  };

  /* Записи WHO-5 демонстрационных студентов-сценариев попадают в общий реестр WHO-5 психолога */
  const _records = S.records;
  let PREC = null;
  S.records = function () {
    if (!PREC) { PREC = []; Object.values(U.baseUsers()).forEach((u) => (u.personaW5 || []).forEach((x, k) => { const s = U.score(x.answers); const age = (U.TODAY - new Date(x.at)) / DAY;
      PREC.push({ id: 'R-' + u.id.slice(-3) + (k + 1), sid: u.id, at: x.at, a: x.answers, raw: s.raw, idx: s.idx, status: age > 7 ? (U.isLow(s.idx) ? 'recs' : 'reviewed') : 'new', comment: '', note: age > 7 ? 'Демо-заметка: результат рассмотрен в рамках сопровождения по сценарию.' : '', rec: '', techs: [], trs: [], own: false, seed: true }); })); }
    const list = _records(); PREC.forEach((r) => list.push(Object.assign({}, r, (S.state.edits || {})[r.id] || {})));
    return list.sort((x, y) => new Date(y.at) - new Date(x.at));
  };

  /* ---------- Хранилище сессии: миграция без потери существующих данных ---------- */
  const ensure = () => { const st = S.state; st.ud = st.ud || {}; st.instrTexts = st.instrTexts || {}; st.alerts = st.alerts || []; st.alertEdits = st.alertEdits || {}; st.edits = st.edits || {}; };
  const _reset = S.reset;
  S.reset = function () { _reset(); ensure(); S.save(); };
  const _init = S.init;
  S.init = function () {
    _init(); ensure(); const st = S.state;
    /* Миграция: прохождения 22-вопросного скрининга версии 2.0 становятся результатами авторских блоков 1–4 */
    Object.keys(st.ud).forEach((id) => { const d = st.ud[id]; if (d.sessions && d.sessions.length) { d.instr = d.instr || [];
      d.sessions.forEach((s) => { ['b1', 'b2', 'b3', 'b4'].forEach((b, i) => { const code = 'ab' + (i + 1), a = s.answers && s.answers[b]; if (a && !d.instr.some((x) => x.code === code && x.at === s.at)) d.instr.push({ code, at: s.at, answers: a, res: D.scoreInstr(code, a), ctx: code === 'ab4' ? s.context || [] : undefined, migrated: true }); }); });
      d.sessions = []; }
      if (d.instr) d.instr = d.instr.filter((x) => D.INSTR[x.code] && Array.isArray(x.answers) && x.answers.length === D.INSTR[x.code].n).map((x) => Object.assign(x, { res: D.scoreInstr(x.code, x.answers) })); });
    st.v3 = true; S.save();
  };
  const ud = (id) => (S.state.ud[id] = S.state.ud[id] || { instr: [], assigns: {}, lect: {}, notes: [], offers: [], events: [], fav: [], drafts: {} });
  const ev = (id, type, text) => { ud(id).events.unshift({ at: new Date().toISOString(), type, text }); };
  S.ud = ud;
  S.twSave = (uid, tid, data) => { const d = ud(uid); d.tw = d.tw || {}; d.tw[tid] = Object.assign({}, d.tw[tid] || {}, data); S.save(); };

  /* Пользователь = синтетическая база (если есть) + действия этой демо-сессии */
  S.user = function (id) {
    const b = U.baseUsers()[id]; const o = S.state.ud[id] || {};
    const aud = id.startsWith('TEACHER') ? 'teacher' : 'student';
    if (!b && id !== U.ME[aud]) return null;
    const u = { id, aud, synthetic: !!b, own: !b, persona: b ? b.persona : null, personaN: b ? b.personaN : null, regAt: b ? b.regAt : S.state.created };
    u.instr = (b ? b.instr : []).concat(o.instr || []).filter((x) => D.INSTR[x.code]);
    if (aud === 'student') S.records().filter((r) => r.sid === id && !(b && b.personaW5 && b.personaW5.some((x) => x.at === r.at))).forEach((r) => u.instr.push({ code: 'who5', at: r.at, answers: r.a, res: D.scoreInstr('who5', r.a), rid: r.id, synthetic: !!r.seed }));
    if (b && b.personaW5) u.instr = u.instr.concat(b.personaW5);
    u.instr.sort((x, y) => new Date(x.at) - new Date(y.at));
    u.assigns = {}; Object.assign(u.assigns, JSON.parse(JSON.stringify(b ? b.assigns : {}))); Object.keys(o.assigns || {}).forEach((k) => (u.assigns[k] = Object.assign({ ratings: [], count: 0 }, u.assigns[k] || {}, o.assigns[k])));
    u.lect = {}; Object.assign(u.lect, JSON.parse(JSON.stringify(b ? b.lect : {}))); Object.keys(o.lect || {}).forEach((k) => (u.lect[k] = Object.assign({ done: [], ans: {} }, u.lect[k] || {}, o.lect[k])));
    u.notes = o.notes || []; u.manual = o.manual || null; u.offers = o.offers || []; u.fav = o.fav || []; u.consent = o.consent; u.drafts = o.drafts || {};
    u.events = o.events || [];
    u.alerts = S.alerts().filter((a) => a.uid === id);
    u.case = o.case || (u.alerts.length ? { status: u.alerts[u.alerts.length - 1].status, at: u.alerts[u.alerts.length - 1].at } : null);
    const dates = [u.regAt, b && b.lastActive].concat(u.events.map((e) => e.at), u.instr.map((s) => s.at)).filter(Boolean).sort();
    u.lastActive = dates[dates.length - 1];
    return u;
  };
  S.usersOf = (aud) => { const ids = Object.keys(U.baseUsers()).filter((id) => U.baseUsers()[id].aud === aud); ids.push(U.ME[aud]); return ids.map(S.user).filter(Boolean); };

  /* Анализ пользователя — единый алгоритм D.analyze */
  S.analysis = function (u) {
    if (!u || !u.instr.length) return null;
    return D.analyze(u.instr, { aud: u.aud, now: U.refNow(u), manual: u.manual, offers: u.offers });
  };

  /* ---------- Уведомления психологической службе ---------- */
  U.CASE = { new: ['Новое', 'st-new'], contacted: ['Связались', 'st-review'], consult: ['Назначена консультация', 'st-recs'], closed: ['Закрыто', 'st-reviewed'] };
  S.alerts = function () {
    const ed = S.state.alertEdits || {};
    return Object.values(U.baseUsers()).flatMap((u) => u.alerts || []).concat(S.state.alerts || []).map((a) => Object.assign({}, a, ed[a.id] || {})).sort((x, y) => new Date(y.at) - new Date(x.at));
  };
  S.setAlert = (aid, status) => { S.state.alertEdits[aid] = Object.assign({}, S.state.alertEdits[aid] || {}, { status, updated: new Date().toISOString() }); S.log('alert', null, 'Уведомление ' + aid + ': статус «' + U.CASE[status][0] + '»'); S.save(); };

  /* Статус техники: «открыта» не считается выполнением */
  U.techStatus = function (a) {
    if (!a) return 'available';
    if (a.skipped && !a.completedAt) return 'skipped';
    if (a.count >= 2) return 'repeated';
    if (a.completedAt) return 'completed';
    if (a.startedAt) return (Date.now() - new Date(a.startedAt)) / H > D.CONFIG.staleStartHours ? 'incomplete' : 'started';
    if (a.openedAt) return 'opened';
    return a.removed ? 'available' : 'recommended';
  };
  U.lectStatus = function (l) {
    const done = (l && l.done) || [];
    if (!l || (!l.openedAt && !done.length)) return l && l.rec ? 'recommended' : 'available';
    if (l.completedAt) return 'completed';
    if (done.length) return 'progress';
    return 'started';
  };
  U.LSTATUS = { available: ['Доступна', ''], recommended: ['Рекомендована', 'st-new'], started: ['Начата', 'st-review'], progress: ['В процессе', 'st-review'], completed: ['Завершена', 'st-recs'] };
  U.lectPct = (l, L) => (l && l.done ? Math.round((l.done.length / L.ch.length) * 100) : 0);

  /* ---------- Действия пользователя (студент / преподаватель) ---------- */
  S.draft = (aud, code) => (ud(U.ME[aud]).drafts || {})[code] || null;
  S.saveDraft = (aud, code, data) => { const d = ud(U.ME[aud]); d.drafts = d.drafts || {}; d.drafts[code] = Object.assign({ at: new Date().toISOString() }, data); S.save(); };
  S.clearDraft = (aud, code) => { const d = ud(U.ME[aud]); if (d.drafts) delete d.drafts[code]; S.save(); };
  S.addInstr = function (aud, code, answers, extra) {
    const id = U.ME[aud], d = ud(id), before = S.analysis(S.user(id));
    let entry;
    if (code === 'who5' && aud === 'student') { const rec = S.addAttempt(answers); entry = { code, at: rec.at, rid: rec.id }; }
    else { entry = Object.assign({ code, at: new Date().toISOString(), answers, res: D.scoreInstr(code, answers), mock: D.isMock(code) }, extra || {}); d.instr.push(entry); }
    d.offers = (d.offers || []).filter((o) => o.code !== code);
    if (d.drafts) delete d.drafts[code];
    ev(id, 'instr', 'Пройден модуль «' + D.userName(code, aud) + '»');
    const u = S.user(id), A = S.analysis(u);
    if (A) {
      /* Маршрутизация рекомендаций: не более трёх новых активных техник */
      D.route(A, Object.keys(u.assigns).filter((k) => !u.assigns[k].removed && U.techStatus(u.assigns[k]) !== 'completed')).techs.forEach((t) => {
        if (!d.assigns[t.tid] || d.assigns[t.tid].removed) d.assigns[t.tid] = { tid: t.tid, need: t.need, rec: new Date().toISOString(), by: 'auto', reason: D.NEEDS[t.need] ? D.NEEDS[t.need].title : 'Профилактика', trigger: (A.trajectories.find((x) => x.needs.includes(t.need)) || {}).title || 'Профилактический уровень', ratings: [], count: 0, own: true }; });
      A.lectures.slice(0, 2).forEach((lid) => { d.lect[lid] = Object.assign({ done: [], ans: {} }, d.lect[lid] || {}, { rec: d.lect[lid] && d.lect[lid].rec ? d.lect[lid].rec : new Date().toISOString() }); });
      /* Уведомление психологической службе при появлении критического сигнала (блок 4 работает сразу) */
      const crit = A.signals.filter((s) => s.kind !== 'attention'); const was = before ? before.signals.filter((s) => s.kind !== 'attention').map((s) => s.text) : [];
      const fresh = crit.filter((s) => !was.includes(s.text));
      if (fresh.length) {
        const al = { id: 'AL-' + Date.now().toString(36), uid: id, at: new Date().toISOString(), kind: A.safety ? 'safety' : 'critical', prio: A.safety ? 'Срочно' : 'Высокий', text: fresh.map((s) => s.text).join('; '), status: 'new', consent: u.consent !== false };
        S.state.alerts.push(al); d.case = { status: 'new', at: al.at };
        S.log('crisis', null, id + ': ' + (A.safety ? 'протокол безопасности' : 'статус «Критический риск»') + ' — ' + al.text + (u.consent === false ? ' (пользователь не разрешил активный контакт)' : ''));
      }
      S.log('screen', null, id + ': ' + D.INSTR[code].official + ' · уровень поддержки ' + A.level.n);
    }
    S.save(); return A;
  };
  S.setConsent = (aud, v) => { ud(U.ME[aud]).consent = v; S.save(); };
  S.techEvent = function (uid, tid, type, val) {
    const d = ud(uid), now = new Date().toISOString(); const bs = S.user(uid).assigns[tid];
    const a = (d.assigns[tid] = Object.assign({ tid, by: 'self', rec: null, reason: 'Выбрана самостоятельно', ratings: [], count: 0, own: true }, bs || {}, d.assigns[tid] || {}));
    const T = M.TECH.find((x) => x.id === tid);
    if (type === 'open') { if (!a.openedAt) a.openedAt = now; }
    if (type === 'start') { a.startedAt = now; a.skipped = null; ev(uid, 'tech', 'Начата техника «' + T.title + '»'); }
    if (type === 'complete') { a.completedAt = now; a.count = (a.count || 0) + 1; if (!a.startedAt) a.startedAt = now; a.history = (a.history || []).concat([now]); ev(uid, 'tech', (a.count > 1 ? 'Повторно выполнена' : 'Завершена') + ' техника «' + T.title + '»'); }
    if (type === 'skip') { a.skipped = now; ev(uid, 'tech', 'Отмечена как пропущенная техника «' + T.title + '»'); }
    if (type === 'rate') { a.ratings = (a.ratings || []).concat([val]); ev(uid, 'tech', 'Оценка полезности «' + T.title + '»: ' + val + '/5'); }
    if (type === 'feedback') a.feedback = val;
    if (type === 'fav') d.fav = d.fav.includes(tid) ? d.fav.filter((x) => x !== tid) : d.fav.concat([tid]);
    S.save();
  };
  S.lectEvent = function (uid, lid, type, val) {
    const d = ud(uid), now = new Date().toISOString(); const bs = S.user(uid).lect[lid] || {};
    const l = (d.lect[lid] = Object.assign({ done: [], ans: {} }, bs, d.lect[lid] || {}));
    const L = M.lect(lid);
    if (type === 'open') { if (!l.openedAt) { l.openedAt = now; ev(uid, 'lect', 'Открыта лекция «' + L.title + '»'); } l.last = val != null ? val : l.last || 0; }
    if (type === 'pos') l.last = val;
    if (type === 'chapter') { if (!l.startedAt) l.startedAt = now; if (!l.done.includes(val)) l.done = l.done.concat([val]); if (l.done.length === L.ch.length && !l.completedAt) { l.completedAt = now; ev(uid, 'lect', 'Завершена лекция «' + L.title + '»'); } }
    if (type === 'ans') { l.ans = Object.assign({}, l.ans, val); if (!l.startedAt) l.startedAt = now; }
    if (type === 'rate') l.rating = val;
    if (type === 'feedback') l.feedback = val;
    S.save();
  };

  /* ---------- Действия психолога ---------- */
  S.psy = {
    note: (uid, text) => { ud(uid).notes.unshift({ at: new Date().toISOString(), text }); S.log('note', null, uid + ': профессиональная заметка'); S.save(); },
    level: (uid, level, reason) => { ud(uid).manual = level ? { level, reason, at: new Date().toISOString() } : null; S.log('status', null, uid + ': ' + (level ? 'уровень поддержки установлен специалистом — ' + level : 'ручная корректировка уровня снята')); S.save(); },
    assign: (uid, tid, reason) => { const d = ud(uid); d.assigns[tid] = Object.assign({ ratings: [], count: 0 }, S.user(uid).assigns[tid] || {}, d.assigns[tid] || {}, { tid, rec: new Date().toISOString(), by: 'psych', reason: reason || 'Назначена психологом', trigger: 'Решение специалиста', removed: false }); S.log('rec', null, uid + ': назначена техника «' + M.TECH.find((t) => t.id === tid).title + '»'); S.save(); },
    unassign: (uid, tid) => { const d = ud(uid); d.assigns[tid] = Object.assign({}, S.user(uid).assigns[tid], d.assigns[tid] || {}, { removed: true }); S.log('rec', null, uid + ': рекомендация техники снята'); S.save(); },
    offer: (uid, code) => { const d = ud(uid); if (!d.offers.some((o) => o.code === code)) d.offers.push({ code, at: new Date().toISOString(), by: 'psych' }); S.log('rec', null, uid + ': инициирована дополнительная оценка — ' + D.INSTR[code].official); S.save(); },
    lecture: (uid, lid) => { const d = ud(uid); d.lect[lid] = Object.assign({ done: [], ans: {} }, S.user(uid).lect[lid] || {}, d.lect[lid] || {}, { rec: new Date().toISOString(), byPsych: true }); S.log('rec', null, uid + ': рекомендована лекция «' + M.lect(lid).title + '»'); S.save(); },
    caseStatus: (uid, status) => { ud(uid).case = { status, at: new Date().toISOString() }; S.alerts().filter((a) => a.uid === uid && a.status !== 'closed').forEach((a) => (S.state.alertEdits[a.id] = Object.assign({}, S.state.alertEdits[a.id] || {}, { status }))); S.log('alert', null, uid + ': статус обращения «' + U.CASE[status][0] + '»'); S.save(); },
    connect: (code, lines, extra) => { S.state.instrTexts[code] = lines; if (extra && extra.opts) S.state.instrTexts[code + ':opts'] = extra.opts; if (extra && extra.key) S.state.instrTexts[code + ':key'] = extra.key; S.log('rec', null, 'Подключён текст методики: ' + D.INSTR[code].official); S.save(); },
    disconnect: (code) => { delete S.state.instrTexts[code]; delete S.state.instrTexts[code + ':opts']; delete S.state.instrTexts[code + ':key']; S.save(); },
    mock: (on) => { S.state.mockOff = !on; S.log('rec', null, 'Демо-макеты методик без текста: ' + (on ? 'включены' : 'выключены')); S.save(); }
  };

  /* ---------- Агрегированная статистика (единый источник для психолога и администрации) ---------- */
  const inPeriod = (at, p) => { if (!p || p === 'all') return true; const m = new Date(at).getMonth(); return p === 'm' + (m + 1); };
  U.PERIODS = [['all', 'Весь период'], ['m9', 'Сентябрь'], ['m10', 'Октябрь'], ['m11', 'Ноябрь'], ['m12', 'Декабрь']];
  U.RES_CODES = ['gses', 'rses', 'brs', 'cdrisc10', 'hall', 'mspss', 'cope30', 'erq', 'isi', 'uwes9', 'gad7', 'dopo', 'phq9'];
  U.agg = function (aud, f) {
    f = f || {};
    const users = aud === 'all' ? S.usersOf('student').concat(S.usersOf('teacher')) : S.usersOf(aud);
    const registered = users.length; const now = Math.max(Date.now(), U.TODAY.getTime());
    const rows = users.map((u) => {
      const A = S.analysis(u); const inst = u.instr.filter((x) => inPeriod(x.at, f.period));
      const active = u.lastActive && now - new Date(u.lastActive) < 30 * DAY;
      const as = Object.values(u.assigns).filter((a) => !a.removed && a.rec); const lect = Object.values(u.lect).filter((l) => l.openedAt);
      const tr = A ? Object.values(A.dyn).map((d) => d.trend) : [];
      return { u, A, inst, active, as, lect, lectDone: Object.values(u.lect).filter((l) => l.completedAt).length, trend: tr.includes('worse') ? 'worse' : tr.includes('better') ? 'better' : tr.includes('stable') ? 'stable' : 'first' };
    });
    let R = rows;
    if (f.activity === 'active') R = R.filter((x) => x.active); if (f.activity === 'inactive') R = R.filter((x) => !x.active);
    if (f.dyn && f.dyn !== 'all') R = R.filter((x) => x.trend === f.dyn);
    if (f.lect === 'done') R = R.filter((x) => x.lectDone > 0); if (f.lect === 'none') R = R.filter((x) => !x.lect.length);
    const part = R.filter((x) => x.A && x.inst.length);                       // участвовали в диагностике в периоде
    const scr = part.filter((x) => x.A.screen);                               // завершили первичный скрининг
    const out = { aud, registered, n: R.length, part: part.length, screened: scr.length, coverage: R.length ? scr.length / R.length : 0, active: R.filter((x) => x.active).length };
    out.sessions = R.reduce((s, x) => s + x.inst.length, 0);
    out.repeat = R.filter((x) => x.u.instr.filter((i) => i.code === 'who5').length > 1).length;
    out.levels = [1, 2, 3, 4].map((l) => part.filter((x) => x.A.level.n === l).length);
    out.consult = part.filter((x) => x.A.consult).length;
    out.critical = part.filter((x) => x.A.critical).length; out.safety = part.filter((x) => x.A.safety).length;
    out.deep = part.filter((x) => x.A.plan.some((p) => !['who5', 'pss10', 'ab4'].includes(p.code))).length;
    const bandsOf = (code) => { const v = part.map((x) => x.A.latest[code]).filter(Boolean).map((e) => e.res); return { n: v.length, bands: [0, 1, 2, 3].map((k) => v.filter((r) => r.band === k).length), mean: v.length ? v.reduce((s, r) => s + (r.total || 0), 0) / v.length : 0 }; };
    out.who5 = bandsOf('who5'); out.who5.low = out.who5.bands[2] + out.who5.bands[3];
    out.pss = bandsOf('pss10');
    out.blocks = {}; D.BLOCKS.forEach((b) => { const v = part.map((x) => x.A.blocks[b.id]).filter(Boolean); out.blocks[b.id] = { n: v.length, bands: [0, 1, 2, 3].map((k) => v.filter((y) => y.band === k).length), high: v.filter((y) => y.band >= 2).length }; });
    out.markers = { users: part.filter((x) => x.A.c.b4sig.length).length, total: part.reduce((s, x) => s + x.A.c.b4sig.length, 0), byItem: [1, 2, 3, 4, 5, 6].map((n) => part.filter((x) => x.A.c.b4sig.includes(n)).length), assessed: out.blocks.b4.n };
    out.gses = bandsOf('gses');
    out.instrUse = {}; Object.keys(D.INSTR).forEach((k) => { const done = R.reduce((s, x) => s + x.inst.filter((i) => i.code === k).length, 0), offered = part.filter((x) => x.A.plan.some((p) => p.code === k)).length; if (done || offered) out.instrUse[k] = { done, offered, users: part.filter((x) => x.inst.some((i) => i.code === k)).length }; });
    out.resReq = U.RES_CODES.map((k) => ({ code: k, offered: part.filter((x) => x.A.plan.some((p) => p.code === k)).length, done: part.filter((x) => x.A.latest[k]).length })).filter((x) => x.offered || x.done);
    out.traj = D.TRAJ.map((t) => ({ id: t.id, title: t.title, n: part.filter((x) => x.A.trajectories.some((y) => y.id === t.id)).length }));
    out.dyn = { better: R.filter((x) => x.trend === 'better').length, stable: R.filter((x) => x.trend === 'stable').length, worse: R.filter((x) => x.trend === 'worse').length };
    const as = R.flatMap((x) => x.as); const st = as.map(U.techStatus);
    out.techs = { assigned: as.length, completed: st.filter((s) => s === 'completed' || s === 'repeated').length, started: st.filter((s) => s === 'started' || s === 'incomplete').length, opened: st.filter((s) => s === 'opened').length, notStarted: st.filter((s) => s === 'recommended').length, users: R.filter((x) => x.as.some((a) => a.completedAt)).length, recUsers: R.filter((x) => x.as.length).length };
    out.techs.rate = out.techs.assigned ? out.techs.completed / out.techs.assigned : 0;
    const pop = {}; as.forEach((a) => { pop[a.tid] = pop[a.tid] || { n: 0, done: 0, ratings: [] }; pop[a.tid].n++; if (a.completedAt) pop[a.tid].done++; pop[a.tid].ratings = pop[a.tid].ratings.concat(a.ratings || []); });
    out.techPop = Object.keys(pop).map((k) => ({ tid: k, n: pop[k].n, done: pop[k].done, rating: pop[k].ratings.length ? pop[k].ratings.reduce((s, v) => s + v, 0) / pop[k].ratings.length : null })).sort((a, b) => b.n - a.n);
    out.lect = { users: R.filter((x) => x.lect.length).length, completedUsers: R.filter((x) => x.lectDone).length, per: M.LECT.map((L) => { const ls = R.map((x) => x.u.lect[L.id]).filter((l) => l && l.openedAt); return { id: L.id, opened: ls.length, done: ls.filter((l) => l.completedAt).length, rec: R.filter((x) => x.u.lect[L.id] && x.u.lect[L.id].rec).length }; }) };
    const opened = out.lect.per.reduce((s, x) => s + x.opened, 0); out.lect.rate = opened ? out.lect.per.reduce((s, x) => s + x.done, 0) / opened : 0;
    /* Помесячная динамика: благополучие, стресс, доля выраженного истощения, участие */
    out.months = [8, 9, 10, 11].map((m) => {
      const ent = R.flatMap((x) => x.u.instr.filter((i) => new Date(i.at).getMonth() === m).map((i) => ({ i, uid: x.u.id })));
      const w = ent.filter((e) => e.i.code === 'who5'), p = ent.filter((e) => e.i.code === 'pss10'), ex = ent.filter((e) => /^(ab1|cbi_)/.test(e.i.code));
      return { m, label: ['сент.', 'окт.', 'нояб.', 'дек.'][m - 8], n: D.unique(ent.map((e) => e.uid)).length, entries: ent.length,
        who5: w.length ? w.reduce((s, e) => s + e.i.res.total, 0) / w.length : null, pss: p.length ? p.reduce((s, e) => s + e.i.res.total, 0) / p.length : null,
        exh: ex.length ? ex.filter((e) => e.i.res.band >= 2).length / ex.length : null, nW: w.length, nP: p.length, nE: ex.length };
    });
    out.rows = R;
    return out;
  };
  /* Административная версия: только агрегаты, порог минимальной группы, без строк пользователей и названий методик */
  U.aggAdmin = function (aud, f) {
    const a = U.agg(aud, f); delete a.rows; const k = (a.k = D.CONFIG.minGroup);
    a.suppressed = a.n < k || (a.part > 0 && a.part < k);
    if (a.suppressed) return { aud, k, suppressed: true, registered: f && Object.keys(f).some((x) => f[x] && f[x] !== 'all') ? null : a.registered };
    a.months = a.months.map((m) => (m.n < k ? { m: m.m, label: m.label, n: m.n, hidden: true } : m));
    ['who5', 'pss', 'gses'].forEach((x) => { if (a[x].n < k) a[x] = { n: a[x].n, hidden: true }; });
    D.BLOCKS.forEach((b) => { if (a.blocks[b.id].n < k) a.blocks[b.id] = { n: a.blocks[b.id].n, hidden: true }; });
    if (a.markers.assessed < k) a.markers = { hidden: true };
    delete a.levels; delete a.safety;
    return a;
  };
})();
