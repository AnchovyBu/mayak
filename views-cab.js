/* МАЯК — кабинеты: каркас, студент, сотрудник, общие каталоги */
(function () {
  const V = window.V;
  const { esc, icon } = U;
  const S = U.S;

  V.ROLES = {
    student: { name: 'Студент', ic: 'grad', home: 's-home', id: 'student', nav: [['s-home', 'Главная', 'home'], ['s-test', 'Диагностика', 'test'], ['s-results', 'Мои результаты', 'result'], ['s-resources', 'Мои ресурсы', 'star'], ['s-tech', 'Техники самопомощи', 'leaf'], ['s-lectures', 'Лекции', 'book'], ['s-trainings', 'Тренинги', 'users'], ['s-support', 'Психологическая поддержка', 'heart']] },
    employee: { name: 'Преподаватель / сотрудник', ic: 'users', home: 'e-home', id: 'teacher', nav: [['e-home', 'Главная', 'home'], ['e-diag', 'Диагностика', 'test'], ['e-profile', 'Мой профиль', 'result'], ['e-resources', 'Мои ресурсы', 'star'], ['e-lectures', 'Лекции', 'book'], ['e-problem', 'Понимание проблемы', 'book'], ['e-signals', 'Тревожные сигналы', 'eye'], ['e-talk', 'Как взаимодействовать', 'chat'], ['e-practice', 'Практические рекомендации', 'compass'], ['e-tech', 'Техники самопомощи', 'leaf'], ['e-trainings', 'Тренинги', 'users'], ['e-support', 'Психологическая поддержка', 'heart'], ['e-materials', 'Полезные материалы', 'layers']] },
    psych: { name: 'Психолог', ic: 'psy', home: 'p-home', nav: [['p-home', 'Главная панель', 'home'], ['p-users', 'Пользователи', 'users'], ['p-results', 'Результаты диагностики', 'test'], ['p-stats', 'Статистика диагностики', 'chart'], ['p-analytics', 'Аналитика', 'pie'], ['p-techs', 'Выполнение техник', 'leaf'], ['p-lectures', 'Лекции', 'book'], ['p-recs', 'Рекомендации', 'note'], ['p-methods', 'Методики и правила', 'layers'], ['p-trainings', 'Тренинги и программы', 'users'], ['p-history', 'История работы', 'history']] },
    admin: { name: 'Сотрудник администрации', ic: 'chart', home: 'a-home', nav: [['a-home', 'Общий обзор', 'home'], ['a-students', 'Студенты', 'grad'], ['a-teachers', 'Преподаватели', 'users'], ['a-well', 'Психологическое благополучие', 'heart'], ['a-dyn', 'Динамика показателей', 'result'], ['a-eng', 'Вовлечённость', 'spark'], ['a-lect', 'Лекции', 'book'], ['a-tech', 'Техники самопомощи', 'leaf'], ['a-reports', 'Отчёты', 'note']] }
  };

  V.cab = function (role, active, title, content, sub) {
    const R = V.ROLES[role];
    const badge = role === 'psych' ? S.records().filter((r) => r.status === 'new').length : 0;
    return '<div class="cab cab--' + role + '">' +
      '<aside class="side" id="side"><div class="side-top">' + V.brand(role === 'psych') + '<button class="side-x" data-act="side" aria-label="Закрыть меню">' + icon('x') + '</button></div>' +
      '<div class="side-role"><span class="side-role-ic">' + icon(R.ic) + '</span><div><span class="side-role-l">Демо-роль</span><span class="side-role-n">' + R.name + '</span>' + (R.id ? '<span class="side-role-id">' + esc(U.ME[R.id]) + '</span>' : '') + '</div></div>' +
      '<nav class="side-nav" aria-label="Разделы кабинета">' + R.nav.map(([k, l, ic]) => '<a href="#' + k + '" data-go="' + k + '" class="' + (active === k ? 'is-on' : '') + '">' + icon(ic) + '<span>' + l + '</span>' + (k === 'p-results' && badge ? '<em class="nav-badge">' + badge + '</em>' : '') + '</a>').join('') + '</nav>' +
      '<div class="side-foot"><a href="#enter" data-go="enter" class="side-switch">' + icon('logout') + '<span>Сменить роль</span></a><a href="#home" data-go="home" class="side-switch">' + icon('lighthouse') + '<span>На главную</span></a></div></aside>' +
      '<div class="side-scrim" data-act="side"></div>' +
      '<div class="cab-main"><header class="top"><button class="top-menu" data-act="side" aria-label="Открыть меню">' + icon('menu') + '</button>' +
      '<div class="top-t"><span class="top-role">' + R.name + '</span><h1>' + esc(title) + '</h1></div>' +
      '<span class="chip chip--session" title="Ваши действия сохраняются только в этом браузере">' + icon('lock') + '<span>' + esc(S.state.session) + '</span></span></header>' +
      '<main class="cab-content" id="main">' + (sub ? '<p class="cab-sub">' + sub + '</p>' : '') + content + '</main></div></div>';
  };

  const card = (cls, inner) => '<section class="card ' + (cls || '') + '">' + inner + '</section>';
  V.card = card;
  const statusChip = (s) => '<span class="st ' + U.STATUS[s].cls + '"><i></i>' + U.STATUS[s].label + '</span>';
  V.statusChip = statusChip;
  V.scoreChip = (idx) => '<span class="sc ' + (U.isLow(idx) ? 'sc-low' : 'sc-ok') + '">' + idx + '</span>';

  /* ---------- Каталоги: техники и тренинги (общие) ---------- */
  V.techList = function (pre, note) {
    return (note ? '<p class="cab-sub">' + note + '</p>' : '') + M.BLOCKS.map((b) =>
      '<section class="tblock"><div class="tblock-h"><span class="tblock-n">Блок ' + b.n + '</span><h2>' + esc(b.title) + '</h2><p>' + esc(b.desc) + '</p></div>' +
      '<div class="tgrid">' + M.TECH.filter((t) => t.block === b.n).map((t) => V.techCard(pre, t)).join('') + '</div></section>').join('');
  };
  V.techCard = (pre, t) => '<a class="tcard tcard--b' + t.block + '" href="#' + pre + '-tech-' + t.id + '" data-go="' + pre + '-tech-' + t.id + '"><span class="tcard-dur">' + icon('clock') + esc(t.dur) + '</span><h3>' + esc(t.title) + '</h3><p>' + esc(t.lead) + '</p><span class="tcard-go">Открыть протокол ' + icon('arrow') + '</span></a>';

  V.techDetail = function (pre, id) {
    const t = M.TECH.find((x) => x.id === id); if (!t) return V.notFound(pre + '-tech');
    const b = M.BLOCKS[t.block - 1];
    let tool = '';
    if (t.tool === 'breath') tool = card('tool', '<h3 class="card-h">' + icon('breath') + ' Тренажёр дыхания</h3><p class="muted">Шаг 3 протокола. Следите за кругом и подсказкой.</p><div class="breath"><div class="breath-modes" role="group" aria-label="Протокол дыхания"><button class="pill is-on" data-act="breath-mode" data-v="478">4-7-8</button><button class="pill" data-act="breath-mode" data-v="box">Квадратное</button></div><div class="breath-stage"><div class="breath-orb" id="orb"><span id="orbT">Готовы?</span><small id="orbC"></small></div></div><button class="btn btn-primary" data-act="breath-toggle" id="breathBtn">Начать</button></div>');
    if (t.tool === 'reframe') tool = card('tool', '<h3 class="card-h">' + icon('edit') + ' Конструктор формулировки</h3><p class="muted">Шаг 3: «[Задача], чтобы [развить навык/получить выгоду]».</p><div class="form-grid"><label>Задача<input id="rfTask" type="text" placeholder="Собрать и структурировать 30 источников"></label><label>Навык или выгода<input id="rfSkill" type="text" placeholder="прокачать навык академического анализа"></label></div><div class="rf-out" id="rfOut"><span class="muted">Стало: </span><b>…</b></div>');
    if (t.tool === 'copy') tool = card('tool', '<h3 class="card-h">' + icon('copy') + ' Шаблон сообщения</h3><blockquote class="tpl sel" id="tpl-' + t.id + '">' + esc(t.copyText) + '</blockquote><button class="btn btn-soft" data-act="copy" data-target="tpl-' + t.id + '">' + icon('copy') + ' Скопировать</button>');
    if (t.tool === 'booking') tool = card('tool', '<h3 class="card-h">' + icon('phone') + ' Быстрый доступ</h3><div class="phone-big sel">' + M.SUPPORT_PHONE + '</div><p class="muted">Телефон психологической службы из программы. При непосредственной угрозе жизни — 112.</p>' + (pre === 's' ? '<a class="btn btn-primary" href="#s-support" data-go="s-support">' + icon('calendar') + ' Записаться к психологу</a>' : '<a class="btn btn-primary" href="#e-support" data-go="e-support">' + icon('heart') + ' Психологическая поддержка</a>'));
    return '<a class="back" href="#' + pre + '-tech" data-go="' + pre + '-tech">' + icon('back') + ' Все техники</a>' +
      '<div class="detail-hero dh--b' + t.block + '"><span class="eyebrow">Блок ' + b.n + ' · ' + esc(b.title) + '</span><h2>' + esc(t.title) + '</h2><p>' + esc(t.lead) + '</p>' +
      '<div class="dh-meta"><span>' + icon('target') + '<b>Цель:</b> ' + esc(t.goal) + '</span><span>' + icon('clock') + '<b>Время:</b> ' + esc(t.time) + '</span></div></div>' +
      '<div class="detail-grid"><div class="steps">' + t.steps.map((s) => '<div class="step"><span class="step-t">' + esc(s[0]) + '</span><div><h3>' + esc(s[1]) + '</h3><p>' + esc(s[2]) + '</p>' + (s[3] ? '<p class="step-goal">' + icon('spark') + 'Чего добиться: ' + esc(s[3]) + '</p>' : '') + '</div></div>').join('') + '</div>' +
      '<div class="detail-side">' + tool + (t.extra ? card('', '<h3 class="card-h">' + icon('bulb') + ' Полезно знать</h3><ul class="ticks small">' + t.extra.map((e) => '<li>' + esc(e) + '</li>').join('') + '</ul>') : '') +
      card('src', '<p class="small muted">Источник: «Методические рекомендации по профилактике деструктивного поведения и развитию жизнестойкости личности студентов», приложение «Регламент применения техник самопомощи».</p>') + '</div></div>';
  };

  V.trList = function (pre, role) {
    return '<div class="trgrid">' + M.TRAININGS.map((t) => V.trCard(pre, t, role)).join('') + '</div>';
  };
  V.trCard = (pre, t, role) => '<a class="trcard trcard--b' + t.block + '" href="#' + pre + '-training-' + t.id + '" data-go="' + pre + '-training-' + t.id + '"><div class="trcard-top"><span class="tblock-n">Блок ' + t.block + '</span>' + (role && S.enrolled(t.id, role) ? '<span class="chip chip--ok">' + icon('check') + ' Заявка подана</span>' : '') + '</div><h3>«' + esc(t.title) + '»</h3><p>' + esc(t.goal) + '</p><dl class="trmeta"><div><dt>' + icon('clock') + 'Длительность</dt><dd>' + esc(t.duration) + '</dd></div><div><dt>' + icon('users') + 'Участники</dt><dd>' + esc(t.people) + '</dd></div></dl><span class="tcard-go">Подробнее о программе ' + icon('arrow') + '</span></a>';

  V.trDetail = function (pre, id, role) {
    const t = M.TRAININGS.find((x) => x.id === id); if (!t) return V.notFound(pre + '-trainings');
    const total = t.parts.reduce((s, p) => s + p.min, 0);
    const enrolled = role && S.enrolled(t.id, role);
    return '<a class="back" href="#' + pre + '-trainings" data-go="' + pre + '-trainings">' + icon('back') + ' Все тренинги</a>' +
      '<div class="detail-hero dh--b' + t.block + '"><span class="eyebrow">Психологический тренинг · Блок ' + t.block + '</span><h2>«' + esc(t.title) + '»</h2>' + (t.intro ? '<p>' + esc(t.intro) + '</p>' : '') +
      '<div class="dh-meta"><span>' + icon('clock') + '<b>Продолжительность:</b> ' + esc(t.duration) + '</span><span>' + icon('users') + '<b>Количество участников:</b> ' + esc(t.people) + '</span></div>' +
      (role ? '<button class="btn ' + (enrolled ? 'btn-soft' : 'btn-primary') + '" data-act="enroll" data-tr="' + t.id + '" data-role="' + role + '">' + (enrolled ? icon('check') + ' Заявка подана — отозвать' : icon('calendar') + ' Подать заявку на участие') + '</button>' : '') + '</div>' +
      '<div class="detail-grid"><div>' +
      card('', '<h3 class="card-h">' + icon('target') + ' Цель тренинга</h3><p>' + esc(t.goal) + '</p><h3 class="card-h">' + icon('check') + ' Задачи</h3><ol class="olist">' + t.tasks.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol>') +
      '<h3 class="sec-t">Структура программы</h3><div class="timeline-bar" aria-hidden="true">' + t.parts.map((p, i) => '<span class="tl-seg tl-' + i + '" style="flex:' + p.min + '"><b>' + esc(p.name) + '</b><em>' + p.min + ' мин</em></span>').join('') + '</div>' +
      t.parts.map((p) => '<div class="prog"><div class="prog-h"><h4>' + esc(p.name) + '</h4><span>' + p.min + ' минут</span></div>' + p.items.map((it) => '<div class="prog-i' + (it[0] === 'Перерыв' ? ' is-break' : '') + '"><span class="prog-m">' + it[1] + ' мин</span><div><b>' + esc(it[0]) + '</b>' + (it[2] ? '<p>' + esc(it[2]) + '</p>' : '') + '</div></div>').join('') + '</div>').join('') +
      (t.after ? '<p class="muted small">' + esc(t.after) + '</p>' : '') +
      '</div><div class="detail-side">' +
      card('', '<h3 class="card-h">' + icon('users') + ' Целевая аудитория</h3><p>' + esc(t.audience) + '</p>') +
      card('', '<h3 class="card-h">' + icon('layers') + ' Оборудование</h3><p class="small">' + esc(t.equipment) + '</p><h3 class="card-h">' + icon('home') + ' Помещение</h3><p class="small">' + esc(t.room) + '</p>') +
      card('src', '<p class="small muted">Суммарная длительность частей: ' + total + ' минут. Источник: «Программа психологических тренингов» в составе методических рекомендаций.</p>') +
      '</div></div>';
  };

  V.notFound = (to) => card('empty', '<h3>Раздел не найден</h3><a class="btn btn-soft" href="#' + to + '" data-go="' + to + '">Вернуться</a>');

  /* ---------- Студент ---------- */
  V.test = { step: -1, a: [] };

  function suggestTechs(a) {
    const ids = [];
    if (a[3] <= 2 || a[1] <= 2) ids.push('t1');
    if (a[0] <= 2) ids.push('t6');
    if (a[4] <= 2) ids.push('t8');
    if (a[2] <= 2) ids.push('t3');
    ['t1', 't7', 't5'].forEach((x) => { if (ids.length < 3 && !ids.includes(x)) ids.push(x); });
    return ids.slice(0, 3);
  }
  V.suggestTechs = suggestTechs;

  V.sHome = function () {
    const mine = S.myRecords(), last = mine[0];
    const hello = '<section class="welcome"><div class="welcome-beam" aria-hidden="true"></div><div><p class="eyebrow eyebrow--light">Кабинет студента</p><h2>Здравствуйте!</h2><p>Здесь можно проверить своё самочувствие, найти техники самопомощи и записаться к психологу. Вы вошли в демо-режиме как <b>' + esc(S.state.me) + '</b>.</p></div></section>';
    const su = S.user(S.state.me), SA = S.analysis(su), sl = SA;
    const well = sl ?
      card('well', '<div class="well-empty"><span class="well-ic">' + icon(sl.level.n >= 3 ? 'heart' : 'spark') + '</span></div><div><span class="eyebrow">Мой профиль · ' + U.dateShort(SA.at) + '</span><h3>' + (sl.level.n >= 4 ? 'Сейчас важно получить поддержку' : sl.level.n === 3 ? 'Сейчас стоит позаботиться о себе внимательнее' : sl.level.n === 2 ? 'Есть на что обратить внимание' : 'Состояние в целом устойчиво') + '</h3><p class="muted">Рекомендации, техники и материалы подобраны по вашим ответам.' + (sl.next.length ? ' Ждут прохождения: ' + sl.next.length + ' ' + U.plural(sl.next.length, 'короткий модуль', 'коротких модуля', 'коротких модулей') + '.' : '') + '</p><div class="row-btns"><a class="btn btn-primary" href="#s-results" data-go="s-results">Мои результаты ' + icon('arrow') + '</a></div></div>') :
      card('well', '<div class="well-empty"><span class="well-ic">' + icon('spark') + '</span></div><div><span class="eyebrow">Психологическое благополучие</span><h3>Вы ещё не проходили диагностику</h3><p class="muted">Первичная оценка занимает около 4 минут и помогает понять, как вы себя чувствовали последние недели.</p></div>');
    const diag = card('diag', '<span class="diag-ic">' + icon('test') + '</span><h3>Диагностика состояния</h3><p>15 вопросов · около 4 минут · дальнейшие модули — только по вашим ответам</p><a class="btn btn-light" href="#s-test" data-go="s-test">' + (sl ? 'Пройти ещё раз' : 'Пройти диагностику') + ' ' + icon('arrow') + '</a>');
    const techs = (sl ? D.route(sl, []).techs.map((t) => t.tid).concat(['t1', 't7', 't6']).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3) : last ? suggestTechs(last.a) : ['t1', 't7', 't6']).map((id) => M.TECH.find((t) => t.id === id));
    return hello + '<div class="g2">' + well + diag + '</div>' +
      '<div class="sec-row"><h2 class="sec-t">Рекомендованные техники</h2><a class="link-arrow" href="#s-tech" data-go="s-tech">Все техники ' + icon('arrow') + '</a></div><div class="tgrid">' + techs.map((t) => V.techCard('s', t)).join('') + '</div>' +
      '<div class="sec-row"><h2 class="sec-t">Актуальные тренинги</h2><a class="link-arrow" href="#s-trainings" data-go="s-trainings">Все тренинги ' + icon('arrow') + '</a></div><div class="trgrid trgrid--2">' + [M.TRAININGS[0], M.TRAININGS[2]].map((t) => V.trCard('s', t, 'student')).join('') + '</div>' +
      card('support-band', '<div><h3>Психологическая поддержка рядом</h3><p>Если сейчас трудно, можно записаться на консультацию или позвонить в психологическую службу.</p></div><div class="row-btns"><span class="phone-chip sel">' + icon('phone') + M.SUPPORT_PHONE + '</span><a class="btn btn-primary" href="#s-support" data-go="s-support">Записаться</a></div>');
  };

  V.sTest = function () {
    const W = M.WHO5, T = V.test;
    if (T.step < 0) {
      return '<div class="test-intro"><div class="ti-main">' + card('ti', '<span class="eyebrow">Стандартизированная методика</span><h2>' + esc(W.title) + '</h2><p class="muted">' + esc(W.version) + '. Всемирная организация здравоохранения.</p>' +
        '<div class="ti-facts"><span>' + icon('test') + '5 утверждений</span><span>' + icon('clock') + 'около 1 минуты</span><span>' + icon('calendar') + 'последние две недели</span></div>' +
        '<h3 class="card-h">Инструкция</h3><p class="instr">' + esc(W.instruction) + '</p><p class="instr instr--ex">' + esc(W.example) + '</p><p class="muted small">' + esc(W.digital) + '</p>' +
        '<button class="btn btn-primary btn-lg" data-act="test-start">Начать опросник ' + icon('arrow') + '</button>') + '</div>' +
        '<div class="ti-side">' + card('', '<h3 class="card-h">' + icon('info') + ' Важно знать</h3><ul class="ticks small"><li>Результат не является диагнозом и не заменяет консультацию психолога.</li><li>Результат увидит психолог под обезличенным идентификатором ' + esc(S.state.me) + '.</li><li>Можно вернуться к предыдущему утверждению и изменить ответ.</li></ul>') +
        card('src', '<p class="small muted">' + esc(W.citation) + '</p><p class="small muted">' + esc(W.copyright) + '</p><a class="link-arrow small" href="' + W.url + '" target="_blank" rel="noopener">Источник ' + icon('arrow') + '</a>') + '</div></div>';
    }
    const i = T.step, cur = T.a[i];
    return '<div class="quiz"><div class="quiz-top"><span class="quiz-c">Утверждение ' + (i + 1) + ' из 5</span><div class="quiz-prog" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="' + T.a.filter((x) => x != null).length + '">' + [0, 1, 2, 3, 4].map((k) => '<span class="' + (k < i || T.a[k] != null ? 'done' : '') + (k === i ? ' cur' : '') + '"></span>').join('') + '</div></div>' +
      '<p class="quiz-period">' + esc(W.period) + '</p><h2 class="quiz-q" id="qq">' + esc(W.items[i]) + '</h2>' +
      '<div class="opts" role="radiogroup" aria-labelledby="qq">' + W.scale.map((s) => '<button class="opt' + (cur === s.v ? ' is-on' : '') + '" role="radio" aria-checked="' + (cur === s.v) + '" data-act="test-ans" data-v="' + s.v + '"><span class="opt-l">' + s.l + '</span><span class="opt-v">' + s.v + '</span></button>').join('') + '</div>' +
      '<div class="quiz-nav"><button class="btn btn-soft" data-act="test-back">' + icon('back') + (i === 0 ? ' К инструкции' : ' Назад') + '</button>' +
      (i === 4 ? '<button class="btn btn-primary" data-act="test-finish"' + (cur == null ? ' disabled' : '') + '>Завершить и рассчитать ' + icon('check') + '</button>' : '<button class="btn btn-primary" data-act="test-next"' + (cur == null ? ' disabled' : '') + '>Далее ' + icon('arrow') + '</button>') + '</div>' +
      '<p class="quiz-foot small muted">Чем больше цифра, тем лучше самочувствие. Результат будет показан после ответа на все пять утверждений.</p></div>';
  };

  V.sResults = function () {
    const mine = S.myRecords();
    if (!mine.length) return card('empty big', '<span class="empty-ic">' + icon('result') + '</span><h3>Пока нет результатов</h3><p class="muted">Пройдите опросник ВОЗ-5 — результат появится здесь и будет передан психологу.</p><a class="btn btn-primary" href="#s-test" data-go="s-test">Пройти опросник</a>');
    const r = mine[0], low = U.isLow(r.idx), W = M.WHO5;
    const techs = (r.techs && r.techs.length ? r.techs : suggestTechs(r.a)).map((id) => M.TECH.find((t) => t.id === id));
    const trs = (r.trs && r.trs.length ? r.trs : [low ? 'tr1' : 'tr3']).map((id) => M.TRAININGS.find((t) => t.id === id));
    const fromPsy = r.comment || r.rec;
    const hist = mine.slice().reverse();
    return '<div class="res-hero ' + (low ? 'is-low' : 'is-ok') + '"><div class="res-g">' + U.C.gauge(r.idx, 210) + '</div><div class="res-t">' +
      '<span class="eyebrow">Результат от ' + U.dt(r.at) + '</span><h2>' + (low ? 'Сейчас стоит позаботиться о себе внимательнее' : 'Ваше самочувствие в пределах нормы') + '</h2>' +
      '<div class="res-nums"><div><b>' + r.raw + '</b><span>сумма баллов из 25</span></div><div><b>' + r.idx + '</b><span>индекс благополучия из 100</span></div><div><b>' + (low ? '≤ 50' : '> 50') + '</b><span>относительно порога 50</span></div></div>' +
      '<p>' + (low ? 'Показатель 50 и ниже в методике ВОЗ-5 рассматривается как сигнал сниженного психологического благополучия. Это не диагноз: результат говорит о том, что последние две недели могли быть непростыми, и разговор со специалистом может помочь разобраться, что происходит.' : 'Показатель выше порогового значения 50. По правилам методики это соответствует удовлетворительному уровню психологического благополучия за последние две недели. Чем выше показатель, тем лучше самочувствие.') + '</p></div></div>' +
      '<div class="notice">' + icon('info') + '<p><b>Результат опросника не является диагнозом и не заменяет консультацию психолога.</b> Индекс ВОЗ-5 — скрининговый показатель самочувствия за последние две недели.</p></div>' +
      '<div class="g2">' + card('', '<h3 class="card-h">' + icon('result') + ' Ваши ответы</h3>' + U.C.hbars(r.a.map((v, i) => ({ label: W.short[i], value: v, cls: v <= 1 ? 'f-low' : '', tip: W.items[i] + ' — ' + W.scale[5 - v].l + ' (' + v + ')' })), 5, (v) => v + ' · ' + W.scale[5 - v].l.toLowerCase())) +
      card('psy-status', '<h3 class="card-h">' + icon('psy') + ' Передача результата психологу</h3><p>Результат передан психологу под идентификатором <b>' + esc(r.sid) + '</b>. Ваше имя не отображается.</p><div class="ps-st">' + statusChip(r.status) + '</div>' +
        (fromPsy ? '<div class="psy-msg">' + (r.comment ? '<p><b>Комментарий психолога:</b> ' + esc(r.comment) + '</p>' : '') + (r.rec ? '<p><b>Рекомендация:</b> ' + esc(r.rec) + '</p>' : '') + '</div>' : '<p class="muted small">Когда психолог рассмотрит результат, здесь появится его комментарий и рекомендации.</p>')) + '</div>' +
      '<h2 class="sec-t">Что можно сделать дальше</h2><div class="next">' +
      (low ? '<div class="next-i"><span>' + icon('calendar') + '</span><div><h3>Поговорить со специалистом</h3><p>Запишитесь на консультацию — это нормальный и полезный шаг.</p><a class="link-arrow" href="#s-support" data-go="s-support">Записаться ' + icon('arrow') + '</a></div></div>' : '') +
      '<div class="next-i"><span>' + icon('leaf') + '</span><div><h3>Попробовать технику самопомощи</h3><p>Короткие протоколы на 1–10 минут, подобранные по вашим ответам.</p></div></div>' +
      '<div class="next-i"><span>' + icon('history') + '</span><div><h3>Повторить через две недели</h3><p>Повторное прохождение покажет динамику самочувствия.</p><button class="link-arrow" data-act="test-again">Пройти ещё раз ' + icon('arrow') + '</button></div></div></div>' +
      '<div class="tgrid">' + techs.map((t) => V.techCard('s', t)).join('') + '</div>' +
      '<div class="sec-row"><h2 class="sec-t">Тренинги</h2></div><div class="trgrid trgrid--2">' + trs.map((t) => V.trCard('s', t, 'student')).join('') + '</div>' +
      card('', '<div class="hist-h"><h3 class="card-h">' + icon('history') + ' История прохождений</h3>' + U.C.spark(hist.map((x) => x.idx), 180, 48) + '</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Дата</th><th>Сумма</th><th>Индекс</th><th>Статус</th></tr></thead><tbody>' + mine.map((x) => '<tr><td>' + U.dt(x.at) + '</td><td class="num">' + x.raw + ' / 25</td><td>' + V.scoreChip(x.idx) + '</td><td>' + statusChip(x.status) + '</td></tr>').join('') + '</tbody></table></div>');
  };

  V.slots = function () {
    const days = []; const d = new Date(Math.max(Date.now(), U.TODAY.getTime())); d.setHours(0, 0, 0, 0);
    while (days.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d)); }
    return days;
  };
  V.booking = { day: 0, slot: null, format: 'Очно' };
  const SLOT_T = [[10, 0], [11, 30], [13, 0], [14, 30], [16, 0]];
  const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

  V.bookingWidget = function () {
    const days = V.slots(), B = V.booking, day = days[B.day] || days[0];
    const taken = new Set(S.bookings().map((b) => new Date(b.at).getTime()));
    return '<div class="bk"><div class="bk-days" role="group" aria-label="Дата">' + days.map((x, i) => '<button class="bk-day' + (i === B.day ? ' is-on' : '') + '" data-act="bk-day" data-v="' + i + '"><span>' + WD[x.getDay()] + '</span><b>' + x.getDate() + '</b><em>' + U.dateShort(x.toISOString()).split(' ')[1] + '</em></button>').join('') + '</div>' +
      '<div class="bk-slots" role="group" aria-label="Время">' + SLOT_T.map(([h, m]) => { const t = new Date(day); t.setHours(h, m, 0, 0); const busy = taken.has(t.getTime()); const on = B.slot === t.getTime(); return '<button class="bk-slot' + (on ? ' is-on' : '') + '" data-act="bk-slot" data-v="' + t.getTime() + '"' + (busy ? ' disabled' : '') + '>' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + (busy ? '<small>занято</small>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="bk-f"><div class="seg" role="group" aria-label="Формат">' + ['Очно', 'Онлайн'].map((f) => '<button class="seg-b' + (B.format === f ? ' is-on' : '') + '" data-act="bk-format" data-v="' + f + '">' + f + '</button>').join('') + '</div>' +
      '<button class="btn btn-primary" data-act="bk-save"' + (B.slot ? '' : ' disabled') + '>' + icon('calendar') + ' Записаться</button></div></div>';
  };

  V.sSupport = function () {
    const my = S.bookings().filter((b) => b.who === S.state.me && !b.seed);
    return '<div class="g2 g2--support">' + card('call', '<span class="eyebrow">Психологическая служба</span><div class="phone-big sel">' + M.SUPPORT_PHONE + '</div><p class="muted">Сохраните номер на главный экран телефона — так рекомендует техника «Экстренная маршрутизация».</p><button class="btn btn-soft" data-act="copy-text" data-text="' + M.SUPPORT_PHONE + '">' + icon('copy') + ' Скопировать номер</button>') +
      card('urgent', '<h3 class="card-h">' + icon('alert') + ' Если ситуация острая</h3><ul class="ticks small"><li>При непосредственной угрозе жизни и здоровью — звоните <b class="sel">112</b>.</li><li>Протокол «Стоп-сигнал»: остановитесь, смените место, напишите доверенному человеку «Нужен звонок 15 мин. Срочно».</li><li>Правило 24 часов: не принимайте необратимых решений сегодня.</li></ul><a class="link-arrow" href="#s-tech-t10" data-go="s-tech-t10">Протокол «Стоп-сигнал» ' + icon('arrow') + '</a>') + '</div>' +
      card('', '<h3 class="card-h">' + icon('calendar') + ' Запись на консультацию к психологу</h3><p class="muted">Выберите удобную дату, время и формат. Запись появится у психолога в разделе «История работы».</p>' + V.bookingWidget()) +
      (my.length ? card('', '<h3 class="card-h">' + icon('check') + ' Мои записи</h3><div class="list">' + my.map((b) => '<div class="li"><div><b>' + U.dateLong(b.at) + ', ' + U.time(b.at) + '</b><span class="muted small"> · ' + b.format + '</span></div><button class="btn btn-soft btn-sm" data-act="bk-cancel" data-v="' + b.id + '">Отменить</button></div>').join('') + '</div>') : '');
  };

  /* ---------- Сотрудник ---------- */
  const E = M.EMP;
  V.eHome = function () {
    const tu = S.user(U.ME.teacher), TA = S.analysis(tu);
    const diagBand = V.card('support-band', '<div><h3>' + (TA ? 'Ваш профиль благополучия обновлён ' + U.dateShort(TA.at) : 'Как вы себя чувствуете?') + '</h3><p>' + (TA ? 'Рекомендации по восстановлению, управлению стрессом и профессиональной устойчивости — в вашем профиле.' : 'Пройдите конфиденциальную оценку состояния: 15 вопросов, около 4 минут. Дальнейшие короткие модули подбираются только по вашим ответам. Результаты видите вы и психолог службы.') + '</p></div><div class="row-btns"><a class="btn btn-primary" href="#' + (TA ? 'e-profile' : 'e-diag') + '" data-go="' + (TA ? 'e-profile' : 'e-diag') + '">' + (TA ? 'Мой профиль' : 'Пройти диагностику') + '</a></div>');
    return V.eHomeBase().replace('<div class="tiles">', diagBand + '<div class="tiles">');
  };
  V.eHomeBase = function () {
    const tiles = [['e-problem', 'book', 'Понимание проблемы', 'Жизнестойкость, факторы риска и формы деструктивного поведения.'], ['e-signals', 'eye', 'Тревожные сигналы', 'Восемь групп изменений и правило «один признак — не вывод».'], ['e-talk', 'chat', 'Как взаимодействовать', 'Разговор в 9 шагов, готовые фразы и чего не следует делать.'], ['e-practice', 'compass', 'Практические рекомендации', 'Семь практик поддерживающей образовательной среды.']];
    return '<section class="welcome welcome--em"><div class="welcome-beam" aria-hidden="true"></div><div><p class="eyebrow eyebrow--light">Для преподавателей и сотрудников</p><h2>Не обязательно знать все ответы. Важно знать, куда направить.</h2><p>Кабинет помогает понять, что происходит со студентом, заметить возможные признаки неблагополучия и поддержать, не подменяя работу психолога.</p></div></section>' +
      '<div class="tiles">' + tiles.map(([k, ic, t, d]) => '<a class="tile" href="#' + k + '" data-go="' + k + '"><span class="tile-ic">' + icon(ic) + '</span><h3>' + t + '</h3><p>' + d + '</p><span class="tcard-go">Перейти ' + icon('arrow') + '</span></a>').join('') + '</div>' +
      '<div class="g2">' + card('rule', '<span class="rule-ic">' + icon('bulb') + '</span><h3>Один признак — не вывод</h3><p>Отдельное изменение поведения не позволяет делать выводы о психологическом состоянии и тем более ставить диагноз. Обращайте внимание на устойчивые изменения и их сочетание.</p><a class="link-arrow" href="#e-signals" data-go="e-signals">О тревожных сигналах ' + icon('arrow') + '</a>') +
      card('phrase', '<span class="eyebrow">Фраза для начала разговора</span><blockquote class="quote">«' + esc(E.phrases[0]) + '»</blockquote><a class="link-arrow" href="#e-talk" data-go="e-talk">Ещё фразы ' + icon('arrow') + '</a>') + '</div>' +
      '<div class="sec-row"><h2 class="sec-t">Тренинги программы</h2><a class="link-arrow" href="#e-trainings" data-go="e-trainings">Все тренинги ' + icon('arrow') + '</a></div><div class="trgrid trgrid--2">' + [M.TRAININGS[0], M.TRAININGS[3]].map((t) => V.trCard('e', t, 'employee')).join('') + '</div>' +
      card('support-band', '<div><h3>Заметили тревожные изменения?</h3><p>Предложите студенту обратиться в психологическую службу. При угрозе безопасности действуйте по экстренному протоколу.</p></div><div class="row-btns"><span class="phone-chip sel">' + icon('phone') + M.SUPPORT_PHONE + '</span><a class="btn btn-primary" href="#e-support" data-go="e-support">Порядок обращения</a></div>');
  };

  V.eProblem = function () {
    return card('lead-card', '<div class="lc-grid"><div><span class="eyebrow">Основа</span><h2>' + esc(E.resilience.title) + '</h2><p>' + esc(E.resilience.text) + '</p></div><div class="hardy hardy--sm">' + E.resilience.parts.map(([t, d], i) => '<div class="hardy-i hardy-' + (i + 1) + '"><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div></div>') +
      '<h2 class="sec-t">Что может снижать благополучие студентов</h2><div class="fgrid">' + E.factors.map(([t, d]) => '<div class="fitem"><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div>' +
      '<h2 class="sec-t">Деструктивное поведение</h2>' + card('', '<p class="lead-s">' + esc(E.destructive.text) + '</p><div class="forms3">' + E.destructive.forms.map(([t, d]) => '<div class="form3"><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div>') +
      '<h2 class="sec-t">Как истощение может переходить в деструкцию</h2><p class="muted maxw">Четыре блока программы описывают последовательность, на каждом этапе которой поддержка возможна и важна.</p><div class="path path--light">' + E.path.map(([t, d], i) => '<div class="path-step"><span class="path-n">' + (i + 1) + '</span><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div>' +
      '<h2 class="sec-t">Почему важно замечать раньше</h2><div class="fgrid fgrid--3">' + E.why.map(([t, d]) => '<div class="fitem fitem--accent"><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div>';
  };

  V.eSignals = function () {
    return '<div class="notice notice--warm">' + icon('bulb') + '<p><b>Один признак не позволяет делать вывод о психологическом состоянии или ставить диагноз.</b> Значение имеют устойчивые изменения, их сочетание и контраст с привычным поведением студента.</p></div>' +
      '<div class="sgrid">' + E.signals.map((s) => '<details class="sig' + (s.urgent ? ' sig--urgent' : '') + '"><summary><span class="sig-ic">' + icon(s.icon) + '</span><span class="sig-t"><b>' + esc(s.title) + '</b><span>' + esc(s.text) + '</span></span><span class="sig-more">На что обратить внимание</span></summary><ul>' + s.look.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ul></details>').join('') + '</div>' +
      '<h2 class="sec-t">Отдельный признак или устойчивое изменение</h2><div class="cmp"><div class="cmp-i"><h3>Отдельный признак</h3><ul><li>Единичный эпизод: студент устал, опоздал, был раздражён</li><li>Есть понятная ситуативная причина (сессия, болезнь)</li><li>Быстро проходит</li></ul><p class="cmp-do">Достаточно внимания и доброжелательного тона.</p></div>' +
      '<div class="cmp-i cmp-i--deep"><h3>Устойчивое изменение</h3><ul><li>Сохраняется неделями</li><li>Сочетаются несколько сигналов из разных групп</li><li>Резкий контраст с привычным поведением</li></ul><p class="cmp-do">Повод для бережного разговора и предложения обратиться к психологу.</p></div></div>' +
      card('urgent big', '<h2 class="card-h">' + icon('alert') + ' Когда важно не откладывать обращение за помощью</h2><ul class="ticks">' + E.urgent.map((u) => '<li>' + esc(u) + '</li>').join('') + '</ul><div class="urgent-act"><div><b>Своевременно подключите психологическую службу</b><span class="sel">' + M.SUPPORT_PHONE + '</span></div><div><b>При непосредственной угрозе безопасности</b><span>действуйте по установленным университетским и экстренным протоколам · <span class="sel">112</span></span></div></div>');
  };

  V.eTalk = function () {
    return '<div class="g-talk"><div><h2 class="sec-t sec-t--first">Разговор со студентом: последовательность</h2><ol class="talk">' + E.talkSteps.map(([t, d], i) => '<li><span class="talk-n">' + (i + 1) + '</span><div><h3>' + t + '</h3><p>' + d + '</p></div></li>').join('') + '</ol></div>' +
      '<div class="talk-side">' + card('phr', '<h3 class="card-h">' + icon('chat') + ' Примеры фраз</h3>' + E.phrases.map((p, i) => '<div class="phr-i"><blockquote class="quote sel" id="ph' + i + '">«' + esc(p) + '»</blockquote><button class="icon-btn" data-act="copy" data-target="ph' + i + '" aria-label="Скопировать фразу">' + icon('copy') + '</button></div>').join('')) +
      card('dont', '<h3 class="card-h">' + icon('x') + ' Чего не следует делать</h3><ul class="xlist">' + E.dont.map((d) => '<li>' + icon('x') + esc(d) + '</li>').join('') + '</ul>') + '</div></div>';
  };

  V.ePractice = function () {
    return '<div class="pgrid">' + E.practice.map((p, i) => '<article class="pcard pc-' + (i % 4) + '"><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p><ul class="ticks small">' + p.do.map((d) => '<li>' + esc(d) + '</li>').join('') + '</ul></article>').join('') + '</div>';
  };

  V.eSupport = function () {
    const steps = [['Предложите обратиться', 'Объясните, что обращение к психологу — нормальная практика и признак заботы о себе.'], ['Помогите сделать первый шаг', 'Подскажите телефон службы или покажите, как записаться на консультацию в кабинете студента.'], ['Передайте информацию в пределах полномочий', 'Сообщите психологу факты наблюдений, а не интерпретации; не раскрывайте лишнего группе и коллегам.'], ['Поддерживайте контакт', 'Продолжайте доброжелательное взаимодействие, не возвращайтесь к теме без запроса студента.']];
    return '<div class="g2">' + card('call', '<span class="eyebrow">Психологическая служба</span><div class="phone-big sel">' + M.SUPPORT_PHONE + '</div><p class="muted">Студенты записываются на консультацию в своём кабинете. При непосредственной угрозе безопасности — 112 и экстренный протокол университета.</p><button class="btn btn-soft" data-act="copy-text" data-text="' + M.SUPPORT_PHONE + '">' + icon('copy') + ' Скопировать номер</button>') +
      card('', '<h3 class="card-h">' + icon('heart') + ' Поддержка для вас</h3><p>Работа со студентами в трудных ситуациях требует ресурса. Психологическая служба поддерживает и сотрудников, а техники самопомощи программы подходят и для вас.</p><a class="link-arrow" href="#e-tech" data-go="e-tech">Техники самопомощи ' + icon('arrow') + '</a>') + '</div>' +
      '<h2 class="sec-t">Как направить студента к психологу</h2><ol class="talk talk--row">' + steps.map(([t, d], i) => '<li><span class="talk-n">' + (i + 1) + '</span><div><h3>' + t + '</h3><p>' + d + '</p></div></li>').join('') + '</ol>';
  };

  V.eMaterials = function () {
    return '<div class="mgrid">' + E.materials.map((m) => '<a class="mcard" href="#' + m.to + '" data-go="' + m.to + '"><span class="mtype">' + esc(m.type) + '</span><h3>' + esc(m.title) + '</h3><p>' + esc(m.desc) + '</p><span class="tcard-go">Открыть ' + icon('arrow') + '</span></a>').join('') + '</div>' +
      '<h2 class="sec-t">Структура программы</h2><div class="blocks blocks--compact">' + M.BLOCKS.map((b) => '<article class="blk"><div class="blk-top"><span class="blk-n">Блок ' + b.n + '</span><h3>' + esc(b.title) + '</h3></div><p class="blk-full">' + esc(b.desc) + '</p><h4>Диагностические маркеры</h4><ul>' + b.markers.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul></article>').join('') + '</div>';
  };
})();
