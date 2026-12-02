/* МАЯК — кабинет сотрудника администрации: «Аналитика психологического благополучия университета».
   Только агрегированные обезличенные показатели через U.aggAdmin (порог минимальной группы, один сужающий срез).
   Нет списков пользователей, индивидуальных карточек, ответов, рекомендаций и названий методик. */
(function () {
  const V = window.V, { esc, icon, C } = U;
  const card = (c, i) => V.card(c, i), kpi = (...a) => V.kpi(...a), pct = U.pct;
  V.af = { aud: 'all', period: 'all', block: 'all', slice: 'none' };
  const SLICES = [['none', 'Без дополнительного среза'], ['dyn:better', 'Динамика: улучшение'], ['dyn:stable', 'Динамика: без изменений'], ['dyn:worse', 'Динамика: ухудшение'], ['activity:active', 'Активность: активные за 30 дней'], ['activity:inactive', 'Активность: неактивные'], ['lect:done', 'Образование: завершили лекцию'], ['lect:none', 'Образование: не открывали лекции']];
  const BCLS = ['bd-low', 'bd-mod', 'bd-att', 'bd-exp'];
  const WB = ['Благоприятный уровень', 'Умеренный уровень', 'Повышенный уровень', 'Выраженный уровень'];
  const sm = (v) => (v > 0 && v < 3 ? '< 3' : v);
  const shr = (x, d, k) => (d >= k ? pct(x / d) : 'скрыто');
  function filt(aud) { const f = { period: V.af.period }; if (V.af.slice !== 'none') { const [k, v] = V.af.slice.split(':'); f[k] = v; } return U.aggAdmin(aud || V.af.aud, f); }
  function bar(showAud) {
    return '<div class="filters filters--admin">' + (showAud !== false ? '<div class="seg seg--wrap">' + [['all', 'Все'], ['student', 'Студенты'], ['teacher', 'Преподаватели']].map(([v, l]) => '<button class="seg-b' + (V.af.aud === v ? ' is-on' : '') + '" data-act="af" data-k="aud" data-v="' + v + '">' + l + '</button>').join('') + '</div>' : '') +
      '<select id="afP" data-act="af-sel" data-k="period">' + U.PERIODS.map(([v, l]) => '<option value="' + v + '"' + (V.af.period === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
      '<select id="afB" data-act="af-sel" data-k="block"><option value="all">Все диагностические блоки</option>' + D.BLOCKS.map((b) => '<option value="' + b.id + '"' + (V.af.block === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>').join('') + '</select>' +
      '<select id="afS" data-act="af-sel" data-k="slice">' + SLICES.map(([v, l]) => '<option value="' + v + '"' + (V.af.slice === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></div>' +
      '<p class="small muted">' + icon('lock') + ' Показатели групп меньше ' + D.CONFIG.minGroup + ' человек скрываются. Одновременно доступен только один дополнительный срез — это защищает от вычисления отдельных людей последовательным сужением выборки.</p>';
  }
  const hidden = (a) => card('empty', '<span class="empty-ic">' + icon('lock') + '</span><h3>Показатели скрыты</h3><p class="muted">В выбранной группе меньше ' + a.k + ' участников. Чтобы сохранить конфиденциальность, статистика для неё не отображается. Расширьте период или уберите дополнительный срез.</p>');
  const blocks = () => (V.af.block === 'all' ? D.BLOCKS : D.BLOCKS.filter((b) => b.id === V.af.block));
  const blockCard = (a) => card('chart-card', '<div class="cc-h"><h3>Распределение по четырём блокам</h3><span class="muted small">доля участников; справа — повышенный и выраженный уровень</span></div><div class="bdist">' + blocks().map((b) => { const x = a.blocks[b.id]; if (x.hidden || !x.n) return '<div class="bd-r"><span class="bd-l">' + esc(b.name) + '</span><span class="muted small">скрыто (< ' + a.k + ')</span></div>'; return '<div class="bd-r"><span class="bd-l">' + esc(b.name) + '</span><div class="bd-bar">' + x.bands.map((v, k) => (v ? '<i class="' + BCLS[k] + '" style="flex:' + v + '"' + C.tip(WB[k] + ': ' + pct(v / x.n)) + '></i>' : '')).join('') + '</div><span class="bd-v">' + pct(x.high / x.n) + '</span></div>'; }).join('') + '<div class="legend">' + WB.map((w, k) => '<span><i class="lg ' + BCLS[k] + '"></i>' + w + '</span>').join('') + '</div></div>');
  const stressCard = (a) => card('chart-card', '<div class="cc-h"><h3>Распределение по уровню воспринимаемого стресса</h3><span class="muted small">первичный скрининг</span></div>' + (a.pss.hidden ? '<p class="muted">Скрыто: меньше ' + a.k + ' участников.</p>' : C.bars(['Ниже среднего', 'Средний', 'Повышенный', 'Выраженный'].map((l, k) => ({ label: l.split(' ')[0], value: a.pss.bands[k], cls: k >= 2 ? 'bar-low' : '', tip: l + ': ' + sm(a.pss.bands[k]) + ' (' + pct(a.pss.bands[k] / a.pss.n) + ')' })), { labels: false }) + '<p class="small muted">' + ['Ниже среднего', 'Средний', 'Повышенный', 'Выраженный'].map((l, k) => l + ': ' + pct(a.pss.bands[k] / a.pss.n)).join(' · ') + '. Уровни — относительно выборки стандартизации методики.</p>'));
  const wellCard = (a) => card('chart-card', '<div class="cc-h"><h3>Психологическое благополучие</h3><span class="muted small">первичный скрининг</span></div>' + (a.who5.hidden ? '<p class="muted">Скрыто: меньше ' + a.k + ' участников.</p>' : '<div class="share"><div class="share-n">' + Math.round(a.who5.mean) + '</div><p class="muted">средний индекс благополучия из 100</p><p class="small muted">Сниженное благополучие: <b>' + pct(a.who5.low / a.who5.n) + '</b> участников</p></div>'));
  const dynCard = (a) => { const ms = a.months.filter((m) => !m.hidden && m.n); return card('chart-card', '<div class="cc-h"><h3>Динамика психологических показателей</h3><span class="muted small">по месяцам</span></div>' + (ms.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Месяц</th><th class="num">Участники</th><th class="num">Благополучие (0–100)</th><th class="num">Стресс (10–50)</th><th class="num">Выраженное истощение</th></tr></thead><tbody>' + ms.map((m) => '<tr><td>' + m.label + '</td><td class="num">' + m.n + '</td><td class="num">' + (m.nW >= a.k ? Math.round(m.who5) : 'скрыто') + '</td><td class="num">' + (m.nP >= a.k ? U.fmt1(m.pss) : 'скрыто') + '</td><td class="num">' + (m.nE >= a.k ? pct(m.exh) : 'скрыто') + '</td></tr>').join('') + '</tbody></table></div>' + C.bars(ms.map((m) => ({ label: m.label, value: m.nW >= a.k ? Math.round(m.who5) : 0, tip: 'Благополучие: ' + (m.nW >= a.k ? Math.round(m.who5) : 'скрыто') })), { aria: 'Благополучие по месяцам' }) + (a.months.some((m) => m.hidden && m.n) ? '<p class="small muted">Месяцы с числом участников меньше ' + a.k + ' скрыты.</p>' : '') : '<p class="muted">Недостаточно данных.</p>')); };
  const engage = (a) => card('', '<h3 class="card-h">' + icon('users') + ' Вовлечённость в профилактические ресурсы</h3>' + C.hbars([{ label: 'Прошли первичный скрининг', value: a.coverage }, { label: 'Активны за 30 дней', value: a.n ? a.active / a.n : 0 }, { label: 'Пользуются лекциями', value: a.n ? a.lect.users / a.n : 0 }, { label: 'Выполняют техники', value: a.n ? a.techs.users / a.n : 0, cls: 'f-recs' }], 1, pct));
  const indicators = (a) => { const b = (id) => a.blocks[id];
    return card('', '<h3 class="card-h">' + icon('chart') + ' Ключевые показатели</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Показатель</th><th class="num">Значение</th><th class="num">Оценено</th></tr></thead><tbody>' +
      [['Повышенный и выраженный воспринимаемый стресс', a.pss.hidden ? 'скрыто' : pct((a.pss.bands[2] + a.pss.bands[3]) / a.pss.n), a.pss.n],
        ['Сниженное психологическое благополучие', a.who5.hidden ? 'скрыто' : pct(a.who5.low / a.who5.n), a.who5.n],
        ['Доля с выраженным истощением', b('b1').hidden ? 'скрыто' : shr(b('b1').high, b('b1').n, a.k), b('b1').n],
        ['Распространённость сигналов эмоционального дистанцирования', b('b2').hidden ? 'скрыто' : shr(b('b2').high, b('b2').n, a.k), b('b2').n],
        ['Снижение субъективной эффективности', b('b3').hidden ? 'скрыто' : shr(b('b3').high, b('b3').n, a.k), b('b3').n],
        ['Сниженная общая самоэффективность', a.gses.hidden ? 'скрыто' : shr(a.gses.bands[2] + a.gses.bands[3], a.gses.n, a.k), a.gses.n],
        ['Выявлено деструктивных маркеров (всего)', a.markers.hidden ? 'скрыто' : sm(a.markers.total), a.markers.hidden ? '—' : a.markers.assessed],
        ['Участники с маркерами', a.markers.hidden ? 'скрыто' : sm(a.markers.users), a.markers.hidden ? '—' : a.markers.assessed]].map((r) => '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td><td class="num">' + r[2] + '</td></tr>').join('') +
      '</tbody></table></div><p class="small muted">Показатели авторских блоков — предварительные скрининговые. Индивидуальные сведения о кризисных состояниях администрации недоступны.</p>'); };
  const demand = (a) => card('', '<h3 class="card-h">' + icon('layers') + ' Востребованность модулей диагностики и ресурсов</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Модуль</th><th class="num">Предложен</th><th class="num">Пройден</th></tr></thead><tbody>' +
    Object.keys(a.instrUse).filter((k) => !['crisis'].includes(k)).sort((x, y) => a.instrUse[y].done - a.instrUse[x].done).map((k) => '<tr><td>«' + esc(D.INSTR[k].neutral) + '»' + (D.INSTR[k].stage === 'res' ? ' <span class="small muted">ресурс</span>' : '') + '</td><td class="num">' + sm(a.instrUse[k].offered) + '</td><td class="num">' + sm(a.instrUse[k].done) + '</td></tr>').join('') + '</tbody></table></div><p class="small muted">Названия модулей — нейтральные, как их видят пользователи. Названия методик администрации не показываются.</p>');
  const audLabel = (aud) => (aud === 'student' ? 'студентов' : aud === 'teacher' ? 'преподавателей' : 'пользователей');

  V.aHome = function () {
    const s = filt('student'), t = filt('teacher'), all = filt('all');
    const h = bar(false);
    if (all.suppressed) return h + hidden(all);
    return h + '<div class="kpis">' + kpi('grad', U.POP.student, 'студентов', 'зарегистрировано') + kpi('users', U.POP.teacher, 'преподавателей', 'зарегистрировано') + kpi('users', all.n, 'пользователей платформы') + kpi('spark', all.active, 'активных', 'за 30 дней') + kpi('pie', pct(all.coverage), 'охват первичным скринингом') + kpi('test', all.sessions, 'завершённых модулей') + kpi('alert', sm(all.critical), 'получили приглашение к оперативной оценке', 'обезличенно') + kpi('book', pct(all.lect.rate), 'завершения лекций') + kpi('leaf', pct(all.techs.rate), 'выполнения техник') + '</div>' +
      '<div class="g2">' + stressCard(all) + wellCard(all) + '</div><div class="g2">' + blockCard(all) + indicators(all) + '</div>' +
      '<div class="g2">' + card('chart-card', '<div class="cc-h"><h3>Сравнение категорий</h3><span class="muted small">охват и показатели</span></div>' + (s.suppressed || t.suppressed ? '<p class="muted">Одна из категорий меньше порога конфиденциальности.</p>' : '<div class="pair">' + [['Охват скринингом', s.coverage, t.coverage], ['Сниженное благополучие', s.who5.hidden ? 0 : s.who5.low / s.who5.n, t.who5.hidden ? 0 : t.who5.low / t.who5.n], ['Повышенный стресс', s.pss.hidden ? 0 : (s.pss.bands[2] + s.pss.bands[3]) / s.pss.n, t.pss.hidden ? 0 : (t.pss.bands[2] + t.pss.bands[3]) / t.pss.n], ['Выполняют техники', s.techs.users / s.n, t.techs.users / t.n]].map(([l, a, b]) => '<div class="pair-r"><span class="pair-l">' + l + '</span><div class="pair-b"><div class="hb-t"' + C.tip('Студенты: ' + pct(a)) + '><div class="hb-f" style="width:' + a * 100 + '%"></div></div><div class="hb-t"' + C.tip('Преподаватели: ' + pct(b)) + '><div class="hb-f f-new" style="width:' + b * 100 + '%"></div></div></div><span class="pair-v">' + pct(a) + ' / ' + pct(b) + '</span></div>').join('') + '</div><div class="legend"><span><i class="lg lg-ok"></i>Студенты</span><span><i class="lg lg-new"></i>Преподаватели</span></div>')) + engage(all) + '</div>' +
      '<p class="demo-flag">' + icon('info') + 'Все показатели рассчитаны по синтетическим демонстрационным данным.</p>';
  };
  V.aAud = function (aud) {
    const a = filt(aud); const h = bar(false);
    if (a.suppressed) return h + hidden(a);
    return h + '<div class="kpis">' + kpi('users', a.registered, audLabel(aud), 'в системе') + kpi('test', a.screened, 'прошли первичный скрининг') + kpi('pie', pct(a.coverage), 'охват') + kpi('psy', sm(a.consult), 'получили рекомендацию обратиться за поддержкой', 'обезличенно') + kpi('leaf', pct(a.techs.rate), 'выполнения техник') + kpi('book', pct(a.lect.rate), 'завершения лекций') + '</div>' +
      '<div class="g2">' + stressCard(a) + wellCard(a) + '</div><div class="g2">' + blockCard(a) + indicators(a) + '</div><div class="g2">' + dynCard(a) + demand(a) + '</div>';
  };
  V.aWell = function () {
    const a = filt(); const h = bar();
    if (a.suppressed) return h + hidden(a);
    return h + '<div class="g2">' + stressCard(a) + wellCard(a) + '</div><div class="g2">' + blockCard(a) + indicators(a) + '</div>' +
      card('', '<h3 class="card-h">' + icon('spark') + ' Распространённость запросов на ресурсные модули</h3>' + C.hbars(a.resReq.map((x) => ({ label: '«' + D.INSTR[x.code].neutral + '»', value: x.offered, tip: 'предложен ' + sm(x.offered) + ', пройден ' + sm(x.done) })), Math.max(1, ...a.resReq.map((x) => x.offered)), sm) + '<p class="small muted">Сколько участникам предложены ресурсные модули по результатам диагностики.</p>');
  };
  V.aDyn = function () {
    const a = filt(); const h = bar(); if (a.suppressed) return h + hidden(a);
    return h + '<div class="g2">' + dynCard(a) + card('chart-card', '<div class="cc-h"><h3>Изменения при повторной диагностике</h3></div>' + C.donut([{ label: 'Улучшение', value: a.dyn.better, cls: 'seg-recs' }, { label: 'Без изменений', value: a.dyn.stable, cls: 'seg-reviewed' }, { label: 'Ухудшение', value: a.dyn.worse, cls: 'seg-new' }], a.dyn.better + a.dyn.stable + a.dyn.worse, 'повторных') + '<div class="legend"><span><i class="lg lg-recs"></i>Улучшение ' + sm(a.dyn.better) + '</span><span><i class="lg lg-reviewed"></i>Без изменений ' + sm(a.dyn.stable) + '</span><span><i class="lg lg-new"></i>Ухудшение ' + sm(a.dyn.worse) + '</span></div>') + '</div>' +
      card('chart-card', '<div class="cc-h"><h3>Участие по месяцам</h3></div>' + C.bars(a.months.map((m) => ({ label: m.label, value: m.hidden ? 0 : m.n, tip: m.hidden ? 'скрыто (< ' + a.k + ')' : m.label + ': ' + m.n })), { aria: 'Участие по месяцам' }));
  };
  V.aEng = function () {
    const a = filt(); const h = bar(); if (a.suppressed) return h + hidden(a);
    return h + '<div class="kpis">' + kpi('test', a.screened, 'прошли первичный скрининг') + kpi('book', a.lect.users, 'читают лекции') + kpi('check', a.techs.users, 'завершают техники') + kpi('spark', a.active, 'активны за 30 дней') + '</div><div class="g2">' + engage(a) +
      card('', '<h3 class="card-h">' + icon('leaf') + ' Наиболее востребованные ресурсы</h3>' + C.hbars(a.techPop.slice(0, 6).map((t) => ({ label: M.TECH.find((x) => x.id === t.tid).title, value: t.n, tip: 'назначена ' + t.n + ', выполнена ' + sm(t.done) })), Math.max(1, ...a.techPop.map((t) => t.n)), sm)) + '</div>' + demand(a);
  };
  V.aLect = function () {
    const a = filt(); const h = bar(); if (a.suppressed) return h + hidden(a);
    return h + '<div class="kpis">' + kpi('book', a.lect.users, 'пользователей образовательного модуля') + kpi('check', a.lect.completedUsers, 'завершили хотя бы одну лекцию') + kpi('pie', pct(a.lect.rate), 'завершения лекций') + '</div>' +
      '<div class="trgrid">' + a.lect.per.map((x) => { const L = M.lect(x.id); return '<div class="trcard trcard--b' + L.block + '"><span class="tblock-n">' + esc(L.cat) + '</span><h3>«' + esc(L.title) + '»</h3><dl class="trmeta"><div><dt>Открыли</dt><dd>' + sm(x.opened) + '</dd></div><div><dt>Завершили</dt><dd>' + sm(x.done) + '</dd></div><div><dt>Завершение</dt><dd>' + (x.opened ? pct(x.done / x.opened) : '—') + '</dd></div></dl></div>'; }).join('') + '</div>';
  };
  V.aTech = function () {
    const a = filt(); const h = bar(); if (a.suppressed) return h + hidden(a);
    return h + '<div class="kpis">' + kpi('leaf', a.techs.assigned, 'рекомендаций техник') + kpi('check', pct(a.techs.rate), 'выполнено') + kpi('users', a.techs.users, 'пользователей выполняют техники') + kpi('psy', sm(a.techs.recUsers), 'получили рекомендации ресурсов', 'обезличенно') + '</div>' +
      card('', '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Техника</th><th class="num">Рекомендаций</th><th class="num">Выполнено</th><th class="num">Средняя полезность</th></tr></thead><tbody>' + a.techPop.map((t) => '<tr><td>' + esc(M.TECH.find((x) => x.id === t.tid).title) + '</td><td class="num">' + t.n + '</td><td class="num">' + sm(t.done) + '</td><td class="num">' + (t.rating && t.n >= 3 ? U.fmt1(t.rating) + '/5' : '—') + '</td></tr>').join('') + '</tbody></table></div>');
  };
  V.aCsv = function () {
    const rows = [['Аудитория', 'Период', 'Пользователей', 'Прошли скрининг', 'Охват, %', 'Активны 30 дн.', 'Благополучие, ср. индекс', 'Сниженное благополучие, %', 'Повышенный стресс, %', 'Выраженное истощение, %', 'Дистанцирование, %', 'Снижение эффективности, %', 'Деструктивные маркеры, всего', 'Выполнение техник, %', 'Завершение лекций, %']];
    const p = (x, d) => (d ? Math.round((x / d) * 100) : '');
    ['student', 'teacher'].forEach((aud) => U.PERIODS.forEach(([pp, pl]) => { const a = U.aggAdmin(aud, { period: pp }); if (a.suppressed) { rows.push([U.AUD[aud].label, pl, 'скрыто (< ' + D.CONFIG.minGroup + ')']); return; }
      const bh = (id) => (a.blocks[id].hidden ? 'скрыто' : p(a.blocks[id].high, a.blocks[id].n));
      rows.push([U.AUD[aud].label, pl, a.n, a.screened, Math.round(a.coverage * 100), a.active, a.who5.hidden ? 'скрыто' : Math.round(a.who5.mean), a.who5.hidden ? 'скрыто' : p(a.who5.low, a.who5.n), a.pss.hidden ? 'скрыто' : p(a.pss.bands[2] + a.pss.bands[3], a.pss.n), bh('b1'), bh('b2'), bh('b3'), a.markers.hidden ? 'скрыто' : a.markers.total, Math.round(a.techs.rate * 100), Math.round(a.lect.rate * 100)]); }));
    return rows.map((r) => r.join(';')).join('\n');
  };
  V.aReports = function () {
    const csv = V.aCsv();
    return '<p class="cab-sub">Выгрузка содержит только агрегированные обезличенные показатели по аудиториям и периодам. Группы меньше ' + D.CONFIG.minGroup + ' человек скрыты.</p>' + card('', '<h3 class="card-h">' + icon('note') + ' Отчёт для планирования профилактической работы (CSV)</h3><textarea id="csvOut" class="csv" rows="12" readonly>' + esc(csv) + '</textarea><div class="row-btns"><button class="btn btn-primary" data-act="copy" data-target="csvOut">' + icon('copy') + ' Скопировать CSV</button><span class="small muted">Вставьте в Excel или Google Таблицы (разделитель — точка с запятой).</span></div>');
  };

  /* Просмотр лекции психологом (только чтение) */
  V.lectPreview = function (lid) {
    const L = M.lect(lid); if (!L) return V.notFound('p-lectures');
    return '<a class="back" href="#p-lectures" data-go="p-lectures">' + icon('back') + ' Лекции</a><div class="detail-hero dh--b' + L.block + '"><span class="eyebrow">' + esc(L.cat) + ' · ' + esc(L.dur) + '</span><h2>«' + esc(L.title) + '»</h2><p>' + esc(L.sub) + '</p></div>' +
      card('', '<h3 class="card-h">' + icon('target') + ' Цели и результат</h3><ul class="ticks small">' + L.goals.map((g) => '<li>' + esc(g) + '</li>').join('') + '</ul><p class="small"><b>Ожидаемый результат:</b> ' + esc(L.outcome) + '</p><h3 class="card-h">' + icon('info') + ' Научная проверка</h3><ul class="ticks small">' + L.sci.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>') +
      L.ch.map((c, i) => card('', '<span class="eyebrow">' + (i + 1) + '. ' + esc(c.k) + '</span><h3 class="lect-t">' + esc(c.t) + '</h3>' + c.body.map((p) => '<p class="lect-p">' + esc(p) + '</p>').join('') + (c.ex ? '<p class="small"><b>Студенты:</b> ' + c.ex.student.map(esc).join('; ') + '<br><b>Преподаватели:</b> ' + c.ex.teacher.map(esc).join('; ') + '</p>' : '') + (c.w ? '<p class="small muted">Интерактив: ' + ({ check: 'чек-лист', sort: 'сортировка', quiz: 'тест на понимание', fields: 'поля для ответов', table: 'таблица', choice: 'выбор варианта' })[c.w.type] + '</p>' : ''))).join('');
  };
})();
