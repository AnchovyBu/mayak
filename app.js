/* МАЯК — маршрутизация и взаимодействие */
(function () {
  const V = window.V, S = U.S, { icon, esc } = U;
  const root = document.getElementById('app');
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  let current = 'home', breathTimer = null;

  S.init();

  const TITLES = {
    's-home': 'Главная', 's-test': 'Диагностика', 's-results': 'Мои результаты', 's-tech': 'Техники самопомощи', 's-trainings': 'Тренинги', 's-support': 'Психологическая поддержка',
    'e-home': 'Главная', 'e-problem': 'Понимание проблемы', 'e-signals': 'Тревожные сигналы', 'e-talk': 'Как взаимодействовать со студентом', 'e-practice': 'Практические рекомендации', 'e-tech': 'Техники самопомощи', 'e-trainings': 'Тренинги', 'e-support': 'Психологическая поддержка', 'e-materials': 'Полезные материалы',
    'p-home': 'Главная панель', 'p-results': 'Результаты диагностики', 'p-stats': 'Статистика диагностики', 'p-analytics': 'Аналитика', 'p-recs': 'Рекомендации', 'p-trainings': 'Тренинги и программы', 'p-history': 'История работы',
    's-resources': 'Мои ресурсы', 's-lectures': 'Лекции', 'e-diag': 'Диагностика', 'e-profile': 'Мой профиль', 'e-resources': 'Мои ресурсы', 'e-lectures': 'Лекции',
    'p-users': 'Пользователи', 'p-techs': 'Выполнение техник', 'p-lectures': 'Лекции', 'p-methods': 'Методики и правила',
    'a-home': 'Аналитика психологического благополучия университета', 'a-students': 'Студенты', 'a-teachers': 'Преподаватели', 'a-well': 'Психологическое благополучие', 'a-dyn': 'Динамика показателей', 'a-eng': 'Вовлечённость пользователей', 'a-lect': 'Лекции', 'a-tech': 'Техники самопомощи', 'a-reports': 'Отчёты'
  };
  const SUBS = {
    's-tech': 'Пошаговые протоколы программы, сгруппированные по четырём блокам. Каждая техника занимает от минуты до 90 минут.',
    's-trainings': 'Групповые психологические тренинги программы. Можно подать заявку на участие.',
    'e-tech': 'Техники подходят и для вас, и для рекомендаций студентам. Содержание — из программы методических рекомендаций.',
    'e-trainings': 'Четыре психологических тренинга программы. Целевая аудитория включает специалистов.',
    'e-practice': 'Семь практик, которые помогают создать поддерживающую и безопасную образовательную среду.',
    'p-results': 'Все прохождения ВОЗ-5 с обезличенными идентификаторами. Нажмите на строку, чтобы открыть карточку.',
    'p-stats': 'Все показатели рассчитываются из базы прохождений и пересчитываются при изменении фильтров.',
    'p-analytics': 'Анализ ответов по отдельным утверждениям методики и охват сопровождением.'
  };

  function view(name) {
    let m;
    if (['home', 'features', 'audience', 'contacts'].includes(name)) return { pub: true, html: V.home() };
    if (name === 'about') return { pub: true, html: V.about() };
    if (name === 'enter') return { pub: true, html: V.enter(), bare: true };
    const pre = name[0], role = { s: 'student', e: 'employee', p: 'psych', a: 'admin' }[pre];
    if (!role || name[1] !== '-') return null;
    const R = V.ROLES[role];
    const diagNav = pre === 's' ? 's-test' : 'e-diag';
    if ((m = name.match(/^([sep])-tech-([a-z]\w*)$/))) { const t = M.TECH.find((x) => x.id === m[2]); if (t && pre !== 'p') { const uid = U.ME[V.aud(pre)], a = S.user(uid).assigns[t.id]; if (!a || !a.openedAt) S.techEvent(uid, t.id, 'open'); } return { role, active: pre + (pre === 'p' ? '-trainings' : '-tech'), title: t ? t.title : 'Техника', html: V.techDetail(pre, m[2]) }; }
    if ((m = name.match(/^([se])-screen$/))) return { role, active: diagNav, title: 'Первичная оценка', html: V.runner(pre, 'screen') };
    if ((m = name.match(/^([se])-mod-(\w+)$/))) return { role, active: diagNav, title: D.INSTR[m[2]] ? D.userName(m[2], V.aud(pre)) : 'Модуль', html: D.INSTR[m[2]] && D.INSTR[m[2]].status !== 'potential' ? V.runner(pre, m[2]) : V.notFound(diagNav) };
    if ((m = name.match(/^([se])-lecture-(lec\d)(?:-(\d+))?$/))) { const uid = U.ME[V.aud(pre)]; if (M.lect(m[2])) S.lectEvent(uid, m[2], 'open', m[3] != null ? +m[3] : null); return { role, active: pre + '-lectures', title: 'Лекция', html: V.lectDetail(pre, m[2], m[3] != null ? +m[3] : null) }; }
    if ((m = name.match(/^p-lecture-(lec\d)$/))) return { role, active: 'p-lectures', title: 'Лекция', html: V.lectPreview(m[1]) };
    if ((m = name.match(/^p-user-([A-Z]+-\d+)$/))) return { role, active: 'p-users', title: 'Индивидуальный профиль', html: V.pUser(m[1]) };
    if ((m = name.match(/^([sep])-training-(tr\d)$/))) { const t = M.TRAININGS.find((x) => x.id === m[2]); return { role, active: pre + '-trainings', title: 'Тренинг', html: V.trDetail(pre, m[2], pre === 'p' ? null : role) }; }
    if ((m = name.match(/^p-record-(R-\d+)$/))) return { role, active: 'p-results', title: 'Карточка студента', html: V.pRecord(m[1]) };
    const map = {
      's-home': V.sHome, 's-test': () => V.diagHub('s'), 's-results': () => V.profile('s'), 's-resources': () => V.resources('s'), 's-lectures': () => V.lectList('s'), 's-tech': () => V.techList('s'), 's-trainings': () => V.trList('s', 'student'), 's-support': V.sSupport,
      'e-diag': () => V.diagHub('e'), 'e-profile': () => V.profile('e'), 'e-resources': () => V.resources('e'), 'e-lectures': () => V.lectList('e'),
      'p-users': V.pUsers, 'p-techs': V.pTechs, 'p-lectures': V.pLectures, 'p-methods': V.pMethods,
      'a-home': V.aHome, 'a-students': () => V.aAud('student'), 'a-teachers': () => V.aAud('teacher'), 'a-well': V.aWell, 'a-dyn': V.aDyn, 'a-eng': V.aEng, 'a-lect': V.aLect, 'a-tech': V.aTech, 'a-reports': V.aReports,
      'e-home': V.eHome, 'e-problem': V.eProblem, 'e-signals': V.eSignals, 'e-talk': V.eTalk, 'e-practice': V.ePractice, 'e-tech': () => V.techList('e'), 'e-trainings': () => V.trList('e', 'employee'), 'e-support': V.eSupport, 'e-materials': V.eMaterials,
      'p-home': V.pHome, 'p-results': V.pResults, 'p-stats': V.pStats, 'p-analytics': V.pAnalytics, 'p-recs': V.pRecs, 'p-trainings': V.pTrainings, 'p-history': V.pHistory, 'p-tech': () => V.techList('p')
    };
    if (!map[name]) return null;
    return { role, active: name === 'p-tech' ? 'p-trainings' : name, title: TITLES[name] || (name === 'p-tech' ? 'Техники самопомощи' : ''), sub: SUBS[name], html: map[name]() };
  }

  function render(keepScroll) {
    stopBreath(); stopTimer();
    const v = view(current) || view('home');
    const y = window.scrollY;
    if (v.pub) {
      root.innerHTML = V.pubHeader(current) + '<main id="main" class="pub">' + v.html + '</main>' + (v.bare ? '' : V.footer());
      document.body.className = 'is-pub';
    } else {
      root.innerHTML = V.cab(v.role, v.active, v.title, v.html, v.sub);
      document.body.className = 'is-cab';
    }
    const t = v.pub ? { home: 'МАЯК', about: 'О платформе — МАЯК', enter: 'Вход в экосистему — МАЯК' }[current] : v.title + ' — МАЯК';
    document.title = t || 'МАЯК';
    if (keepScroll) window.scrollTo(0, y);
    else if (['features', 'audience', 'contacts'].includes(current)) { const el = document.getElementById('sec-' + current); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); }
    else window.scrollTo(0, 0);
    onScroll();
  }

  function go(name) {
    if (name.startsWith('enter-')) name = V.ROLES[name.slice(6)].home;
    document.body.classList.remove('side-open');
    current = name;
    if (location.hash.slice(1) !== name) { try { location.hash = name; } catch (e) { /* хэш недоступен — рендерим без него */ } }
    render();
  }

  window.addEventListener('hashchange', () => { const h = location.hash.slice(1) || 'home'; if (h !== current) { current = h; render(); } });
  window.addEventListener('popstate', () => { const h = location.hash.slice(1) || 'home'; if (h !== current) { current = h; render(); } });

  /* ---------- Уведомления, модальное окно, подсказки ---------- */
  function toast(msg, kind) {
    let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.innerHTML = icon(kind === 'warn' ? 'info' : 'check') + '<span>' + esc(msg) + '</span>';
    box.appendChild(el); setTimeout(() => el.classList.add('out'), 3200); setTimeout(() => el.remove(), 3700);
  }
  function modal(html) {
    closeModal();
    const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal';
    m.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(m); const b = m.querySelector('button'); if (b) b.focus();
  }
  function closeModal() { const m = $('#modal'); if (m) m.remove(); }

  const tip = document.createElement('div'); tip.id = 'tip'; tip.hidden = true; document.body.appendChild(tip);
  function showTip(e) {
    const t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { tip.hidden = true; return; }
    tip.textContent = t.getAttribute('data-tip'); tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = e.clientX + 14, y = e.clientY - h - 12;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - 14;
    if (y < 8) y = e.clientY + 18;
    tip.style.transform = 'translate(' + Math.max(8, x) + 'px,' + y + 'px)';
  }
  document.addEventListener('pointermove', showTip);
  document.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') showTip(e); });
  document.addEventListener('scroll', () => (tip.hidden = true), { passive: true });

  function onScroll() { const h = $('#ph'); if (h) h.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Копирование ---------- */
  function copy(text, el) {
    const fallback = () => { if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } toast('Текст выделен — скопируйте его вручную', 'warn'); };
    try { navigator.clipboard.writeText(text).then(() => toast('Скопировано'), fallback); } catch (e) { fallback(); }
  }

  /* ---------- Дыхание ---------- */
  const BREATH = { '478': [['Вдох носом', 4, 'in'], ['Задержка', 7, 'hold'], ['Выдох ртом', 8, 'out']], box: [['Вдох', 4, 'in'], ['Задержка', 4, 'hold'], ['Выдох', 4, 'out'], ['Задержка', 4, 'hold2']] };
  let breathMode = '478';
  function stopBreath() { if (breathTimer) { clearInterval(breathTimer); breathTimer = null; } }
  function startBreath() {
    const orb = $('#orb'), T = $('#orbT'), Cc = $('#orbC'), btn = $('#breathBtn'); if (!orb) return;
    const ph = BREATH[breathMode]; let pi = 0, left = ph[0][1], cycle = 1; const maxC = breathMode === '478' ? 4 : 15;
    const apply = () => { orb.className = 'breath-orb is-' + ph[pi][2]; orb.style.setProperty('--d', ph[pi][1] + 's'); T.textContent = ph[pi][0]; Cc.textContent = left + ' · цикл ' + cycle + ' из ' + maxC; };
    apply(); btn.textContent = 'Остановить';
    breathTimer = setInterval(() => {
      left--;
      if (left <= 0) { pi++; if (pi >= ph.length) { pi = 0; cycle++; if (cycle > maxC) { stopBreath(); orb.className = 'breath-orb'; T.textContent = 'Готово'; Cc.textContent = 'Отличная работа'; btn.textContent = 'Начать снова'; return; } } left = ph[pi][1]; }
      apply();
    }, 1000);
  }

  /* ---------- Действия ---------- */
  function readWork() {
    return {
      status: ($('#stSeg .is-on') || {}).dataset ? $('#stSeg .is-on').dataset.v : 'new',
      comment: $('#fComment').value.trim(), note: $('#fNote').value.trim(), rec: $('#fRec').value.trim(),
      techs: $$('#togTech .is-on').map((b) => b.dataset.v), trs: $$('#togTr .is-on').map((b) => b.dataset.v)
    };
  }
  function saveRecord(id, forceStatus) {
    const prev = S.record(id), w = readWork();
    let st = forceStatus || w.status;
    if (!forceStatus && st === prev.status && (st === 'new' || st === 'review')) {
      if (w.rec || w.techs.length || w.trs.length) st = 'recs';
      else if (st === 'new' && (w.comment || w.note)) st = 'review';
    }
    const patch = { status: st, comment: w.comment, note: w.note, rec: w.rec, techs: w.techs, trs: w.trs };
    const changed = st !== prev.status || w.comment !== prev.comment || w.note !== prev.note || w.rec !== prev.rec || w.techs.join() !== prev.techs.join() || w.trs.join() !== prev.trs.join();
    if (!changed) { toast('Изменений нет', 'warn'); return; }
    S.edit(id, patch);
    if (st !== prev.status) S.log('status', id, prev.sid + ': статус «' + U.STATUS[prev.status].label + '» → «' + U.STATUS[st].label + '»');
    if (w.comment !== prev.comment) S.log('comment', id, prev.sid + ': комментарий для студента ' + (prev.comment ? 'обновлён' : 'добавлен'));
    if (w.note !== prev.note) S.log('note', id, prev.sid + ': внутренняя заметка ' + (prev.note ? 'обновлена' : 'добавлена'));
    if (w.rec !== prev.rec || w.techs.join() !== prev.techs.join() || w.trs.join() !== prev.trs.join()) S.log('rec', id, prev.sid + ': рекомендации — техник ' + w.techs.length + ', тренингов ' + w.trs.length);
    S.save();
    render(true);
    toast(forceStatus === 'reviewed' ? 'Отмечено как рассмотренное' : 'Изменения сохранены · статус «' + U.STATUS[st].label + '»');
  }
  function genRec(id) {
    const r = S.record(id), low = U.isLow(r.idx), W = M.WHO5;
    const weak = r.a.map((v, i) => [v, i]).filter(([v]) => v <= 2).map(([, i]) => '«' + W.items[i].replace(/\.$/, '') + '»');
    const techs = V.suggestTechs(r.a);
    let txt = low ? 'Индекс ВОЗ-5 — ' + r.idx + ' из 100, это ниже порогового значения 50. ' + M.REC_TEMPLATES[0].text + ' ' : 'Индекс ВОЗ-5 — ' + r.idx + ' из 100, выше порогового значения. ' + M.REC_TEMPLATES[4].text + ' ';
    if (weak.length) txt += 'Стоит обратить внимание на утверждения: ' + weak.slice(0, 3).join(', ') + '. ';
    txt += 'Рекомендуемые техники: ' + techs.map((t) => '«' + M.TECH.find((x) => x.id === t).title + '»').join(', ') + '. ';
    if (low) txt += M.REC_TEMPLATES[1].text;
    $('#fRec').value = txt.trim();
    $$('#togTech .tog').forEach((b) => b.classList.toggle('is-on', techs.includes(b.dataset.v) || b.classList.contains('is-on')));
    if (low) $$('#togTr .tog').forEach((b) => { if (b.dataset.v === 'tr1') b.classList.add('is-on'); });
    toast('Черновик сформирован — проверьте и сохраните');
  }

  function refreshResults() {
    const list = $('#rlist'); if (!list) return;
    const tmp = document.createElement('div'); tmp.innerHTML = V.pResults();
    list.innerHTML = tmp.querySelector('#rlist').innerHTML; $('#rcount').innerHTML = tmp.querySelector('#rcount').innerHTML;
  }

  const ACT = {
    pubmenu: (el) => { const d = $('#phDrawer'); d.hidden = !d.hidden; el.setAttribute('aria-expanded', String(!d.hidden)); },
    side: () => document.body.classList.toggle('side-open'),
    'reset-ask': () => modal('<h3>Сбросить демо-сессию?</h3><p>Ваши прохождения, комментарии психолога, записи и заявки будут удалены. Демонстрационные записи 26 студентов останутся без изменений.</p><div class="modal-btns"><button class="btn btn-soft" data-act="modal-close">Отмена</button><button class="btn btn-primary" data-act="reset-yes">Сбросить</button></div>'),
    'reset-yes': () => { S.reset(); closeModal(); V.test = { step: -1, a: [] }; render(); toast('Демо-сессия сброшена · ' + S.state.session); },
    'modal-close': closeModal,
    'test-start': () => { V.test = { step: 0, a: [] }; render(); },
    'test-again': () => { V.test = { step: 0, a: [] }; go('s-test'); },
    'test-ans': (el) => {
      const T = V.test, step = T.step; T.a[step] = +el.dataset.v; render(true);
      if (step < 4) setTimeout(() => { if (V.test.step === step && current === 's-test') { V.test.step++; render(true); const q = $('#qq'); if (q) q.focus({ preventScroll: true }); } }, 380);
    },
    'test-next': () => { if (V.test.a[V.test.step] != null) { V.test.step++; render(true); } },
    'test-back': () => { V.test.step--; render(true); },
    'test-finish': () => {
      const a = V.test.a; if (a.length !== 5 || a.some((x) => x == null)) return;
      S.addAttempt(a); V.test = { step: -1, a: [] }; go('s-results'); toast('Результат сохранён и передан психологу');
    },
    copy: (el) => { const t = document.getElementById(el.dataset.target); copy(t.textContent.replace(/^«|»$/g, ''), t); },
    'copy-text': (el) => copy(el.dataset.text),
    'breath-mode': (el) => { stopBreath(); breathMode = el.dataset.v; $$('.breath-modes .pill').forEach((b) => b.classList.toggle('is-on', b === el)); const o = $('#orb'); o.className = 'breath-orb'; $('#orbT').textContent = 'Готовы?'; $('#orbC').textContent = breathMode === '478' ? '4 полных цикла' : '4 минуты'; $('#breathBtn').textContent = 'Начать'; },
    'breath-toggle': () => { if (breathTimer) { stopBreath(); $('#orb').className = 'breath-orb'; $('#orbT').textContent = 'Пауза'; $('#breathBtn').textContent = 'Начать'; } else startBreath(); },
    enroll: (el) => { const on = S.enrolled(el.dataset.tr, el.dataset.role); S.toggleEnroll(el.dataset.tr, el.dataset.role); render(true); toast(on ? 'Заявка отозвана' : 'Заявка на тренинг подана'); },
    'bk-day': (el) => { V.booking.day = +el.dataset.v; V.booking.slot = null; render(true); },
    'bk-slot': (el) => { V.booking.slot = +el.dataset.v; render(true); },
    'bk-format': (el) => { V.booking.format = el.dataset.v; render(true); },
    'bk-save': () => { if (!V.booking.slot) return; S.addBooking({ at: new Date(V.booking.slot).toISOString(), format: V.booking.format }); const at = V.booking.slot; V.booking.slot = null; render(true); toast('Вы записаны: ' + U.dateLong(new Date(at).toISOString()) + ', ' + U.time(new Date(at).toISOString())); },
    'bk-cancel': (el) => { S.cancelBooking(el.dataset.v); render(true); toast('Запись отменена'); },
    'pf-reset': () => { V.pf = { q: '', from: '', to: '', band: 'all', status: 'all' }; render(true); },
    'st-pick': (el) => $$('#stSeg .seg-b').forEach((b) => b.classList.toggle('is-on', b === el)),
    tog: (el) => el.classList.toggle('is-on'),
    tpl: (el) => { const t = M.REC_TEMPLATES.find((x) => x.id === el.dataset.v), f = $('#fRec'); f.value = (f.value.trim() ? f.value.trim() + ' ' : '') + t.text; f.focus(); },
    'gen-rec': (el) => genRec(el.dataset.id),
    'save-rec': (el) => saveRecord(el.dataset.id),
    'mark-reviewed': (el) => { $$('#stSeg .seg-b').forEach((b) => b.classList.toggle('is-on', b.dataset.v === 'reviewed')); saveRecord(el.dataset.id, 'reviewed'); },
    'sf-period': (el) => { V.sf.period = el.dataset.v; render(true); },
    hf: (el) => { V.hf = el.dataset.v; render(true); },

    /* --- Аудитории и фильтры психолога / администрации --- */
    paud: (el) => { V.paud = el.dataset.v; render(true); },
    tf: (el) => { V.tf = el.dataset.v; render(true); },
    af: (el) => { V.af[el.dataset.k] = el.dataset.v; render(true); },

    /* --- Прохождение диагностики --- */
    'run-start': () => { V.run.step = 0; render(); },
    'run-resume': () => { V.run.step = V.run.resume || 0; V.run.resume = null; render(); },
    'run-restart': () => { const code = runCode(); S.clearDraft(V.aud(current[0]), code); V.run.ans = []; V.run.resume = null; V.run.step = 0; render(); },
    'run-ans': (el) => { const R = V.run, i = R.step, code = runCode(); R.ans[i] = +el.dataset.v; if (code !== 'screen') S.saveDraft(V.aud(current[0]), code, { ans: R.ans.slice(), step: Math.min(i + 1, V.runItems(current[0], code) - 1) }); render(true); const n = V.runItems(current[0], code);
      if (i < n - 1) setTimeout(() => { if (V.run === R && R.step === i) { R.step++; render(true); const q = $('#qq'); if (q) q.focus({ preventScroll: true }); } }, 360); },
    'run-next': () => { if (V.run.ans[V.run.step] != null) { V.run.step++; render(true); } },
    'run-back': () => { const R = V.run; if (R.step === 'ctx') R.step = V.runItems(current[0], runCode()) - 1; else if (R.step === 0) R.step = -1; else R.step--; render(true); },
    'run-ctx': (el) => { const c = V.run.ctx, v = el.dataset.v; V.run.ctx = c.includes(v) ? c.filter((x) => x !== v) : c.concat([v]); render(true); },
    'run-finish': () => {
      const pre = current[0], code = runCode(), R = V.run, prof = pre === 's' ? 's-results' : 'e-profile';
      if (R.ans.length < V.runItems(pre, code) || R.ans.some((x) => x == null)) { toast('Ответьте, пожалуйста, на все вопросы', 'warn'); return; }
      if (code === 'ab4' && R.step !== 'ctx' && R.ans[0] >= D.CONFIG.signalAt.ab4) { R.step = 'ctx'; render(true); return; }
      const res = V.runSave(pre, code);
      if (res.kind === 'screen') { const ab4 = res.A && res.A.plan.find((p) => p.code === 'ab4'); V.lastDone = 'pss10';
        if (ab4 && ab4.status !== 'done') { V.afterScreen = true; go(pre + '-mod-ab4'); } else go(prof);
        toast('Готово. Первичная оценка сохранена'); return; }
      V.afterScreen = false; V.lastDone = code; go(prof);
      toast(res.A && res.A.safety ? 'Спасибо, что ответили. Пожалуйста, посмотрите контакты поддержки' : res.A && res.A.critical && code === 'ab4' ? 'Спасибо за ответы. Мы предлагаем поговорить со специалистом' : 'Готово. Ответы учтены в рекомендациях', res.A && (res.A.safety || res.A.critical) ? 'warn' : '');
    },
    'consent-toggle': (el) => { const aud = V.aud(el.dataset.pre); S.setConsent(aud, S.user(U.ME[aud]).consent === false); render(true); },

    /* --- Техники: отслеживание выполнения --- */
    't-ev': (el) => { const pre = current[0], uid = U.ME[V.aud(pre)], ev = el.dataset.ev; S.techEvent(uid, el.dataset.t, ev, +el.dataset.v || null); render(true);
      toast({ start: 'Техника начата — отметьте завершение, когда будете готовы', complete: 'Выполнение отмечено', skip: 'Отмечено как пропущенное', rate: 'Спасибо за оценку', fav: 'Избранное обновлено' }[ev]); },
    't-fb': (el) => { const pre = current[0]; S.techEvent(U.ME[V.aud(pre)], el.dataset.t, 'feedback', $('#tfb').value.trim()); toast('Отзыв сохранён'); },

    /* --- Интерактивы лекций и рабочих листов --- */
    'w-pick': (el) => { const k = el.dataset.w, sv = getW(k), i = +el.dataset.i;
      if (el.dataset.mode === 'choice') sv.ch = i; else { const c = sv.c || []; if (c.includes(i)) sv.c = c.filter((x) => x !== i); else { if (el.dataset.max && c.length >= +el.dataset.max) { toast('Можно выбрать не больше ' + el.dataset.max, 'warn'); return; } sv.c = c.concat([i]); } }
      setW(k, sv); render(true); },
    'w-quiz': (el) => { const k = el.dataset.w, sv = getW(k); sv.a = +el.dataset.i; setW(k, sv); render(true); },
    'w-sort': (el) => { const k = el.dataset.w, sv = getW(k); sv.s = Object.assign({}, sv.s || {}, { [el.dataset.i]: +el.dataset.k }); setW(k, sv); render(true); },
    'w-addrow': (el) => { const k = el.dataset.w, sv = getW(k), n = +el.dataset.n; const rows = sv.rows || Array.from($$('[data-w="' + k + '"][data-act="w-cell"]').reduce((m, x) => m.add(x.dataset.r), new Set())).map(() => Array(n).fill('')); $$('[data-w="' + k + '"][data-act="w-cell"]').forEach((x) => { rows[+x.dataset.r][+x.dataset.c] = x.value; }); rows.push(Array(n).fill('')); sv.rows = rows; setW(k, sv); render(true); },
    'w-timer': (el) => { stopTimer(); let s = +el.dataset.min * 60; const t = $('#wt'); timer = setInterval(() => { s--; if (t) t.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); if (s <= 0) { stopTimer(); toast('Время вышло'); } }, 1000); toast('Таймер запущен'); },
    'l-go': (el) => go(current.slice(0, 1) + '-lecture-' + el.dataset.l + '-' + el.dataset.to),
    'l-done': (el) => { const pre = current[0]; S.lectEvent(U.ME[V.aud(pre)], el.dataset.l, 'chapter', +el.dataset.i); render(true); toast('Глава отмечена пройденной'); },
    'l-next': (el) => go(current[0] + '-lecture-' + el.dataset.l + '-' + (+el.dataset.i + 1)),
    'l-finish': (el) => { const pre = current[0], uid = U.ME[V.aud(pre)], L = M.lect(el.dataset.l); S.lectEvent(uid, el.dataset.l, 'chapter', +el.dataset.i); const l = S.user(uid).lect[L.id]; render(true); toast(l.completedAt ? 'Лекция завершена. Прогресс сохранён' : 'Глава отмечена. Отметьте остальные главы, чтобы завершить лекцию', l.completedAt ? '' : 'warn'); },
    'l-rate': (el) => { S.lectEvent(U.ME[V.aud(current[0])], el.dataset.l, 'rate', +el.dataset.v); render(true); toast('Спасибо за оценку'); },

    /* --- Действия психолога в профиле --- */
    'pu-unassign': (el) => { S.psy.unassign(el.dataset.u, el.dataset.t); render(true); toast('Рекомендация снята'); },
    'pu-assign': (el) => { S.psy.assign(el.dataset.u, $('#puTech').value, $('#puReason').value.trim()); render(true); toast('Техника назначена'); },
    'pu-level': (el) => { const v = $('#puLevel').value; S.psy.level(el.dataset.u, v ? +v : null, $('#puLevelWhy').value.trim()); render(true); toast(v ? 'Уровень поддержки установлен' : 'Возвращён расчёт по алгоритму'); },
    'pu-offer': (el) => { S.psy.offer(el.dataset.u, $('#puOffer').value); render(true); toast('Дополнительная оценка предложена пользователю'); },
    'pu-note': (el) => { const t = $('#puNote').value.trim(); if (!t) { toast('Заметка пустая', 'warn'); return; } S.psy.note(el.dataset.u, t); render(true); toast('Заметка сохранена'); },
    'pu-lect': (el) => { S.psy.lecture(el.dataset.u, el.dataset.l); render(true); toast('Лекция рекомендована'); },
    'mc-connect': () => { const code = $('#mcCode').value, I = D.INSTR[code]; const split = (v) => v.split('\n').map((x) => x.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean); const lines = split($('#mcText').value);
      if (!$('#mcLic').checked) { toast('Подтвердите право использования текста', 'warn'); return; }
      if (lines.length !== I.n) { toast('Нужно ровно ' + I.n + ' утверждений, сейчас ' + lines.length, 'warn'); return; }
      const extra = {}; const ol = split($('#mcOpts').value); const base = I.itemOpts ? null : I.opts;
      if (ol.length) { if (!base || ol.length !== base.length) { toast('Вариантов ответа должно быть ' + (base ? base.length : 'столько же, сколько в шкале'), 'warn'); return; } extra.opts = ol; }
      if (I.needsKey) { const key = { reverse: [], scales: {} }; $('#mcKey').value.split('\n').forEach((ln) => { const m2 = ln.match(/^\s*([^:]+):\s*(.+)$/); if (!m2) return; const nums = (m2[2].match(/\d+/g) || []).map(Number); if (/обрат/i.test(m2[1])) key.reverse = nums; else key.scales[m2[1].trim().toUpperCase()] = nums; });
        if (!D.EMIN_SC.every((k) => (key.scales[k] || []).length)) { toast('Укажите пункты для субшкал ' + D.EMIN_SC.join(', '), 'warn'); return; } extra.key = key; }
      S.psy.connect(code, lines, extra); render(true); toast('Текст подключён — модуль доступен пользователям'); },
    'mc-disconnect': () => { const code = $('#mcCode').value; S.psy.disconnect(code); render(true); toast('Текст методики отключён'); },
    'mock-tog': () => { S.psy.mock(!D.mock()); render(true); toast(D.mock() ? 'Демо-макеты включены' : 'Демо-макеты выключены: доступны только подключённые методики'); },
    'case-st': (el) => { S.psy.caseStatus(el.dataset.u, el.dataset.v); render(true); toast('Статус обращения: ' + U.CASE[el.dataset.v][0]); }
  };
  function runCode() { const m = current.match(/^[se]-(screen|mod-(\w+))$/); return m ? (m[2] || 'screen') : 'screen'; }
  window.addEventListener('hashchange', () => { if (!/^[se]-mod-ab4$/.test(current)) V.afterScreen = false; });
  let timer = null; function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function wloc(key) { const base = key.split('~')[0], sub = key.includes('~'); const p = base.split('|'); return { p, sub }; }
  function getW(key) {
    const { p, sub } = wloc(key); let o;
    if (p[0] === 'L') { const l = S.user(p[1]).lect[p[2]]; o = (l && l.ans && l.ans[p[3]]) || {}; }
    else { o = ((S.state.ud[p[1]] || {}).tw || {})[p[2]] || {}; }
    o = JSON.parse(JSON.stringify(o)); return sub ? Object.assign(o.after || {}, { __root: o }) : o;
  }
  function setW(key, val) {
    const { p, sub } = wloc(key); let root = val;
    if (sub) { root = val.__root; delete val.__root; root.after = val; }
    if (p[0] === 'L') S.lectEvent(p[1], p[2], 'ans', { [p[3]]: root }); else S.twSave(p[1], p[2], root);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && a.tagName !== 'SELECT' && a.tagName !== 'INPUT') { if (a.disabled) return; e.preventDefault(); const f = ACT[a.dataset.act]; if (f) f(a, e); return; }
    const g = e.target.closest('[data-go]');
    if (g) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(g.dataset.go); return; }
    const m = $('#modal'); if (m && e.target === m) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); document.body.classList.remove('side-open'); }
    if (e.key === 'Enter' && e.target.matches('tr[data-go]')) go(e.target.dataset.go);
  });
  let qT = null;
  let wT = null, uT = null;
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.act === 'w-in') { const k = el.dataset.w, f = el.dataset.f, v = el.value; clearTimeout(wT); wT = setTimeout(() => { const sv = getW(k); sv.f = Object.assign({}, sv.f || {}, { [f]: v }); setW(k, sv); }, 300); }
    if (el.dataset.act === 'w-cell') { const k = el.dataset.w; clearTimeout(wT); wT = setTimeout(() => { const sv = getW(k); const cells = $$('[data-w="' + k + '"][data-act="w-cell"]'); const rows = []; cells.forEach((x) => { (rows[+x.dataset.r] = rows[+x.dataset.r] || [])[+x.dataset.c] = x.value; }); sv.rows = rows; setW(k, sv); }, 300); }
    if (el.dataset.act === 'uf-q') { V.uf.q = el.value; clearTimeout(uT); uT = setTimeout(() => { render(true); const q = $('#uq'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); }
    if (el.dataset.act === 'pf') { V.pf[el.dataset.k] = el.value; clearTimeout(qT); qT = setTimeout(refreshResults, el.type === 'search' ? 160 : 0); }
    if (el.id === 'rfTask' || el.id === 'rfSkill') { const t = $('#rfTask').value.trim(), s = $('#rfSkill').value.trim(); $('#rfOut').innerHTML = '<span class="muted">Стало: </span><b>' + esc(t || '[Задача]') + ', чтобы ' + esc(s || '[развить навык]') + '</b>'; }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.act === 'pf-sel') { V.pf[el.dataset.k] = el.value; refreshResults(); }
    if (el.dataset.act === 'sf-status') { V.sf.status = el.value; render(true); }
    if (el.dataset.act === 'uf') { V.uf[el.dataset.k] = el.value; render(true); }
    if (el.dataset.act === 'af-sel') { V.af[el.dataset.k] = el.value; render(true); }
    if (el.dataset.act === 'cons') { V.run[el.dataset.k] = el.checked; render(true); }
    if (el.dataset.act === 'w-cell') { const tr = el.closest('tr'); if (tr) { const v = $$('input', tr).map((x) => x.value); tr.classList.toggle('w-leak', +v[2] >= 8 && v[3] !== '' && +v[3] <= 1); } }
  });

  current = location.hash.slice(1) || 'home';
  if (current.startsWith('enter-')) current = V.ROLES[current.slice(6)] ? V.ROLES[current.slice(6)].home : 'enter';
  render();
})();
