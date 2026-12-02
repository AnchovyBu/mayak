/* МАЯК — кабинет психолога */
(function () {
  const V = window.V;
  const { esc, icon, C } = U;
  const S = U.S;
  const card = (c, i) => V.card(c, i);
  const W = () => M.WHO5;

  V.pf = { q: '', from: '', to: '', band: 'all', status: 'all' };
  V.sf = { period: 'all', status: 'all' };

  const refNow = () => new Date(Math.max(Date.now(), U.TODAY.getTime()));
  const PERIODS = [['all', 'Всё время'], ['7', '7 дней'], ['30', '30 дней'], ['m9', 'Сентябрь'], ['m10', 'Октябрь'], ['m11', 'Ноябрь']];
  function byPeriod(list, p) {
    if (p === 'all') return list;
    if (p[0] === 'm') { const m = +p.slice(1) - 1; return list.filter((r) => new Date(r.at).getMonth() === m); }
    const from = refNow().getTime() - +p * 864e5; return list.filter((r) => new Date(r.at).getTime() >= from);
  }
  function statusFilter(list, s) {
    if (s === 'all') return list;
    if (s === 'pending') return list.filter((r) => r.status === 'new' || r.status === 'review');
    if (s === 'done') return list.filter((r) => r.status === 'reviewed' || r.status === 'recs');
    return list.filter((r) => r.status === s);
  }
  const STATUS_OPTS = [['all', 'Все статусы'], ['new', 'Новый результат'], ['review', 'На рассмотрении'], ['reviewed', 'Рассмотрен'], ['recs', 'Рекомендации сформированы'], ['pending', 'Ожидают просмотра'], ['done', 'Рассмотренные']];
  const sel = (id, act, opts, val) => '<select id="' + id + '" data-act="' + act + '">' + opts.map(([v, l]) => '<option value="' + v + '"' + (v === val ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>';

  const kpi = (ic, n, l, sub, cls) => '<div class="kpi ' + (cls || '') + '"><span class="kpi-ic">' + icon(ic) + '</span><span class="kpi-n">' + n + '</span><span class="kpi-l">' + l + '</span>' + (sub ? '<span class="kpi-s">' + sub + '</span>' : '') + '</div>';
  const legend = (items) => '<div class="legend">' + items.map(([cls, l, v]) => '<span><i class="lg ' + cls + '"></i>' + l + (v != null ? ' <b>' + v + '</b>' : '') + '</span>').join('') + '</div>';
  const ownBadge = (r) => (r.own ? '<span class="own">Ваше прохождение</span>' : '');

  function ownBanner() {
    const own = S.records().filter((r) => r.own);
    if (!own.length) return '<div class="notice">' + icon('info') + '<p>Пройдите опросник в кабинете студента — новое прохождение появится здесь и в статистике. <a class="link-arrow" href="#enter-student" data-go="enter-student">Открыть кабинет студента ' + icon('arrow') + '</a></p></div>';
    const r = own.sort((x, y) => new Date(y.at) - new Date(x.at))[0];
    return '<div class="own-banner"><span class="ob-ic">' + icon('spark') + '</span><div><b>Новое прохождение из вашей демо-сессии</b><span>' + esc(r.sid) + ' · ' + U.dt(r.at) + ' · индекс ' + r.idx + ' · ' + U.STATUS[r.status].label + '</span></div><a class="btn btn-light btn-sm" href="#p-record-' + r.id + '" data-go="p-record-' + r.id + '">Открыть запись ' + icon('arrow') + '</a></div>';
  }

  /* ---------- Главная панель ---------- */
  V.pHome = function () {
    const all = S.records(), st = U.stats(all);
    const weeks = U.weekly(all);
    const recent = all.slice(0, 7);
    const upcoming = S.bookings().filter((b) => new Date(b.at) >= new Date(U.TODAY.getTime() - 864e5)).slice(0, 5);
    return ownBanner() +
      '<div class="kpis">' + kpi('users', st.uniq, 'студентов прошли диагностику') + kpi('test', st.n, 'всего прохождений') + kpi('spark', st.by.new, 'новых результатов', '', 'kpi--new') + kpi('clock', st.by.new + st.by.review, 'ожидают просмотра', 'новые и на рассмотрении') + kpi('check', st.by.reviewed + st.by.recs, 'рассмотрено психологом') + kpi('target', Math.round(st.avg), 'средний индекс ВОЗ-5', 'из 100') + '</div>' +
      '<div class="g2">' + card('chart-card', '<div class="cc-h"><h3>Распределение результатов</h3><span class="muted small">индекс ВОЗ-5, все прохождения</span></div>' + C.bars(st.bins.map((b) => ({ label: b.label, value: b.n, cls: b.low ? 'bar-low' : '', tip: 'Индекс ' + b.label + ': ' + b.n + ' ' + U.plural(b.n, 'прохождение', 'прохождения', 'прохождений') + (b.low ? ' (≤ 50)' : '') })), { aria: 'Распределение по диапазонам' }) + legend([['lg-low', 'Сниженный показатель (≤ 50)', st.low], ['lg-ok', 'Выше порога', st.n - st.low]])) +
      card('chart-card', '<div class="cc-h"><h3>Динамика среднего индекса</h3><span class="muted small">по неделям</span></div>' + C.line(weeks.map((w) => ({ label: U.dateShort(w.from.toISOString()), y: w.avg == null ? null : Math.round(w.avg), tip: 'Неделя с ' + U.dateShort(w.from.toISOString()) + ': ' + (w.avg == null ? 'нет данных' : 'средний индекс ' + Math.round(w.avg) + ', прохождений ' + w.n) })), { aria: 'Средний индекс по неделям' })) + '</div>' +
      '<div class="g2 g2--wide">' + card('', '<div class="cc-h"><h3>Последние прохождения</h3><a class="link-arrow" href="#p-results" data-go="p-results">Все результаты ' + icon('arrow') + '</a></div><div class="list">' + recent.map((r) => '<a class="li li--link" href="#p-record-' + r.id + '" data-go="p-record-' + r.id + '"><div class="li-main"><b>' + esc(r.sid) + '</b>' + ownBadge(r) + '<span class="muted small">' + U.dt(r.at) + '</span></div>' + V.scoreChip(r.idx) + V.statusChip(r.status) + '</a>').join('') + '</div>') +
      card('', '<div class="cc-h"><h3>Ближайшие консультации</h3><a class="link-arrow" href="#p-history" data-go="p-history">История ' + icon('arrow') + '</a></div><div class="list">' + (upcoming.length ? upcoming.map((b) => '<div class="li"><div class="li-main"><b>' + esc(b.who) + '</b>' + (b.seed ? '' : '<span class="own">Ваша запись</span>') + '<span class="muted small">' + U.dateLong(b.at) + ', ' + U.time(b.at) + ' · ' + b.format + '</span></div></div>').join('') : '<p class="muted">Записей нет.</p>') + '</div>') + '</div>' +
      '<p class="demo-flag">' + icon('info') + 'Демонстрационные данные: 26 обезличенных студентов, сгенерированных для показа. Это не результаты реального исследования.</p>';
  };

  /* ---------- Результаты диагностики ---------- */
  function filtered() {
    const f = V.pf;
    return S.records().filter((r) => {
      if (f.q && !r.sid.toLowerCase().includes(f.q.toLowerCase().trim())) return false;
      const d = U.dayKey(new Date(r.at));
      if (f.from && d < f.from) return false;
      if (f.to && d > f.to) return false;
      if (f.band === 'low' && !U.isLow(r.idx)) return false;
      if (f.band === 'ok' && U.isLow(r.idx)) return false;
      const b = U.BINS.find((x) => x.key === f.band); if (b && (r.idx < b.min || r.idx > b.max)) return false;
      if (f.status !== 'all' && statusFilter([r], f.status).length === 0) return false;
      return true;
    });
  }
  V.pResults = function () {
    const f = V.pf, list = filtered();
    const bandOpts = [['all', 'Все диапазоны'], ['low', 'Сниженный (≤ 50)'], ['ok', 'Выше порога (> 50)']].concat(U.BINS.map((b) => [b.key, 'Индекс ' + b.label]));
    return '<div class="filters" role="search"><label class="f-q">' + icon('search') + '<input id="fq" type="search" placeholder="ID студента, например 027" value="' + esc(f.q) + '" data-act="pf" data-k="q"></label>' +
      '<label class="f-d"><span>с</span><input id="ffrom" type="date" value="' + f.from + '" data-act="pf" data-k="from"></label><label class="f-d"><span>по</span><input id="fto" type="date" value="' + f.to + '" data-act="pf" data-k="to"></label>' +
      sel('fband', 'pf-sel', bandOpts, f.band).replace('data-act="pf-sel"', 'data-act="pf-sel" data-k="band"') + sel('fstatus', 'pf-sel', STATUS_OPTS, f.status).replace('data-act="pf-sel"', 'data-act="pf-sel" data-k="status"') +
      '<button class="btn btn-soft btn-sm" data-act="pf-reset">' + icon('reset') + ' Сбросить</button></div>' +
      '<p class="count muted" id="rcount">Найдено: <b>' + list.length + '</b> ' + U.plural(list.length, 'прохождение', 'прохождения', 'прохождений') + '</p>' +
      '<div id="rlist">' + V.resultsTable(list) + '</div>';
  };
  V.resultsTable = function (list) {
    if (!list.length) return card('empty', '<span class="empty-ic">' + icon('filter') + '</span><h3>Ничего не найдено</h3><p class="muted">Измените условия фильтра или сбросьте его.</p>');
    return '<div class="tbl-wrap tbl-desk"><table class="tbl tbl-click"><thead><tr><th>ID студента</th><th>Дата прохождения</th><th class="num">Сумма</th><th>Индекс ВОЗ-5</th><th class="num">Результат, %</th><th>Статус</th><th>Комментарий</th></tr></thead><tbody>' +
      list.map((r) => '<tr data-go="p-record-' + r.id + '" tabindex="0"><td><b>' + esc(r.sid) + '</b>' + ownBadge(r) + '</td><td>' + U.dt(r.at) + '</td><td class="num">' + r.raw + ' / 25</td><td>' + V.scoreChip(r.idx) + '</td><td class="num">' + r.idx + '%</td><td>' + V.statusChip(r.status) + '</td><td>' + (r.comment ? '<span class="has">' + icon('chat') + 'есть</span>' : '<span class="muted">—</span>') + '</td></tr>').join('') + '</tbody></table></div>' +
      '<div class="rcards">' + list.map((r) => '<a class="rcard" href="#p-record-' + r.id + '" data-go="p-record-' + r.id + '"><div class="rcard-t"><b>' + esc(r.sid) + '</b>' + V.scoreChip(r.idx) + '</div>' + ownBadge(r) + '<span class="muted small">' + U.dt(r.at) + ' · ' + r.raw + '/25 · ' + r.idx + '%' + (r.comment ? ' · есть комментарий' : '') + '</span>' + V.statusChip(r.status) + '</a>').join('') + '</div>';
  };

  /* ---------- Подробная карточка ---------- */
  V.pRecord = function (id) {
    const r = S.record(id); if (!r) return V.notFound('p-results');
    const hist = S.studentHistory(r.sid), low = U.isLow(r.idx);
    const techChip = (t) => '<button type="button" class="tog' + (r.techs.includes(t.id) ? ' is-on' : '') + '" data-act="tog" data-kind="tech" data-v="' + t.id + '">' + icon('check') + esc(t.title) + '</button>';
    const trChip = (t) => '<button type="button" class="tog' + (r.trs.includes(t.id) ? ' is-on' : '') + '" data-act="tog" data-kind="tr" data-v="' + t.id + '">' + icon('check') + '«' + esc(t.title) + '»</button>';
    return '<a class="back" href="#p-results" data-go="p-results">' + icon('back') + ' Все результаты</a>' +
      '<div class="rec-head"><div><span class="eyebrow">Карточка прохождения ' + esc(r.id) + '</span><h2>' + esc(r.sid) + ' ' + ownBadge(r) + '</h2><p class="muted">Дата прохождения: ' + U.dt(r.at) + (r.updated && !r.seed ? '' : '') + '</p></div><div id="recStatus">' + V.statusChip(r.status) + '</div></div>' +
      '<div class="rec-grid"><div class="rec-l">' +
      card('rec-score', '<div class="rs-g">' + C.gauge(r.idx, 180) + '</div><div class="rs-t"><div class="res-nums"><div><b>' + r.raw + '</b><span>сумма баллов (0–25)</span></div><div><b>' + r.idx + '</b><span>индекс (сумма × 4)</span></div></div><h3>' + (low ? 'Сниженное психологическое благополучие' : 'Благополучие выше порогового значения') + '</h3><p class="muted">' + (low ? 'Показатель 50 и ниже по правилам ВОЗ-5 — сигнал сниженного благополучия и основание для дополнительной оценки специалистом. Скрининговый показатель, не диагноз.' : 'Показатель выше 50. Дополнительная оценка по результатам ВОЗ-5 не требуется; при наличии других оснований решение принимает специалист.') + '</p></div>') +
      card('', '<h3 class="card-h">' + icon('test') + ' Ответы на утверждения</h3><div class="ans">' + r.a.map((v, i) => '<div class="ans-i"><span class="ans-n">' + (i + 1) + '</span><p>' + esc(W().items[i]) + '</p><div class="ans-v"><span class="ans-bar"><i style="width:' + v * 20 + '%" class="' + (v <= 1 ? 'f-low' : '') + '"></i></span><b>' + v + '</b><em>' + W().scale[5 - v].l + '</em></div></div>').join('') + '</div><p class="small muted">Сумма: ' + r.a.join(' + ') + ' = ' + r.raw + '; индекс = ' + r.raw + ' × 4 = ' + r.idx + '.</p>') +
      card('', '<h3 class="card-h">' + icon('history') + ' История результатов студента</h3>' + (hist.length > 1 ? C.line(hist.map((x) => ({ label: U.dateShort(x.at), y: x.idx, tip: U.dt(x.at) + ': индекс ' + x.idx })), { h: 200, aria: 'История результатов' }) : '<p class="muted">Это первое прохождение студента.</p>') +
        '<div class="list">' + hist.slice().reverse().map((x) => '<a class="li li--link' + (x.id === r.id ? ' is-cur' : '') + '" href="#p-record-' + x.id + '" data-go="p-record-' + x.id + '"><div class="li-main"><b>' + U.dt(x.at) + '</b><span class="muted small">' + x.raw + '/25</span></div>' + V.scoreChip(x.idx) + V.statusChip(x.status) + '</a>').join('') + '</div>') +
      '</div><div class="rec-r">' +
      card('work', '<h3 class="card-h">' + icon('edit') + ' Работа с результатом</h3>' +
        '<div class="fld"><span class="fld-l">Статус</span><div class="seg seg--wrap" id="stSeg" role="group" aria-label="Статус">' + U.STATUS_ORDER.map((k) => '<button type="button" class="seg-b' + (r.status === k ? ' is-on' : '') + '" data-act="st-pick" data-v="' + k + '">' + U.STATUS[k].short + '</button>').join('') + '</div></div>' +
        '<label class="fld"><span class="fld-l">Комментарий для студента <em>виден студенту</em></span><textarea id="fComment" rows="3" placeholder="Например: спасибо, что прошли опросник…">' + esc(r.comment) + '</textarea></label>' +
        '<label class="fld"><span class="fld-l">Внутренняя заметка <em>только для психолога</em></span><textarea id="fNote" rows="2" placeholder="Наблюдения, план дальнейшей работы">' + esc(r.note) + '</textarea></label>' +
        '<div class="fld"><div class="fld-row"><span class="fld-l">Рекомендация</span><button type="button" class="btn btn-soft btn-sm" data-act="gen-rec" data-id="' + r.id + '">' + icon('spark') + ' Сформировать рекомендацию</button></div><textarea id="fRec" rows="4" placeholder="Текст рекомендации студенту">' + esc(r.rec) + '</textarea><div class="tpls">' + M.REC_TEMPLATES.map((t) => '<button type="button" class="tpl-b" data-act="tpl" data-v="' + t.id + '">+ ' + esc(t.label) + '</button>').join('') + '</div></div>' +
        '<div class="fld"><span class="fld-l">Рекомендовать технику самопомощи</span><div class="togs" id="togTech">' + M.TECH.map(techChip).join('') + '</div></div>' +
        '<div class="fld"><span class="fld-l">Рекомендовать тренинг</span><div class="togs" id="togTr">' + M.TRAININGS.map(trChip).join('') + '</div></div>' +
        '<div class="work-btns"><button class="btn btn-soft" data-act="mark-reviewed" data-id="' + r.id + '">' + icon('check') + ' Отметить как рассмотренное</button><button class="btn btn-primary" data-act="save-rec" data-id="' + r.id + '">Сохранить изменения</button></div>' +
        (r.updated ? '<p class="small muted saved-at">Последнее изменение: ' + U.dt(r.updated) + '</p>' : '')) +
      '</div></div>';
  };

  /* ---------- Статистика ---------- */
  function statFilters() {
    return '<div class="filters filters--stats"><div class="seg seg--wrap" role="group" aria-label="Период">' + PERIODS.map(([v, l]) => '<button class="seg-b' + (V.sf.period === v ? ' is-on' : '') + '" data-act="sf-period" data-v="' + v + '">' + l + '</button>').join('') + '</div>' + sel('sfStatus', 'sf-status', STATUS_OPTS, V.sf.status) + '</div>';
  }
  function statData() { return statusFilter(byPeriod(S.records(), V.sf.period), V.sf.status); }

  V.pStats = function () {
    const list = statData(), st = U.stats(list), own = list.filter((r) => r.own).length;
    const weeks = U.weekly(list), rep = U.repeats(list);
    const improved = rep.filter((x) => x.delta > 0).length, declined = rep.filter((x) => x.delta < 0).length, same = rep.length - improved - declined;
    const firstW = weeks.findIndex((w) => w.n > 0);
    const wk = firstW < 0 ? weeks : weeks.slice(firstW);
    if (!list.length) return statFilters() + card('empty', '<span class="empty-ic">' + icon('filter') + '</span><h3>Нет прохождений за выбранный период</h3><p class="muted">Выберите другой период или статус.</p>');
    return statFilters() + ownBanner() +
      '<div class="kpis">' + kpi('test', st.n, 'прохождений', own ? 'включая ' + own + ' из вашей сессии' : '') + kpi('users', st.uniq, 'уникальных студентов') + kpi('target', Math.round(st.avg), 'средний индекс', 'из 100') + kpi('alert', st.low, 'сниженных показателей', '≤ 50', 'kpi--low') + kpi('pie', U.pct(st.lowShare), 'доля сниженных', 'от числа прохождений') + kpi('spark', st.by.new, 'новых', '', 'kpi--new') + kpi('check', st.by.reviewed + st.by.recs, 'рассмотренных') + '</div>' +
      '<div class="g2">' + card('chart-card', '<div class="cc-h"><h3>Прохождения по неделям</h3><span class="muted small">количество</span></div>' + C.bars(wk.map((w) => ({ label: U.dateShort(w.from.toISOString()), value: w.n, tip: 'Неделя с ' + U.dateShort(w.from.toISOString()) + ': ' + w.n + ' ' + U.plural(w.n, 'прохождение', 'прохождения', 'прохождений') })), { aria: 'Прохождения по неделям', labels: wk.length <= 10 })) +
      card('chart-card', '<div class="cc-h"><h3>Средний индекс по неделям</h3><span class="muted small">0–100, линия — порог 50</span></div>' + C.line(wk.map((w) => ({ label: U.dateShort(w.from.toISOString()), y: w.avg == null ? null : Math.round(w.avg), tip: 'Неделя с ' + U.dateShort(w.from.toISOString()) + ': ' + (w.avg == null ? 'нет прохождений' : 'средний индекс ' + Math.round(w.avg)) })), { aria: 'Средний индекс по неделям' })) + '</div>' +
      '<div class="g3">' + card('chart-card', '<div class="cc-h"><h3>Распределение итоговых показателей</h3></div>' + C.bars(st.bins.map((b) => ({ label: b.label, value: b.n, cls: b.low ? 'bar-low' : '', tip: 'Индекс ' + b.label + ': ' + b.n + ' (' + U.pct(st.n ? b.n / st.n : 0) + ')' })), { aria: 'Распределение итоговых показателей', w: 340, h: 230 }) + legend([['lg-low', '≤ 50', st.low], ['lg-ok', '> 50', st.n - st.low]])) +
      card('chart-card', '<div class="cc-h"><h3>Статусы рассмотрения</h3></div><div class="donut-wrap">' + C.donut(U.STATUS_ORDER.map((k) => ({ label: U.STATUS[k].label, value: st.by[k], cls: 'seg-' + k })), st.n, U.plural(st.n, 'результат', 'результата', 'результатов')) + legend(U.STATUS_ORDER.map((k) => ['lg-' + k, U.STATUS[k].label, st.by[k]])) + '</div>') +
      card('chart-card', '<div class="cc-h"><h3>Сниженный показатель</h3></div><div class="share"><div class="share-n">' + U.pct(st.lowShare) + '</div><p class="muted">прохождений с индексом 50 и ниже — ' + st.low + ' из ' + st.n + '</p><div class="share-bar"><i style="width:' + st.lowShare * 100 + '%"></i></div><p class="small muted">Из них рекомендации сформированы: <b>' + list.filter((r) => U.isLow(r.idx) && r.status === 'recs').length + '</b></p></div>') + '</div>' +
      card('', '<div class="cc-h"><h3>Изменение показателей при повторных прохождениях</h3><span class="muted small">первое и последнее прохождение студента</span></div>' +
        (rep.length ? '<div class="rep-sum"><div class="rs-i rs-up"><b>' + improved + '</b><span>показатель вырос</span></div><div class="rs-i"><b>' + same + '</b><span>без изменений</span></div><div class="rs-i rs-dn"><b>' + declined + '</b><span>показатель снизился</span></div><div class="rs-i"><b>' + (rep.length ? (rep.reduce((s, x) => s + x.delta, 0) / rep.length > 0 ? '+' : '') + U.fmt1(rep.reduce((s, x) => s + x.delta, 0) / rep.length) : '0') + '</b><span>среднее изменение</span></div></div>' + V.dumbbell(rep) : '<p class="muted">В выбранном периоде нет студентов с повторными прохождениями.</p>'));
  };

  V.dumbbell = function (rep) {
    return '<div class="db">' + '<div class="db-axis"><span></span><div class="db-scale"><span style="left:0">0</span><span style="left:50%">50</span><span style="left:100%">100</span></div><span></span></div>' + rep.map((x) => {
      const a = x.first.idx, b = x.last.idx, lo = Math.min(a, b), hi = Math.max(a, b);
      return '<div class="db-r"' + C.tip(x.sid + ': ' + a + ' → ' + b + ' (' + (x.delta > 0 ? '+' : '') + x.delta + '), прохождений: ' + x.n) + '><span class="db-id">' + esc(x.sid) + (x.own ? ' ★' : '') + '</span><div class="db-t"><i class="db-thr"></i><i class="db-line ' + (x.delta > 0 ? 'up' : x.delta < 0 ? 'dn' : '') + '" style="left:' + lo + '%;width:' + (hi - lo) + '%"></i><i class="db-a" style="left:' + a + '%"></i><i class="db-b ' + (x.delta > 0 ? 'up' : x.delta < 0 ? 'dn' : '') + '" style="left:' + b + '%"></i></div><span class="db-d ' + (x.delta > 0 ? 'up' : x.delta < 0 ? 'dn' : '') + '">' + (x.delta > 0 ? '+' : '') + x.delta + '</span></div>';
    }).join('') + '<div class="legend"><span><i class="lg lg-first"></i>первое прохождение</span><span><i class="lg lg-up"></i>последнее (рост)</span><span><i class="lg lg-dn"></i>последнее (снижение)</span></div></div>';
  };

  /* ---------- Аналитика ---------- */
  V.pAnalytics = function () {
    const list = statData(), st = U.stats(list);
    const lowL = list.filter((r) => U.isLow(r.idx)), okL = list.filter((r) => !U.isLow(r.idx));
    const sl = U.stats(lowL), so = U.stats(okL);
    if (!list.length) return statFilters() + card('empty', '<h3>Нет данных за выбранный период</h3>');
    const minI = st.items.indexOf(Math.min(...st.items));
    return statFilters() +
      '<div class="insight">' + icon('bulb') + '<p>Самый низкий средний балл — по утверждению «' + esc(W().items[minI]) + '» (' + U.fmt1(st.items[minI]) + ' из 5). Это ориентир для подбора техник и тем консультаций, а не вывод о состоянии конкретных студентов.</p></div>' +
      '<div class="g2">' + card('chart-card', '<div class="cc-h"><h3>Средний балл по утверждениям</h3><span class="muted small">шкала 0–5</span></div>' + C.hbars(st.items.map((v, i) => ({ label: W().short[i], value: v, tip: W().items[i] + ': ' + U.fmt1(v) }) ), 5, U.fmt1)) +
      card('chart-card', '<div class="cc-h"><h3>Доля ответов «никогда» и «некоторое время»</h3><span class="muted small">баллы 0–1</span></div>' + C.hbars(st.itemsLow.map((v, i) => ({ label: W().short[i], value: v, cls: 'f-low', tip: W().items[i] + ': ' + U.pct(v) })), 1, U.pct)) + '</div>' +
      card('chart-card', '<div class="cc-h"><h3>Профиль ответов: сниженный и нормальный показатель</h3><span class="muted small">средний балл по утверждениям в двух группах</span></div>' +
        '<div class="pair">' + W().short.map((s, i) => '<div class="pair-r"><span class="pair-l">' + s + '</span><div class="pair-b"><div class="hb-t"' + C.tip('≤ 50: ' + U.fmt1(sl.items[i])) + '><div class="hb-f f-low" style="width:' + sl.items[i] * 20 + '%"></div></div><div class="hb-t"' + C.tip('> 50: ' + U.fmt1(so.items[i])) + '><div class="hb-f" style="width:' + so.items[i] * 20 + '%"></div></div></div><span class="pair-v">' + U.fmt1(sl.items[i]) + ' / ' + U.fmt1(so.items[i]) + '</span></div>').join('') + '</div>' + legend([['lg-low', 'Индекс ≤ 50', lowL.length], ['lg-ok', 'Индекс > 50', okL.length]])) +
      '<div class="g2">' + card('', '<h3 class="card-h">' + icon('check') + ' Охват сопровождением</h3>' + C.hbars([
        { label: 'Сниженные с рекомендациями', value: lowL.length ? lowL.filter((r) => r.status === 'recs').length / lowL.length : 0, cls: 'f-recs' },
        { label: 'Все рассмотренные', value: st.n ? (st.by.reviewed + st.by.recs) / st.n : 0 },
        { label: 'Ожидают просмотра', value: st.n ? (st.by.new + st.by.review) / st.n : 0, cls: 'f-new' }
      ], 1, U.pct)) +
      card('', '<h3 class="card-h">' + icon('leaf') + ' Чаще всего рекомендуемые техники</h3>' + (function () {
        const cnt = {}; list.forEach((r) => r.techs.forEach((t) => (cnt[t] = (cnt[t] || 0) + 1)));
        const rows = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 5).map((id) => ({ label: M.TECH.find((t) => t.id === id).title, value: cnt[id] }));
        return rows.length ? C.hbars(rows, Math.max(...rows.map((x) => x.value))) : '<p class="muted">Нет рекомендаций в выбранном периоде.</p>';
      })()) + '</div>';
  };

  /* ---------- Рекомендации ---------- */
  V.pRecs = function () {
    const all = S.records();
    const done = all.filter((r) => r.rec || r.techs.length || r.trs.length);
    const waiting = all.filter((r) => U.isLow(r.idx) && r.status !== 'recs');
    return '<div class="g2 g2--wide"><div>' +
      '<h2 class="sec-t sec-t--first">Ожидают рекомендаций <span class="cnt">' + waiting.length + '</span></h2><p class="muted small">Прохождения со сниженным показателем (≤ 50), по которым рекомендации ещё не сформированы.</p>' +
      (waiting.length ? '<div class="list">' + waiting.map((r) => '<a class="li li--link" href="#p-record-' + r.id + '" data-go="p-record-' + r.id + '"><div class="li-main"><b>' + esc(r.sid) + '</b>' + ownBadge(r) + '<span class="muted small">' + U.dt(r.at) + '</span></div>' + V.scoreChip(r.idx) + V.statusChip(r.status) + '</a>').join('') + '</div>' : card('empty', '<p>Все сниженные результаты обработаны.</p>')) +
      '<h2 class="sec-t">Сформированные рекомендации <span class="cnt">' + done.length + '</span></h2><div class="recs">' + done.slice(0, 30).map((r) => '<a class="recc" href="#p-record-' + r.id + '" data-go="p-record-' + r.id + '"><div class="recc-h"><b>' + esc(r.sid) + '</b>' + ownBadge(r) + V.scoreChip(r.idx) + '<span class="muted small">' + U.date(r.at) + '</span></div>' + (r.rec ? '<p>' + esc(r.rec) + '</p>' : '') + '<div class="chips">' + r.techs.map((t) => '<span class="chip">' + icon('leaf') + esc(M.TECH.find((x) => x.id === t).title) + '</span>').join('') + r.trs.map((t) => '<span class="chip chip--tr">' + icon('users') + '«' + esc(M.TRAININGS.find((x) => x.id === t).title) + '»</span>').join('') + '</div></a>').join('') + '</div></div>' +
      '<div>' + card('', '<h3 class="card-h">' + icon('note') + ' Шаблоны формулировок</h3><p class="muted small">Используются в карточке прохождения кнопками «+ шаблон».</p>' + M.REC_TEMPLATES.map((t) => '<div class="tplc"><b>' + esc(t.label) + '</b><p>' + esc(t.text) + '</p></div>').join('')) +
      card('', '<h3 class="card-h">' + icon('info') + ' Принципы</h3><ul class="ticks small"><li>Опирайтесь на ответы по конкретным утверждениям.</li><li>Избегайте пугающих формулировок и диагностических ярлыков.</li><li>Комментарий для студента виден в его кабинете; внутренняя заметка — нет.</li></ul>') + '</div></div>';
  };

  /* ---------- Тренинги и программы ---------- */
  V.pTrainings = function () {
    const all = S.records();
    const cntTr = (id) => all.filter((r) => r.trs.includes(id)).length;
    const cntT = (id) => all.filter((r) => r.techs.includes(id)).length;
    const enr = S.state.enroll;
    return '<div class="trgrid">' + M.TRAININGS.map((t) => '<a class="trcard trcard--b' + t.block + '" href="#p-training-' + t.id + '" data-go="p-training-' + t.id + '"><div class="trcard-top"><span class="tblock-n">Блок ' + t.block + '</span></div><h3>«' + esc(t.title) + '»</h3><p>' + esc(t.goal) + '</p><dl class="trmeta"><div><dt>' + icon('note') + 'Рекомендован</dt><dd>' + cntTr(t.id) + ' ' + U.plural(cntTr(t.id), 'раз', 'раза', 'раз') + '</dd></div><div><dt>' + icon('calendar') + 'Заявки в сессии</dt><dd>' + enr.filter((e) => e.tr === t.id).length + '</dd></div><div><dt>' + icon('clock') + 'Длительность</dt><dd>' + esc(t.duration) + '</dd></div></dl><span class="tcard-go">Программа ' + icon('arrow') + '</span></a>').join('') + '</div>' +
      '<h2 class="sec-t">Техники самопомощи</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Техника</th><th>Блок</th><th>Время</th><th class="num">Рекомендована</th></tr></thead><tbody>' + M.TECH.map((t) => '<tr data-go="p-tech-' + t.id + '" tabindex="0" class="tr-click"><td><b>' + esc(t.title) + '</b></td><td>' + esc(M.BLOCKS[t.block - 1].title) + '</td><td>' + esc(t.dur) + '</td><td class="num">' + cntT(t.id) + '</td></tr>').join('') + '</tbody></table></div>';
  };

  /* ---------- История работы ---------- */
  V.hf = 'all';
  V.pHistory = function () {
    const ev = S.state.log.map((l) => Object.assign({ src: 'session' }, l));
    S.records().filter((r) => r.seed).forEach((r) => {
      ev.push({ at: r.at, type: 'test', rid: r.id, text: 'Студент ' + r.sid + ' прошёл ВОЗ-5: ' + r.idx + ' из 100' });
      if (r.updated && r.status !== 'new') ev.push({ at: r.updated, type: 'status', rid: r.id, text: r.sid + ': статус «' + U.STATUS[r.status].label + '»' });
    });
    const types = [['all', 'Все события'], ['test', 'Прохождения'], ['status', 'Изменения статуса'], ['comment', 'Комментарии и рекомендации'], ['booking', 'Записи и заявки']];
    const match = (e) => V.hf === 'all' || e.type === V.hf || (V.hf === 'booking' && e.type === 'enroll') || (V.hf === 'comment' && (e.type === 'rec' || e.type === 'note'));
    const list = ev.filter(match).sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 80);
    const tic = { test: 'test', status: 'check', comment: 'chat', rec: 'note', note: 'note', booking: 'calendar', enroll: 'users', reset: 'reset' };
    const bookings = S.bookings();
    return '<div class="g2 g2--wide"><div><div class="seg seg--wrap hist-f" role="group" aria-label="Тип события">' + types.map(([v, l]) => '<button class="seg-b' + (V.hf === v ? ' is-on' : '') + '" data-act="hf" data-v="' + v + '">' + l + '</button>').join('') + '</div>' +
      '<ol class="tl">' + list.map((e) => '<li class="tl-i' + (e.src ? ' tl-own' : '') + '"><span class="tl-ic">' + icon(tic[e.type] || 'info') + '</span><div><p>' + esc(e.text) + (e.src ? ' <span class="own">ваша сессия</span>' : '') + '</p><span class="muted small">' + U.dt(e.at) + (e.rid ? ' · <a href="#p-record-' + e.rid + '" data-go="p-record-' + e.rid + '">' + esc(e.rid) + '</a>' : '') + '</span></div></li>').join('') + '</ol></div>' +
      '<div>' + card('', '<h3 class="card-h">' + icon('calendar') + ' Записи на консультацию</h3><div class="list">' + bookings.map((b) => '<div class="li"><div class="li-main"><b>' + esc(b.who) + '</b>' + (b.seed ? '' : '<span class="own">ваша сессия</span>') + '<span class="muted small">' + U.dateLong(b.at) + ', ' + U.time(b.at) + ' · ' + b.format + '</span></div></div>').join('') + '</div>') + '</div></div>';
  };
})();
