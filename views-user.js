/* МАЯК — кабинеты студента и преподавателя: диагностика по этапам, профиль, ресурсы, лекции, отслеживание техник.
   Пользователь видит только нейтральные названия блоков и модулей: без названий методик, баллов, порогов и категорий. */
(function () {
  const V = window.V, S = U.S, { esc, icon } = U;
  const card = (c, i) => V.card(c, i);
  const AUD = { s: 'student', e: 'teacher' };
  const SUP = { s: 's-support', e: 'e-support' };
  V.aud = (pre) => AUD[pre];
  const me = (pre) => S.user(U.ME[AUD[pre]]);
  const lnk = (to, txt, cls) => '<a class="' + (cls || 'link-arrow') + '" href="#' + to + '" data-go="' + to + '">' + txt + ' ' + icon('arrow') + '</a>';
  const dd = (iso) => (iso ? U.date(iso) : '—');

  /* ---------- Виджеты интерактивов (лекции и инструменты техник) ---------- */
  const W = (V.W = {});
  W.render = function (key, w, sv) {
    sv = sv || {}; let h = '<div class="wdg" data-wkey="' + esc(key) + '">';
    if (w.q) h += '<p class="wdg-q">' + esc(w.q) + '</p>';
    if (w.type === 'check' || w.type === 'choice') {
      const items = w.items || w.opts, sel = w.type === 'check' ? sv.c || [] : sv.ch != null ? [sv.ch] : [];
      h += '<div class="togs">' + items.map((t, i) => '<button type="button" class="tog' + (sel.includes(i) ? ' is-on' : '') + '" data-act="w-pick" data-w="' + esc(key) + '" data-i="' + i + '" data-mode="' + w.type + '"' + (w.max ? ' data-max="' + w.max + '"' : '') + '>' + icon('check') + esc(t) + '</button>').join('') + '</div>';
      if (w.max) h += '<p class="small muted">Можно выбрать до ' + w.max + '.</p>';
      if (w.note && sel.length) h += '<div class="notice notice--warm">' + icon('heart') + '<p>' + esc(w.note) + '</p></div>';
      if (w.after) h += W.fields(key, w.after, sv, 'f');
    }
    if (w.type === 'quiz') {
      h += '<div class="opts">' + w.opts.map((o, i) => { const st = sv.a == null ? '' : i === w.a ? ' w-ok' : sv.a === i ? ' w-no' : ''; return '<button type="button" class="opt' + (sv.a === i ? ' is-on' : '') + st + '" data-act="w-quiz" data-w="' + esc(key) + '" data-i="' + i + '"><span class="opt-l">' + esc(o) + '</span>' + (st ? '<span class="opt-v">' + icon(st === ' w-ok' ? 'check' : 'x') + '</span>' : '') + '</button>'; }).join('') + '</div>';
      if (sv.a != null) h += '<div class="notice">' + icon(sv.a === w.a ? 'check' : 'info') + '<p>' + (sv.a === w.a ? '<b>Верно.</b> ' : '<b>Не совсем.</b> ') + esc(w.exp) + '</p></div>';
    }
    if (w.type === 'sort') {
      const items = w.items.map((x) => (Array.isArray(x) ? x : [x, null])); const s = sv.s || {}; const all = items.every((_, i) => s[i] != null);
      h += '<div class="wsort">' + items.map(([t, ok], i) => '<div class="wsort-r' + (all && !w.personal && s[i] !== ok ? ' w-no' : all && !w.personal ? ' w-ok' : '') + '"><span>' + esc(t) + '</span><div class="seg seg--wrap">' + w.cats.map((c, k) => '<button type="button" class="seg-b' + (s[i] === k ? ' is-on' : '') + '" data-act="w-sort" data-w="' + esc(key) + '" data-i="' + i + '" data-k="' + k + '">' + esc(c) + '</button>').join('') + '</div></div>').join('') + '</div>';
      if (all && !w.personal) { const okN = items.filter(([, ok], i) => s[i] === ok).length; h += '<div class="notice">' + icon('info') + '<p>Совпало с разбором: <b>' + okN + ' из ' + items.length + '</b>. Граница проходит там, где человек оставляет другому (или себе) право быть человеком, а не функцией.</p></div>'; }
      if (all && w.personal) h += '<p class="small muted">Это ваш личный список — здесь нет правильных ответов.</p>';
    }
    if (w.type === 'fields') h += W.fields(key, w.fields, sv, 'f') + (w.timer ? W.timer(w.timer) : '');
    if (w.type === 'table') {
      const rows = sv.rows || Array.from({ length: w.rows }, () => w.cols.map(() => ''));
      h += '<div class="tbl-wrap"><table class="tbl wtbl"><thead><tr>' + w.cols.map((c) => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r, ri) => {
        const leak = w.hi === 'leak' && +r[2] >= 8 && r[3] !== '' && +r[3] <= 1;
        return '<tr class="' + (leak ? 'w-leak' : '') + '">' + w.cols.map((c, ci) => '<td><input type="text" value="' + esc(r[ci] || '') + '" data-act="w-cell" data-w="' + esc(key) + '" data-r="' + ri + '" data-c="' + ci + '" aria-label="' + esc(c) + '"></td>').join('') + '</tr>';
      }).join('') + '</tbody></table></div><button type="button" class="btn btn-soft btn-sm" data-act="w-addrow" data-w="' + esc(key) + '" data-n="' + w.cols.length + '">+ Строка</button>';
      if (w.hi === 'leak') { const n = rows.filter((r) => +r[2] >= 8 && r[3] !== '' && +r[3] <= 1).length; h += '<p class="small muted">Строки с усталостью 8–10 и энергией 0–1 подсвечиваются как «утечки»' + (n ? ': найдено ' + n + '.' : '.') + '</p>'; }
    }
    if (w.after && w.after.type) h += W.render(key + '~a', w.after, sv.after);
    return h + '<p class="wdg-save small muted">' + icon('check') + 'Ответы сохраняются автоматически</p></div>';
  };
  W.fields = (key, labels, sv, p) => '<div class="form-grid">' + labels.map((l, i) => '<label>' + esc(l) + '<textarea rows="2" data-act="w-in" data-w="' + esc(key) + '" data-f="' + i + '">' + esc((sv[p] || {})[i] || '') + '</textarea></label>').join('') + '</div>';
  W.timer = (min) => '<div class="wtimer"><span class="wtimer-t" id="wt">' + String(min).padStart(2, '0') + ':00</span><button type="button" class="btn btn-soft btn-sm" data-act="w-timer" data-min="' + min + '">' + icon('clock') + ' Таймер ' + min + ' мин</button></div>';
  const TOOLW = {
    leaks: { type: 'table', cols: ['Время', 'Действие', 'Усталость 1–10', 'Энергия 1–10'], rows: 4, hi: 'leak' },
    antidiary: { type: 'table', cols: ['Задача', 'Почему было сложно', 'Результат', 'Как я обесценил(а)'], rows: 3 },
    decomp: { type: 'fields', fields: ['Большая задача', 'Что я уже умею', 'Ресурсы', 'Первый шаг на 15 минут', 'Где нужна помощь'] },
    translate: { type: 'fields', fields: ['Автоматическая реакция', 'Факт', 'Вывод-действие'] },
    sos: { type: 'fields', fields: ['Мои сигналы', 'Моя фраза перед срывом', 'Что помогает на 5 минут, но вредит завтра', 'Контакт внутри вуза', 'Внешний телефон поддержки'] }
  };

  /* ---------- Отслеживание техники (карточка внутри техники) ---------- */
  V.techTrack = function (pre, tid) {
    const u = me(pre), a = u.assigns[tid], st = U.techStatus(a), S2 = M.TSTATUS[st]; const fav = u.fav.includes(tid);
    const rate = a && a.ratings && a.ratings.length ? a.ratings[a.ratings.length - 1] : 0;
    let btns = '';
    if (st === 'started' || st === 'incomplete') btns = '<button class="btn btn-primary" data-act="t-ev" data-t="' + tid + '" data-ev="complete">' + icon('check') + ' Завершить</button><button class="btn btn-soft" data-act="t-ev" data-t="' + tid + '" data-ev="skip">Отметить как пропущенную</button>';
    else if (st === 'completed' || st === 'repeated') btns = '<button class="btn btn-primary" data-act="t-ev" data-t="' + tid + '" data-ev="start">' + icon('reset') + ' Повторить</button><button class="btn btn-soft" data-act="t-ev" data-t="' + tid + '" data-ev="complete">Отметить ещё одно выполнение</button>';
    else btns = '<button class="btn btn-primary" data-act="t-ev" data-t="' + tid + '" data-ev="start">' + icon('arrow') + ' Начать выполнение</button><button class="btn btn-soft" data-act="t-ev" data-t="' + tid + '" data-ev="complete">' + icon('check') + ' Отметить выполнение</button>';
    const why = a && !a.removed && a.rec ? (a.by === 'psych' ? 'Рекомендовано психологом' : a.need && D.NEEDS[a.need] ? 'Подобрано по вашим ответам: ' + D.NEEDS[a.need].user.toLowerCase() : 'Профилактическая практика') : 'Из библиотеки техник';
    return card('track', '<div class="track-h"><div><span class="eyebrow">Моя практика</span><p class="small muted">' + esc(why) + '</p></div><div class="track-st"><span class="st ' + S2.cls + '"><i></i>' + S2.label + '</span>' + (a && a.count ? '<span class="small muted">Выполнено: ' + a.count + '</span>' : '') +
      '<button class="icon-btn' + (fav ? ' is-fav' : '') + '" data-act="t-ev" data-t="' + tid + '" data-ev="fav" aria-label="' + (fav ? 'Убрать из избранного' : 'В избранное') + '" title="' + (fav ? 'В избранном' : 'В избранное') + '">' + icon('star') + '</button></div></div>' +
      '<div class="row-btns">' + btns + '</div>' +
      ((st === 'completed' || st === 'repeated') ? '<div class="track-fb"><span class="fld-l">Насколько полезно?</span><div class="stars" role="group" aria-label="Оценка полезности">' + [1, 2, 3, 4, 5].map((n) => '<button class="star' + (n <= rate ? ' is-on' : '') + '" data-act="t-ev" data-t="' + tid + '" data-ev="rate" data-v="' + n + '" aria-label="' + n + ' из 5">' + icon('star') + '</button>').join('') + '</div>' +
        '<label class="fld">Комментарий (по желанию)<textarea id="tfb" rows="2">' + esc((a && a.feedback) || '') + '</textarea></label><button class="btn btn-soft btn-sm" data-act="t-fb" data-t="' + tid + '">Сохранить отзыв</button></div>' : '') +
      '<p class="small muted">Отмечать выполнение не обязательно — это помогает вам и специалисту видеть, что действительно помогает.</p>');
  };
  const _techDetail = V.techDetail;
  V.techDetail = function (pre, id) {
    let h = _techDetail(pre, id); if (pre === 'p') return h;
    const t = M.TECH.find((x) => x.id === id); if (!t) return h;
    let extra = V.techTrack(pre, id);
    if (TOOLW[t.tool]) { const tw = ((S.state.ud[U.ME[AUD[pre]]] || {}).tw || {})[id]; extra += card('tool', '<h3 class="card-h">' + icon('edit') + ' Рабочий лист</h3>' + W.render('T|' + U.ME[AUD[pre]] + '|' + id, TOOLW[t.tool], tw)); }
    if (t.src && t.src !== 'program') extra += '';
    return h.replace('<div class="detail-grid">', extra + '<div class="detail-grid">');
  };

  /* ---------- Диагностика: адаптивная воронка ---------- */
  const SELF = ['ab2', 'ab3', 'gses', 'rses', 'brs', 'hall', 'mspss', 'dopo', 'cope30', 'erq', 'isi', 'uwes9', 'gad7'];
  const words = (n) => n + ' ' + U.plural(n, 'вопрос', 'вопроса', 'вопросов');
  const PST = { todo: ['Рекомендуем', 'st-new'], repeat: ['Пора повторить', 'st-review'], done: ['Пройден', 'st-recs'], connect: ['Готовится к подключению', ''] };
  V.modCard = function (pre, code, p, note) {
    const aud = AUD[pre], u = me(pre), I0 = D.INSTR[code], last = u.instr.filter((x) => x.code === code).pop(), av = D.available(code), dr = u.drafts[code];
    const st = p ? PST[p.status] : last ? PST.done : null;
    return '<div class="mod' + (av ? '' : ' mod--off') + '"><div><h3>' + esc(D.userName(code, aud)) + '</h3><p class="small muted">' + words(I0.n) + ' · около ' + I0.min + ' мин' + (note ? ' · ' + esc(note) : '') + '</p>' +
      (p && p.user ? '<p class="small">' + esc(p.user) + '</p>' : '<p class="small muted">Поможет оценить ' + esc(I0.what) + '.</p>') + '</div>' +
      (st ? '<span class="st ' + st[1] + '"><i></i>' + st[0] + (last && (!p || p.status !== 'todo') ? ' · ' + U.dateShort(last.at) : '') + '</span>' : '') +
      (av ? lnk(pre + '-mod-' + code, dr ? 'Продолжить (' + dr.ans.filter((x) => x != null).length + ' из ' + I0.n + ')' : last ? 'Пройти снова' : 'Пройти') : '<span class="small muted">Модуль подключает психологическая служба</span>') + '</div>';
  };
  V.diagHub = function (pre) {
    const aud = AUD[pre], u = me(pre), A = S.analysis(u);
    const w = u.instr.filter((x) => x.code === 'who5').pop(), ps = u.instr.filter((x) => x.code === 'pss10').pop();
    const last = [w, ps].filter(Boolean).map((x) => x.at).sort().pop(); const next = last ? new Date(new Date(last).getTime() + D.CONFIG.repeatDays * 864e5) : null;
    const plan = A ? A.plan : []; const todo = plan.filter((p) => !['who5', 'pss10'].includes(p.code) && (p.status === 'todo' || p.status === 'repeat' || p.status === 'connect'));
    const done = plan.filter((p) => !['who5', 'pss10'].includes(p.code) && p.status === 'done');
    const self = SELF.filter((c) => !plan.some((p) => p.code === c) && (!D.INSTR[c].aud || D.INSTR[c].aud === aud));
    return (A && A.safety ? V.safety(pre) : A && A.critical ? card('support-band', '<div><h3>Приглашаем на консультацию</h3><p>Некоторые ответы показывают, что сейчас может быть непросто. Психолог службы поможет разобраться и подобрать поддержку — это конфиденциально.</p></div><div class="row-btns"><a class="btn btn-primary" href="#' + SUP[pre] + '" data-go="' + SUP[pre] + '">Записаться</a></div>') : '') +
      '<div class="stages">' +
      card('stage', '<span class="stage-n">Этап 1</span><h2>Первичная оценка</h2><p class="muted">15 вопросов о самочувствии и ощущении напряжения за последние недели. Около 4 минут. Дальнейшие модули подбираются только по вашим ответам — не нужно проходить всё подряд.</p>' +
        (last ? '<p class="small">Последнее прохождение: <b>' + U.date(last) + '</b>. ' + (next > new Date() ? 'Повторить рекомендуем с ' + U.dateLong(next.toISOString()) + ', чтобы увидеть динамику.' : 'Самое время пройти повторно и увидеть динамику.') + '</p>' : '') +
        '<div class="row-btns"><a class="btn btn-primary" href="#' + pre + '-screen" data-go="' + pre + '-screen">' + (last ? 'Пройти повторно' : 'Начать') + ' ' + icon('arrow') + '</a>' + (A ? lnk(pre === 's' ? 's-results' : 'e-profile', 'Мой профиль') : '') + '</div>') +
      card('stage', '<span class="stage-n">Этап 2</span><h2>Уточняющие модули</h2>' + (todo.length ? '<p class="muted">Подобраны по вашим ответам. Это добровольно: каждый модуль короткий и помогает точнее подобрать поддержку.</p><div class="mods">' + todo.map((p) => V.modCard(pre, p.code, p)).join('') + '</div>' : '<p class="muted">' + (A ? 'Сейчас дополнительных модулей не требуется.' : 'Модули появятся после первичной оценки, если они будут полезны.') + '</p>') +
        (done.length ? '<details class="more"><summary>Уже пройдено (' + done.length + ')</summary><div class="mods">' + done.map((p) => V.modCard(pre, p.code, p)).join('') + '</div></details>' : '')) +
      card('stage', '<span class="stage-n">Этап 3</span><h2>Библиотека психологических ресурсов</h2><p class="muted">Модули о ваших сильных сторонах: восстановлении, отношении к себе, эмоциях, поддержке близких. Их можно пройти по желанию — результаты помогут подобрать развивающие практики.</p><details class="more"><summary>Открыть библиотеку (' + self.length + ')</summary><div class="mods">' + self.map((c) => V.modCard(pre, c, null, 'по желанию')).join('') + '</div></details>') +
      card('stage', '<span class="stage-n">Этап 4</span><h2>Индивидуальная траектория</h2><p class="muted">Подобранные техники, лекции и материалы собраны в разделе «Мои ресурсы». Вы сами решаете, что и когда выполнять.</p>' + lnk(pre + '-resources', 'Мои ресурсы')) +
      '</div><div class="notice">' + icon('info') + '<p>Результаты не являются диагнозом и не заменяют консультацию психолога. Часть вопросов — авторские вопросы платформы: их результаты предварительные. Подробные сведения о методиках доступны специалисту психологической службы.</p></div>';
  };

  /* ---------- Прохождение: первичная оценка (2 части) и модули ---------- */
  V.run = null;
  const runItems = (code) => {
    if (code === 'screen') return ['who5', 'pss10'].flatMap((c, pi) => (D.instrItems(c) || []).map((t, i) => ({ c, i, t, part: pi })));
    return (D.instrItems(code) || []).map((t, i) => ({ c: code, i, t }));
  };
  V.runItems = (pre, code) => runItems(code).length;
  const PART = [['Часть 1 из 2 · самочувствие', 'who5'], ['Часть 2 из 2 · напряжение', 'pss10']];
  V.runner = function (pre, code) {
    const aud = AUD[pre], u = me(pre), key = pre + ':' + code, isS = code === 'screen';
    if (!isS && !D.available(code)) return card('empty', '<h3>Модуль пока недоступен</h3><p class="muted">Этот модуль подключает психологическая служба.</p>' + lnk(pre + '-diag', 'К диагностике'));
    if (!V.run || V.run.key !== key) { const dr = !isS && u.drafts[code]; V.run = { key, step: -1, ans: dr ? dr.ans.slice() : [], ctx: [], resume: dr ? dr.step : null }; }
    const R = V.run, items = runItems(code), A = S.analysis(u), p = A && A.plan.find((x) => x.code === code), I0 = isS ? null : D.INSTR[code], mock = !isS && D.isMock(code);
    if (R.step === -1) {
      const first = !u.instr.length;
      const intro = isS ? 'Отвечайте так, как есть на самом деле — здесь нет правильных и неправильных ответов. Первая часть относится к последним двум неделям, вторая — к последнему месяцу.' : code === 'who5' ? M.WHO5.instruction : I0.instr || (code === 'crisis' ? 'Эти вопросы помогают понять, нужна ли вам поддержка другого человека прямо сейчас. Вы можете прервать модуль в любой момент.' : 'Выберите вариант, который лучше всего описывает вас (' + I0.period + ').');
      const why = isS ? 'Это первый шаг: по ответам система поймёт, нужны ли дальнейшие короткие модули, и подберёт рекомендации.' : p && p.user ? p.user + '.' : p && p.rules.includes('PSY') ? 'Модуль предложил психолог службы.' : 'Вы выбрали этот модуль сами.';
      return '<div class="quiz">' + '<span class="eyebrow">' + (isS ? 'Первичная оценка' : V.afterScreen && code === 'ab4' ? 'Ещё один короткий блок' : 'Уточняющий модуль') + '</span><h2 class="quiz-q">' + (isS ? 'Как вы себя чувствуете последнее время' : esc(D.userName(code, aud))) + '</h2>' +
        (V.afterScreen && code === 'ab4' ? '<div class="notice notice--warm">' + icon('check') + '<p><b>Первичная оценка сохранена.</b> Этот блок из 6 вопросов проходят все: он помогает вовремя заметить способы справляться с трудностями, которые могут вредить. Его можно пропустить и вернуться позже.</p></div>' : '') +
        '<dl class="trmeta"><div><dt>' + icon('info') + 'Зачем</dt><dd>' + esc(why) + '</dd></div><div><dt>' + icon('target') + 'Что поможет оценить</dt><dd>' + esc(isS ? 'общее самочувствие и ощущение напряжения' : I0.what) + '</dd></div><div><dt>' + icon('clock') + 'Сколько времени</dt><dd>' + words(items.length) + ', около ' + (isS ? 4 : I0.min) + ' мин</dd></div><div><dt>' + icon('leaf') + 'Как используем результат</dt><dd>Для подбора техник, лекций и следующих шагов; подробности видит только психолог службы</dd></div></dl>' +
        '<p class="instr">' + esc(intro) + '</p>' + (mock ? '<div class="notice">' + icon('lock') + '<p><b>Демонстрационный макет.</b> Формулировки утверждений не воспроизводятся до подключения официального текста методики. Шкала ответов, подсчёт, интерпретация и подбор рекомендаций работают.</p></div>' : '') +
        '<p class="muted small">Можно вернуться к предыдущему вопросу' + (isS ? '' : ', прервать и продолжить позже — ответы сохраняются') + '.</p>' +
        (first ? '<div class="consent"><label class="cons"><input type="checkbox" id="cons1"' + (R.c1 ? ' checked' : '') + ' data-act="cons" data-k="c1"> Я понимаю, что мои ответы увидит психолог службы под обезличенным идентификатором ' + esc(u.id) + '.</label><label class="cons"><input type="checkbox" id="cons2"' + (R.c2 !== false ? ' checked' : '') + ' data-act="cons" data-k="c2"> Разрешаю сообщить психологу, если ответы покажут, что мне нужна срочная поддержка.</label></div>' : '') +
        '<div class="quiz-nav"><a class="btn btn-soft" href="#' + (V.afterScreen && code === 'ab4' ? (pre === 's' ? 's-results' : 'e-profile') : pre + '-diag') + '" data-go="' + (V.afterScreen && code === 'ab4' ? (pre === 's' ? 's-results' : 'e-profile') : pre + '-diag') + '">' + icon('back') + (V.afterScreen && code === 'ab4' ? ' Пропустить' : ' К этапам') + '</a>' +
        (R.resume != null ? '<button class="btn btn-soft" data-act="run-restart">Начать заново</button><button class="btn btn-primary" data-act="run-resume">Продолжить с вопроса ' + (R.resume + 1) + ' ' + icon('arrow') + '</button>' : '<button class="btn btn-primary" data-act="run-start"' + (first && !R.c1 ? ' disabled' : '') + '>Начать ' + icon('arrow') + '</button>') + '</div></div>';
    }
    if (R.step === 'ctx') return '<div class="quiz"><span class="eyebrow">Уточнение</span><h2 class="quiz-q">' + esc(D.CONTEXT_Q.text) + '</h2><div class="togs">' + D.CONTEXT_Q.opts.map(([k, l]) => '<button type="button" class="tog' + (R.ctx.includes(k) ? ' is-on' : '') + '" data-act="run-ctx" data-v="' + k + '">' + icon('check') + l + '</button>').join('') + '</div><div class="quiz-nav"><button class="btn btn-soft" data-act="run-back">' + icon('back') + ' Назад</button><button class="btn btn-primary" data-act="run-finish">Завершить ' + icon('check') + '</button></div></div>';
    const i = R.step, it = items[i], cur = R.ans[i], opts = D.optsFor(it.c, it.i), I1 = D.INSTR[it.c];
    const head = isS ? PART[it.part][0] + ' · ' + I1.period : esc(D.userName(code, aud)) + ' · ' + I1.period;
    return '<div class="quiz"><div class="quiz-top"><span class="quiz-c">Вопрос ' + (i + 1) + ' из ' + items.length + '</span><div class="qbar"><i style="width:' + Math.round((R.ans.filter((x) => x != null).length / items.length) * 100) + '%"></i></div></div>' +
      (isS && it.i === 0 ? '<p class="instr small">' + esc(it.c === 'who5' ? M.WHO5.instruction : D.INSTR.pss10.instr) + '</p>' : '') +
      '<p class="quiz-period">' + head + '</p><h2 class="quiz-q" id="qq" tabindex="-1">' + esc(it.t) + '</h2>' +
      '<div class="opts" role="radiogroup" aria-labelledby="qq">' + opts.map(([v, l]) => '<button class="opt' + (cur === v ? ' is-on' : '') + '" role="radio" aria-checked="' + (cur === v) + '" data-act="run-ans" data-v="' + v + '"><span class="opt-l">' + esc(l) + '</span></button>').join('') + '</div>' +
      '<div class="quiz-nav"><button class="btn btn-soft" data-act="run-back">' + icon('back') + ' Назад</button>' + (i === items.length - 1 ? '<button class="btn btn-primary" data-act="run-finish"' + (cur == null ? ' disabled' : '') + '>Завершить ' + icon('check') + '</button>' : '<button class="btn btn-primary" data-act="run-next"' + (cur == null ? ' disabled' : '') + '>Далее ' + icon('arrow') + '</button>') + '</div>' +
      (!isS && I1.n >= 20 ? '<p class="quiz-foot small muted">' + icon('check') + ' Ответы сохраняются — можно закрыть модуль и продолжить позже.</p>' : '') +
      (code === 'crisis' || code === 'phq9' ? '<p class="quiz-foot small muted">Если вам прямо сейчас угрожает опасность — звоните 112.</p>' : '') + '</div>';
  };
  V.runSave = function (pre, code) {
    const aud = AUD[pre], R = V.run, u = me(pre);
    if (code === 'screen') { if (R.c1 && !u.instr.length) S.setConsent(aud, R.c2 !== false); S.addInstr(aud, 'who5', R.ans.slice(0, 5)); const A = S.addInstr(aud, 'pss10', R.ans.slice(5, 15)); V.run = null; return { kind: 'screen', A }; }
    const A = S.addInstr(aud, code, R.ans.slice(), code === 'ab4' ? { ctx: R.ans[0] >= D.CONFIG.signalAt.ab4 ? R.ctx.slice() : [] } : null); V.run = null; return { kind: 'mod', code, A };
  };

  /* ---------- Безопасность: протокол экстренной поддержки ---------- */
  V.safety = function (pre, intro) {
    const u = me(pre);
    return card('urgent big', '<h2 class="card-h">' + icon('heart') + ' Важно поговорить с кем-то прямо сейчас</h2><p>' + esc(intro || 'Некоторые ответы указывают на то, что вам сейчас может быть очень тяжело. Вы не обязаны справляться в одиночку — пожалуйста, не откладывайте обращение за поддержкой.') + '</p>' +
      '<ul class="ticks small"><li>Если есть непосредственная угроза жизни — звоните <b class="sel">112</b>.</li><li>Позвоните или напишите человеку, которому доверяете, и побудьте рядом с кем-то.</li><li>Не принимайте необратимых решений сегодня — правило 24 часов.</li></ul>' +
      '<div class="contacts-l">' + M.CONTACTS.map(([n, d]) => '<div class="ccard"><span class="ccard-ic">' + icon('phone') + '</span><div><span class="ccard-v sel">' + n + '</span><span class="ccard-l">' + esc(d) + '</span></div></div>').join('') + '</div>' +
      '<div class="row-btns"><a class="btn btn-primary" href="#' + SUP[pre] + '" data-go="' + SUP[pre] + '">' + icon('calendar') + ' Записаться к психологу</a>' + lnk(pre + '-tech-l_mask', 'Протокол «Кислородная маска»') + '</div>' +
      '<p class="small">' + (u.consent === false ? 'Вы не разрешили сообщать психологу о срочной поддержке. ' : 'Психолог службы получит сигнал, что вам нужна поддержка, и сможет предложить встречу. ') + '<button class="link-arrow" data-act="consent-toggle" data-pre="' + pre + '">' + (u.consent === false ? 'Разрешить' : 'Отозвать разрешение') + '</button></p>');
  };

  /* ---------- Профиль ---------- */
  const MSG = {
    1: 'Сейчас ваши ответы не указывают на выраженные трудности. Поддерживайте то, что помогает вам восстанавливаться, — ниже несколько ресурсов.',
    2: 'Некоторые ответы показывают, где стоит внимательнее отнестись к себе. Мы подобрали несколько небольших практик и материалов.',
    3: 'Ваши ответы говорят о заметной нагрузке. Рекомендуется уделить внимание восстановлению ресурсов, воспользоваться предложенными материалами и поговорить с психологом — это нормальный и полезный шаг.'
  };
  const meter = (b) => '<div class="meter4" aria-hidden="true">' + [0, 1, 2, 3].map((i) => '<i class="' + (b >= 0 && i <= b ? 'on m' + b : '') + '"></i>').join('') + '</div>';
  const trendP = (A, code) => { const t = A.dyn[code]; return t && t.trend !== 'first' ? '<p class="small pb-trend pb-' + t.trend + '">' + icon(t.trend === 'better' ? 'check' : t.trend === 'worse' ? 'info' : 'wave') + 'По сравнению с прошлым разом ' + D.TREND_TEXT[t.trend] + '.</p>' : ''; };
  const ind = (pre, A, code, title) => { const e = A.latest[code]; if (!e) return ''; const I0 = D.INSTR[code];
    return '<div class="pblock' + (V.lastDone === code ? ' is-new' : '') + '"><div class="pblock-h"><h3>' + esc(title || D.userName(code, AUD[pre])) + '</h3>' + meter(e.res.band) + '</div><p>' + esc(D.userText(code, e.res)) + '</p>' + (I0.kind === 'author' ? '<p class="small muted">Предварительный показатель · ' + U.dateShort(e.at) + '</p>' : '<p class="small muted">' + U.dateShort(e.at) + '</p>') + trendP(A, code) + '</div>'; };
  V.profile = function (pre) {
    const aud = AUD[pre], u = me(pre), A = S.analysis(u);
    if (!A) return card('empty big', '<span class="empty-ic">' + icon('result') + '</span><h3>Профиль появится после первичной оценки</h3><p class="muted">15 вопросов, около 4 минут. Результаты помогут подобрать техники и материалы именно для вас.</p><a class="btn btn-primary" href="#' + pre + '-screen" data-go="' + pre + '-screen">Пройти оценку</a>');
    const lv = A.level.n; const shown = new Set(['who5', 'pss10']);
    const blocks = D.BLOCKS.map((b) => { const code = b.codes.filter((k) => A.latest[k]).sort((x, y) => new Date(A.latest[y].at) - new Date(A.latest[x].at))[0]; const pl = A.plan.find((p) => b.codes.includes(p.code) && p.status !== 'done');
      if (code) { b.codes.forEach((k) => shown.add(k)); return ind(pre, A, code, b.user); }
      return '<div class="pblock"><div class="pblock-h"><h3>' + esc(b.user) + '</h3>' + meter(-1) + '</div><p class="muted small">' + (pl ? 'Рекомендуем пройти короткий модуль.' : 'По вашим ответам этот модуль сейчас не требуется.') + '</p>' + (pl && D.available(pl.code) ? lnk(pre + '-mod-' + pl.code, 'Пройти') : '') + '</div>'; }).join('');
    const rest = D.IND.filter((k) => A.latest[k] && !shown.has(k));
    const strengths = D.IND.filter((k) => A.latest[k] && A.latest[k].res.band === 0 && D.INSTR[k].stage === 'res').map((k) => D.userText(k, A.latest[k].res));
    const hist = u.instr.slice().reverse();
    const dynCodes = Object.keys(A.dyn).filter((k) => A.dyn[k].trend !== 'first');
    const pending = A.next.filter((p) => D.available(p.code));
    return '<div class="res-hero ' + (lv >= 3 ? 'is-low' : 'is-ok') + '"><div class="res-t"><span class="eyebrow">Мой профиль благополучия · ' + U.date(A.at) + '</span><h2>' + (lv === 4 ? 'Сейчас важно получить поддержку' : lv === 3 ? 'Сейчас стоит позаботиться о себе внимательнее' : lv === 2 ? 'Есть на что обратить внимание' : 'Ваше состояние сейчас в целом устойчиво') + '</h2><p>' + esc(lv === 4 ? 'Некоторые ответы указывают на необходимость дополнительной поддержки. Пожалуйста, обратитесь к специалисту — контакты ниже.' : MSG[lv]) + '</p></div></div>' +
      (lv === 4 ? V.safety(pre) : '') +
      (lv === 3 || (A.consult && lv < 4) ? card('support-band', '<div><h3>Приглашение к психологу</h3><p>Встреча со специалистом поможет разобраться, что сейчас даётся тяжелее всего, и подобрать поддержку.</p></div><div class="row-btns"><a class="btn btn-primary" href="#' + SUP[pre] + '" data-go="' + SUP[pre] + '">Записаться</a></div>') : '') +
      (pending.length ? card('', '<h3 class="card-h">' + icon('test') + ' Следующий шаг</h3><p class="muted small">По вашим ответам полезно пройти ещё ' + pending.length + ' ' + U.plural(pending.length, 'короткий модуль', 'коротких модуля', 'коротких модулей') + '.</p><div class="mods">' + pending.slice(0, 3).map((p) => V.modCard(pre, p.code, p)).join('') + '</div>') : '') +
      '<div class="notice">' + icon('info') + '<p><b>Результат не является диагнозом и не заменяет консультацию психолога.</b> Он отражает ваши ответы за последние недели и помогает подобрать ресурсы. Показатели авторских вопросов платформы — предварительные.</p></div>' +
      '<h2 class="sec-t">Самочувствие и напряжение</h2><div class="pblocks">' + ind(pre, A, 'who5') + ind(pre, A, 'pss10') + '</div>' +
      '<h2 class="sec-t">Четыре стороны состояния</h2><div class="pblocks">' + blocks + '</div>' +
      (rest.length ? '<h2 class="sec-t">Уточнения и психологические ресурсы</h2><div class="pblocks">' + rest.map((k) => ind(pre, A, k)).join('') + '</div>' : '') +
      (strengths.length ? card('', '<h3 class="card-h">' + icon('star') + ' Ваши сильные стороны</h3><ul class="ticks">' + strengths.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>') : '') +
      '<h2 class="sec-t">Ваша траектория поддержки</h2>' + (A.trajectories.length ? '<div class="trgrid trgrid--2">' + A.trajectories.map((t) => '<div class="trcard"><span class="tblock-n">Траектория</span><h3>«' + esc(t.title) + '»</h3><ul class="ticks small">' + t.content.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('') + '</div>' : '') + V.trajectory(pre) +
      card('', '<h3 class="card-h">' + icon('history') + ' Моя динамика и история</h3>' + (dynCodes.length ? '<p class="muted small">Изменения показаны только относительно ваших собственных прошлых ответов. Одно измерение — ещё не вывод: состояние естественно меняется.</p><div class="dynl">' + dynCodes.map((k) => '<div class="dyn-r"><span>' + esc(D.userName(k, aud)) + '</span>' + U.C.spark(A.hist[k].map((x) => 100 - x.res.band * 30), 150, 36) + '</div>').join('') + '</div><p class="small muted">Линия выше — легче, ниже — тяжелее.</p>' : '<p class="muted">Динамика появится после повторного прохождения. Рекомендуем пройти первичную оценку снова через месяц.</p>') +
        '<div class="list">' + hist.slice(0, 14).map((x) => '<div class="li"><div class="li-main"><b>' + U.dt(x.at) + '</b><span class="muted small">' + esc(D.userName(x.code, aud)) + '</span></div></div>').join('') + '</div>' +
        '<div class="row-btns">' + lnk(pre + '-diag', 'Пройти повторно или уточнить') + '</div>') +
      (pre === 's' ? V.who5User(pre) : '');
  };
  /* Существующий результат модуля самочувствия (студенческие записи) — без названия методики и порогов */
  V.who5User = function (pre) {
    const mine = S.myRecords(); if (!mine.length) return '';
    const r = mine[0]; const low = U.isLow(r.idx);
    return card('psy-status', '<h3 class="card-h">' + icon('psy') + ' Модуль «' + esc(D.INSTR.who5.neutral) + '» · ' + U.date(r.at) + '</h3><p>' + (low ? 'Ответы показывают, что последние две недели могли быть непростыми. Разговор со специалистом может помочь разобраться, что происходит.' : 'Ответы говорят об удовлетворительном самочувствии за последние две недели.') + '</p>' +
      '<p class="small muted">Результат передан психологу под идентификатором ' + esc(r.sid) + '.</p><div class="ps-st">' + V.statusChip(r.status) + '</div>' +
      (r.comment || r.rec ? '<div class="psy-msg">' + (r.comment ? '<p><b>Комментарий психолога:</b> ' + esc(r.comment) + '</p>' : '') + (r.rec ? '<p><b>Рекомендация:</b> ' + esc(r.rec) + '</p>' : '') + '</div>' : ''));
  };

  /* Траектория: рекомендованные техники (не больше трёх активных) + лекции */
  V.trajectory = function (pre) {
    const u = me(pre); const as = Object.values(u.assigns).filter((a) => !a.removed && a.rec).sort((a, b) => new Date(b.rec) - new Date(a.rec));
    const lec = M.LECT.filter((L) => u.lect[L.id] && u.lect[L.id].rec);
    if (!as.length && !lec.length) return card('empty', '<p class="muted">Рекомендации появятся после первичной оценки.</p>');
    return '<div class="tgrid">' + as.slice(0, 6).map((a) => { const t = M.TECH.find((x) => x.id === a.tid), st = M.TSTATUS[U.techStatus(a)];
      return '<a class="tcard tcard--b' + t.block + '" href="#' + pre + '-tech-' + t.id + '" data-go="' + pre + '-tech-' + t.id + '"><span class="tcard-dur">' + icon('clock') + esc(t.dur) + '</span><h3>' + esc(t.title) + '</h3><p>' + esc(a.by === 'psych' ? 'Рекомендовано психологом' : a.need && D.NEEDS[a.need] ? 'Для чего: ' + D.NEEDS[a.need].user.toLowerCase() : t.lead) + '</p><span class="st ' + st.cls + '"><i></i>' + st.label + '</span></a>'; }).join('') + '</div>' +
      (lec.length ? '<div class="trgrid trgrid--2">' + lec.map((L) => V.lectCard(pre, L)).join('') + '</div>' : '');
  };

  /* ---------- Мои ресурсы ---------- */
  V.resources = function (pre) {
    const u = me(pre), aud = AUD[pre]; const fav = u.fav.map((id) => M.TECH.find((t) => t.id === id)).filter(Boolean);
    const lec = M.LECT.filter((L) => u.lect[L.id] && (u.lect[L.id].openedAt || u.lect[L.id].rec));
    const ex = []; M.LECT.forEach((L) => { const l = u.lect[L.id]; if (l && l.ans) Object.keys(l.ans).forEach((k) => ex.push([L.title, L.ch[k] ? L.ch[k].t : ''])); });
    const tw = (S.state.ud[u.id] || {}).tw || {}; Object.keys(tw).forEach((k) => ex.push(['Техника', M.TECH.find((t) => t.id === k).title]));
    const sos = u.lect.lec4 && u.lect.lec4.ans ? u.lect.lec4.ans[3] && u.lect.lec4.ans[3].f : null;
    return '<h2 class="sec-t sec-t--first">Рекомендованные техники</h2>' + V.trajectory(pre) +
      '<h2 class="sec-t">Избранное</h2>' + (fav.length ? '<div class="tgrid">' + fav.map((t) => V.techCard(pre, t)).join('') + '</div>' : card('empty', '<p class="muted">Отмечайте техники звёздочкой, чтобы быстро к ним возвращаться.</p>' + lnk(pre + '-tech', 'Все техники'))) +
      '<div class="g2">' + card('', '<h3 class="card-h">' + icon('book') + ' Образовательные материалы</h3>' + (lec.length ? '<div class="list">' + lec.map((L) => { const l = u.lect[L.id], s = U.lectStatus(l, L); return '<a class="li li--link" href="#' + pre + '-lecture-' + L.id + '" data-go="' + pre + '-lecture-' + L.id + '"><div class="li-main"><b>«' + esc(L.title) + '»</b><span class="muted small">' + U.LSTATUS[s][0] + ' · ' + U.lectPct(l, L) + '%</span></div></a>'; }).join('') + '</div>' : '<p class="muted">Лекции ещё не начаты.</p>') + lnk(pre + '-lectures', 'Все лекции')) +
        card('', '<h3 class="card-h">' + icon('edit') + ' Пройденные упражнения</h3>' + (ex.length ? '<ul class="ticks small">' + ex.slice(0, 10).map(([a, b]) => '<li>' + esc(a) + (b ? ' — ' + esc(b) : '') + '</li>').join('') + '</ul>' : '<p class="muted">Ответы в упражнениях лекций и рабочих листах техник сохраняются здесь.</p>')) + '</div>' +
      card('call', '<h3 class="card-h">' + icon('heart') + ' Карта поддержки</h3><div class="contacts-l">' + M.CONTACTS.map(([n, d]) => '<div class="ccard"><span class="ccard-ic">' + icon('phone') + '</span><div><span class="ccard-v sel">' + n + '</span><span class="ccard-l">' + esc(d) + '</span></div></div>').join('') + '</div>' +
        (sos ? '<div class="psy-msg">' + Object.keys(sos).map((k) => sos[k] ? '<p>' + esc(sos[k]) + '</p>' : '').join('') + '</div>' : '<p class="small muted">Заполните карту поддержки в лекции «Красная зона», и она появится здесь.</p>') +
        '<div class="row-btns"><a class="btn btn-primary" href="#' + SUP[pre] + '" data-go="' + SUP[pre] + '">' + icon('calendar') + ' Психологическая поддержка</a></div>');
  };

  /* ---------- Лекции ---------- */
  V.lectCard = function (pre, L) {
    const u = me(pre), l = u.lect[L.id], s = U.lectStatus(l, L), pct = U.lectPct(l, L);
    return '<a class="trcard trcard--b' + L.block + '" href="#' + pre + '-lecture-' + L.id + '" data-go="' + pre + '-lecture-' + L.id + '"><div class="trcard-top"><span class="tblock-n">' + esc(L.cat) + '</span><span class="st ' + U.LSTATUS[s][1] + '"><i></i>' + U.LSTATUS[s][0] + '</span></div><h3>«' + esc(L.title) + '»</h3><p>' + esc(L.desc) + '</p>' +
      '<div class="lprog"><div class="lprog-b"><i style="width:' + pct + '%"></i></div><span class="small muted">' + pct + '%</span></div><dl class="trmeta"><div><dt>' + icon('clock') + 'Продолжительность</dt><dd>' + esc(L.dur) + '</dd></div><div><dt>' + icon('layers') + 'Главы</dt><dd>' + L.ch.length + '</dd></div></dl><span class="tcard-go">' + (s === 'available' || s === 'recommended' ? 'Начать' : s === 'completed' ? 'Открыть снова' : 'Продолжить') + ' ' + icon('arrow') + '</span></a>';
  };
  V.lectList = function (pre) {
    return '<p class="cab-sub">Четыре интерактивные лекции: короткие главы, задания, упражнения и практические инструменты. Прогресс сохраняется автоматически — можно проходить в несколько подходов.</p><div class="trgrid">' + M.LECT.map((L) => V.lectCard(pre, L)).join('') + '</div>';
  };
  V.lectDetail = function (pre, lid, chi) {
    const L = M.lect(lid); if (!L) return V.notFound(pre + '-lectures');
    const uid = U.ME[AUD[pre]], u = S.user(uid), l = u.lect[lid] || { done: [], ans: {} };
    const i = chi == null ? (l.last != null ? l.last : 0) : chi; const c = L.ch[i]; const done = l.done || [];
    const ex = c.ex ? c.ex[AUD[pre]] : null;
    return '<a class="back" href="#' + pre + '-lectures" data-go="' + pre + '-lectures">' + icon('back') + ' Все лекции</a>' +
      '<div class="detail-hero dh--b' + L.block + '"><span class="eyebrow">Интерактивная лекция · ' + esc(L.cat) + '</span><h2>«' + esc(L.title) + '»</h2><p>' + esc(L.sub) + '</p><div class="lprog"><div class="lprog-b"><i style="width:' + U.lectPct(l, L) + '%"></i></div><span class="small">' + done.length + ' из ' + L.ch.length + ' глав</span></div></div>' +
      '<div class="lect"><nav class="lect-nav" aria-label="Главы лекции">' + L.ch.map((x, k) => '<a href="#' + pre + '-lecture-' + lid + '-' + k + '" data-go="' + pre + '-lecture-' + lid + '-' + k + '" class="' + (k === i ? 'is-on' : '') + (done.includes(k) ? ' is-done' : '') + '"><span>' + (done.includes(k) ? icon('check') : k + 1) + '</span><em>' + esc(x.k) + '</em>' + esc(x.t) + '</a>').join('') + '</nav>' +
      '<article class="lect-main">' + (i === 0 ? card('', '<h3 class="card-h">' + icon('target') + ' Цели</h3><ul class="ticks small">' + L.goals.map((g) => '<li>' + esc(g) + '</li>').join('') + '</ul><p class="small"><b>Ожидаемый результат:</b> ' + esc(L.outcome) + '</p>') : '') +
      card(c.alert ? 'urgent' : '', '<span class="eyebrow">' + esc(c.k) + ' · глава ' + (i + 1) + ' из ' + L.ch.length + '</span><h2 class="lect-t">' + esc(c.t) + '</h2>' + c.body.map((p) => '<p class="lect-p">' + esc(p) + '</p>').join('') +
        (c.cards ? '<div class="fgrid fgrid--3">' + c.cards.map(([t, d]) => '<div class="fitem"><h3>' + esc(t) + '</h3><p>' + esc(d) + '</p></div>').join('') + '</div>' : '') +
        (ex ? '<div class="lect-ex"><span class="fld-l">' + (AUD[pre] === 'teacher' ? 'Примеры из преподавательской практики' : 'Примеры из студенческой жизни') + '</span><ul class="ticks small">' + ex.map((e) => '<li>' + esc(e) + '</li>').join('') + '</ul></div>' : '') +
        (c.contacts ? '<div class="contacts-l">' + M.CONTACTS.map(([n, d]) => '<div class="ccard"><span class="ccard-ic">' + icon('phone') + '</span><div><span class="ccard-v sel">' + n + '</span><span class="ccard-l">' + esc(d) + '</span></div></div>').join('') + '</div>' : '') +
        (c.tech ? '<p>' + lnk(pre + '-tech-' + c.tech, 'Открыть технику «' + M.TECH.find((t) => t.id === c.tech).title + '»') + '</p>' : '')) +
      (c.w ? card('tool', '<h3 class="card-h">' + icon('edit') + ' ' + (c.w.type === 'quiz' ? 'Проверьте понимание' : 'Задание') + '</h3>' + W.render('L|' + uid + '|' + lid + '|' + i, c.w, (l.ans || {})[i])) : '') +
      '<div class="lect-nav2"><button class="btn btn-soft" data-act="l-go" data-to="' + (i - 1) + '" data-l="' + lid + '"' + (i === 0 ? ' disabled' : '') + '>' + icon('back') + ' Назад</button>' +
      (done.includes(i) ? '<span class="chip chip--ok">' + icon('check') + 'Глава пройдена</span>' : '<button class="btn btn-soft" data-act="l-done" data-l="' + lid + '" data-i="' + i + '">' + icon('check') + ' Отметить главу пройденной</button>') +
      (i < L.ch.length - 1 ? '<button class="btn btn-primary" data-act="l-next" data-l="' + lid + '" data-i="' + i + '">Дальше ' + icon('arrow') + '</button>' : '<button class="btn btn-primary" data-act="l-finish" data-l="' + lid + '" data-i="' + i + '">' + (l.completedAt ? 'Лекция завершена' : 'Завершить лекцию') + ' ' + icon('check') + '</button>') + '</div>' +
      (l.completedAt ? card('', '<h3 class="card-h">' + icon('star') + ' Насколько полезной была лекция?</h3><div class="stars">' + [1, 2, 3, 4, 5].map((n) => '<button class="star' + (n <= (l.rating || 0) ? ' is-on' : '') + '" data-act="l-rate" data-l="' + lid + '" data-v="' + n + '" aria-label="' + n + ' из 5">' + icon('star') + '</button>').join('') + '</div>') : '') +
      '</article></div>';
  };
})();
