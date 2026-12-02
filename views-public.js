/* МАЯК — публичные страницы: главная, о платформе, вход в экосистему */
(function () {
  const V = (window.V = window.V || {});
  const { esc, icon } = U;

  V.brand = function (light) {
    return '<a class="brand' + (light ? ' brand--light' : '') + '" href="#home" data-go="home" aria-label="МАЯК — на главную">' +
      '<img class="brand-mark" src="emblem.png" alt="" width="44" height="44">' +
      '<span class="brand-text"><span class="brand-name">МАЯК</span><span class="brand-tag">Видеть сигналы. Находить решения.</span></span></a>';
  };

  const NAV = [['home', 'Главная'], ['about', 'О платформе'], ['features', 'Возможности'], ['audience', 'Для кого'], ['contacts', 'Контакты']];
  V.pubHeader = function (route) {
    const onHero = true; // у всех публичных страниц тёмный верх
    return '<header class="ph' + (onHero ? ' ph--hero' : '') + '" id="ph"><div class="ph-in">' + V.brand(onHero) +
      '<nav class="ph-nav" aria-label="Основная навигация">' + NAV.map(([k, l]) => '<a href="#' + k + '" data-go="' + k + '" class="' + (route === k ? 'is-on' : '') + '">' + l + '</a>').join('') + '</nav>' +
      '<a class="btn btn-enter" href="#enter" data-go="enter">Войти в экосистему</a>' +
      '<button class="ph-burger" data-act="pubmenu" aria-label="Открыть меню" aria-expanded="false">' + icon('menu') + '</button></div>' +
      '<div class="ph-drawer" id="phDrawer" hidden>' + NAV.map(([k, l]) => '<a href="#' + k + '" data-go="' + k + '">' + l + '</a>').join('') + '<a class="btn btn-primary" href="#enter" data-go="enter">Войти в экосистему</a></div></header>';
  };

  V.footer = function () {
    return '<footer class="foot"><div class="wrap foot-in">' +
      '<div class="foot-brand"><img src="logo.jpg" alt="Логотип МАЯК" class="foot-logo" width="120" height="120"><p>Цифровая экосистема психологической устойчивости и развития студентов.</p></div>' +
      '<div class="foot-col"><h4>Платформа</h4><a href="#about" data-go="about">О платформе</a><a href="#features" data-go="features">Возможности</a><a href="#audience" data-go="audience">Для кого</a><a href="#enter" data-go="enter">Войти в экосистему</a></div>' +
      '<div class="foot-col"><h4>Методики</h4><span>Сведения о стандартизированных методиках и их лицензиях доступны психологу службы</span></div>' +
      '<div class="foot-note">Демонстрационный прототип дипломного проекта. Платформа не является медицинским изделием; результаты диагностики не являются диагнозом. Использование стандартизированных методик не означает их одобрения правообладателями.</div>' +
      '</div></footer>';
  };

  /* Авторская сцена: маяк, море, луч света */
  V.scene = function () {
    let stars = '';
    const st = [[120, 70], [260, 140], [410, 60], [560, 120], [700, 40], [820, 160], [930, 80], [1260, 60], [1350, 150], [1180, 120], [80, 200], [640, 210], [1020, 40], [340, 230]];
    st.forEach(([x, y], i) => { stars += '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 3 ? 1.1 : 1.6) + '" class="star" style="animation-delay:' + (i * 0.37).toFixed(2) + 's"/>'; });
    let shimmer = '';
    for (let i = 0; i < 16; i++) { const y = 612 + i * 9, w = 220 - i * 9 + (i % 3) * 24, x = 1080 - w / 2 + ((i * 37) % 60) - 30; shimmer += '<line x1="' + x + '" x2="' + (x + w) + '" y1="' + y + '" y2="' + y + '" class="shim" style="animation-delay:' + (i * 0.21).toFixed(2) + 's"/>'; }
    return '<svg class="scene" viewBox="0 0 1440 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E4C7A"/><stop offset=".32" stop-color="#3571A4"/><stop offset=".58" stop-color="#86ABCB"/><stop offset=".75" stop-color="#ECC79C"/><stop offset=".83" stop-color="#F8DEB6"/></linearGradient>' +
      '<radialGradient id="sun" cx="1080" cy="600" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF2D2" stop-opacity=".95"/><stop offset=".18" stop-color="#FFD9A0" stop-opacity=".7"/><stop offset=".55" stop-color="#F0B57E" stop-opacity=".18"/><stop offset="1" stop-color="#F0B57E" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93B2CD"/><stop offset=".12" stop-color="#5A88B2"/><stop offset=".5" stop-color="#31608E"/><stop offset="1" stop-color="#1D4772"/></linearGradient>' +
      '<linearGradient id="beamL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFE7B5" stop-opacity=".85"/><stop offset=".35" stop-color="#FFE0A6" stop-opacity=".32"/><stop offset="1" stop-color="#FFE0A6" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFDF8"/><stop offset=".55" stop-color="#EFEAE0"/><stop offset="1" stop-color="#B9C3CE"/></linearGradient>' +
      '<linearGradient id="cliff" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#40648A"/><stop offset=".5" stop-color="#284C72"/><stop offset="1" stop-color="#1A3A5E"/></linearGradient>' +
      '<radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF8E2"/><stop offset=".3" stop-color="#FFD98F" stop-opacity=".9"/><stop offset="1" stop-color="#FFC56B" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="veil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#123A63" stop-opacity=".62"/><stop offset=".45" stop-color="#123A63" stop-opacity=".26"/><stop offset=".7" stop-color="#123A63" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<rect width="1440" height="780" fill="url(#sky)"/>' + stars +
      '<rect width="1440" height="780" fill="url(#sun)"/>' +
      '<path d="M0 560 C120 520 210 540 300 515 C390 490 470 525 560 505 C660 482 720 520 820 512 C900 506 960 540 1040 545 L1440 552 L1440 600 L0 600Z" fill="#A3B8CD" opacity=".6"/>' +
      '<path d="M0 585 C140 560 240 575 360 556 C480 538 560 566 680 560 C800 554 880 580 980 584 L1440 590 L1440 610 L0 610Z" fill="#7393B3" opacity=".75"/>' +
      '<rect y="596" width="1440" height="184" fill="url(#sea)"/>' +
      '<g class="shimmer">' + shimmer + '</g>' +
      '<g class="beam"><path d="M1120 247 L120 120 L120 400 Z" fill="url(#beamL)"/></g>' +
      '<path d="M930 780 L960 690 C985 650 1010 640 1030 600 C1050 560 1070 548 1090 528 L1180 520 C1210 540 1240 548 1262 575 C1290 608 1330 616 1360 650 C1390 684 1420 690 1440 700 L1440 780 Z" fill="url(#cliff)"/>' +
      '<path d="M1090 528 L1180 520 C1196 530 1205 540 1214 552 L1100 560 Z" fill="#3A5677" opacity=".7"/>' +
      '<path d="M960 690 C990 700 1030 694 1060 708" stroke="#5C7899" stroke-width="2" fill="none" opacity=".5"/>' +
      '<g class="lh">' +
      '<path d="M1098 530 L1108 276 L1132 276 L1142 530 Z" fill="url(#tower)"/>' +
      '<path d="M1102 430 L1138 430 L1139.5 452 L1100.6 452 Z" fill="#1A3557" opacity=".85"/>' +
      '<path d="M1105 340 L1135 340 L1136 360 L1104 360 Z" fill="#1A3557" opacity=".85"/>' +
      '<rect x="1116" y="300" width="8" height="14" rx="2" fill="#24456B"/><rect x="1116" y="390" width="8" height="14" rx="2" fill="#24456B"/>' +
      '<rect x="1096" y="268" width="48" height="9" rx="2" fill="#13294A"/>' +
      '<rect x="1106" y="236" width="28" height="32" rx="2" fill="#FFE4A8"/>' +
      '<path d="M1106 236 h28 M1115 236 v32 M1125 236 v32" stroke="#1A3557" stroke-width="2"/>' +
      '<path d="M1101 236 C1104 214 1136 214 1139 236 Z" fill="#13294A"/>' +
      '<path d="M1120 214 L1120 196" stroke="#13294A" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="1120" cy="252" r="60" fill="url(#lamp)" class="glow"/>' +
      '<path d="M1088 532 L1152 532 L1158 546 L1082 546 Z" fill="#E6E2DA"/>' +
      '</g>' +
      '<rect width="1440" height="780" fill="url(#veil)"/>' +
      '</svg>';
  };

  V.schema = function () {
    const node = (x, y, ic, t, s, cls) => '<g class="sc-node ' + cls + '" transform="translate(' + x + ' ' + y + ')"><rect x="-110" y="-46" width="220" height="92" rx="22"/><circle cx="-70" cy="0" r="24" class="sc-ic"/><g transform="translate(-82 -12)">' + icon(ic).replace('<svg ', '<svg width="24" height="24" ') + '</g><text x="-36" y="-4" class="sc-t">' + t + '</text><text x="-36" y="18" class="sc-s">' + s + '</text></g>';
    const lbl = (x, y, t, anchor) => '<text x="' + x + '" y="' + y + '" class="sc-l" text-anchor="' + (anchor || 'middle') + '">' + t + '</text>';
    return '<div class="schema"><div class="schema-svg"><svg viewBox="0 0 960 470" role="img" aria-label="Схема взаимодействия студента, сотрудника и психолога">' +
      '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="sc-ah"/></marker></defs>' +
      '<circle cx="480" cy="258" r="86" class="sc-core"/><circle cx="480" cy="258" r="120" class="sc-ring"/><circle cx="480" cy="258" r="156" class="sc-ring r2"/>' +
      '<image href="emblem.png" x="436" y="214" width="88" height="88"/>' +
      '<path d="M250 340 C330 420 630 420 710 340" class="sc-p" marker-end="url(#ah)"/>' +
      lbl(480, 438, 'поддерживающий разговор · направление к психологу') +
      '<path d="M230 290 C230 180 300 120 360 100" class="sc-p" marker-end="url(#ah)"/>' +
      lbl(205, 175, 'результаты диагностики', 'end') + lbl(205, 196, 'запись на консультацию', 'end') +
      '<path d="M600 100 C660 120 730 180 730 290" class="sc-p" marker-end="url(#ah)"/>' +
      lbl(755, 175, 'методические материалы', 'start') + lbl(755, 196, 'тренинги для сотрудников', 'start') +
      '<path d="M380 140 C340 190 300 230 290 270" class="sc-p alt" marker-end="url(#ah)"/>' +
      lbl(362, 222, 'рекомендации', 'end') +
      '<path d="M670 270 C660 230 620 190 580 140" class="sc-p alt" marker-end="url(#ah)"/>' +
      lbl(598, 222, 'маршрутизация', 'start') +
      node(480, 92, 'psy', 'Психолог', 'анализ и сопровождение', 'n-psy') +
      node(190, 322, 'grad', 'Студент', 'диагностика и самопомощь', 'n-st') +
      node(770, 322, 'users', 'Сотрудник', 'замечает и направляет', 'n-em') +
      '</svg></div>' +
      '<ol class="schema-list">' +
      '<li><b>Студент → психолог.</b> Проходит диагностику, результат поступает психологу; при необходимости записывается на консультацию.</li>' + '<li><b>Преподаватель.</b> Тоже может пройти диагностику и получить рекомендации по профессиональной устойчивости.</li>' + '<li><b>Администрация.</b> Видит только агрегированную обезличенную аналитику для планирования профилактики.</li>' +
      '<li><b>Психолог → студент.</b> Рассматривает результат, оставляет комментарий, рекомендует техники самопомощи и тренинги.</li>' +
      '<li><b>Сотрудник → студент.</b> Замечает тревожные сигналы и начинает поддерживающий разговор без давления.</li>' +
      '<li><b>Сотрудник → психолог.</b> Направляет студента к специалисту и передаёт информацию в пределах своих полномочий.</li>' +
      '<li><b>Психолог → сотрудник.</b> Обеспечивает методическими материалами и тренингами программы.</li></ol></div>';
  };

  V.home = function () {
    const dirs = [
      ['test', 'Диагностика', 'Первичный скрининг из 15 вопросов, затем короткие уточняющие модули — только по сигналам.'],
      ['compass', 'Сопровождение', 'Результаты поступают психологу, который формирует рекомендации и следит за динамикой.'],
      ['shield', 'Профилактика', 'Сотрудники вуза учатся замечать признаки неблагополучия и правильно реагировать.'],
      ['leaf', 'Развитие жизнестойкости', 'Техники самопомощи и тренинги программы для восстановления ресурса.']
    ];
    const feats = [
      ['test', 'Диагностика по этапам', 'Первичная оценка, уточняющие модули, ресурсный профиль и индивидуальная траектория поддержки.'],
      ['result', 'История и динамика', 'Студент видит свои результаты и изменения при повторных прохождениях.'],
      ['chart', 'Аналитика для психолога', 'Статистика, распределение показателей, динамика и фильтры по периоду и статусу.'],
      ['note', 'Работа с результатом', 'Статусы рассмотрения, комментарии, внутренние заметки и персональные рекомендации.'],
      ['leaf', '12 техник самопомощи', 'Пошаговые протоколы программы, сгруппированные по четырём блокам профилактики.'],
      ['users', '4 авторских тренинга', 'От восполнения истощения до протоколов раннего вмешательства.'],
      ['eye', 'Кабинет сотрудника', 'Тревожные сигналы, сценарии разговора и порядок маршрутизации к психологу.'],
      ['calendar', 'Запись к психологу', 'Выбор даты и времени консультации прямо в кабинете студента.']
    ];
    const roles = [
      ['grad', 'Студент', 'Проходит диагностику, получает рекомендации и пользуется техниками самопомощи.', 'student'],
      ['users', 'Преподаватель / сотрудник', 'Проходит собственную диагностику и узнаёт, как заметить неблагополучие студента и поддержать, не подменяя психолога.', 'employee'],
      ['psy', 'Психолог', 'Анализирует результаты, ведёт сопровождение и формирует рекомендации.', 'psych'],
      ['chart', 'Администрация', 'Видит только агрегированную обезличенную аналитику для планирования профилактики.', 'admin']
    ];
    const adv = [
      ['Научная основа', 'Международная скрининговая методика и авторская программа профилактики с опорой на модели Маслач – Джексон и Зинченко – Донцова.'],
      ['Бережный язык', 'Без ярлыков и пугающих формулировок: показатель — повод внимательнее отнестись к себе, а не диагноз.'],
      ['Конфиденциальность', 'Психолог работает с обезличенными идентификаторами, внутренние заметки не видны студенту.'],
      ['Единая экосистема', 'Студент, сотрудник и психолог работают в связанных кабинетах с общими материалами.'],
      ['Раннее замечание', 'Сниженные показатели сразу видны специалисту — до того, как трудности станут кризисом.'],
      ['Доступность', 'Работает с телефона, не требует установки и занимает минуты.']
    ];
    return '<div class="hero"><div class="scene-wrap">' + V.scene() + '</div>' +
      '<div class="wrap hero-in"><div class="hero-copy">' +
      '<p class="eyebrow eyebrow--light">Диагностика · Сопровождение · Развитие</p>' +
      '<h1 class="hero-h">Забота о психологическом благополучии — <em class="hero-em">вовремя</em></h1>' +
      '<p class="hero-sub">Цифровая экосистема для диагностики, психологического сопровождения и развития жизнестойкости личности.</p>' +
      '<div class="hero-cta"><a class="btn btn-light btn-lg" href="#enter" data-go="enter">Начать ' + icon('arrow') + '</a>' +
      '<a class="btn btn-ghost-light btn-lg" href="#about" data-go="about">О платформе</a></div></div>' +
      '<p class="hero-hand" aria-hidden="true">Видеть сигналы.<br>Находить решения.</p></div>' +
      '<div class="hero-scroll" aria-hidden="true"><span></span></div></div>' +

      '<section class="sheet"><div class="wrap"><div class="dirs">' + dirs.map(([ic, t, d]) => '<div class="dir"><span class="dir-ic">' + icon(ic) + '</span><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div></div></section>' +

      '<section class="sec"><div class="wrap split">' +
      '<div class="split-main"><p class="eyebrow">Об экосистеме</p><h2 class="h2">Свет, который помогает вовремя заметить и поддержать</h2>' +
      '<p class="lead">«МАЯК» объединяет диагностику психологического благополучия студентов, работу психолога с результатами и практические инструменты для всех участников образовательной среды.</p>' +
      '<p class="muted">Студент или преподаватель проходит первичную оценку и получает бережное пояснение и траекторию поддержки. Психолог видит обезличенные результаты, динамику и статистику. Преподаватели и сотрудники получают понятные ориентиры: как заметить тревожные изменения, как начать разговор и куда направить студента.</p></div>' +
      '<div class="facts">' + [['4', 'связанных кабинета'], ['15', 'вопросов первичной оценки'], [String(M.TECH.length), 'техник самопомощи'], ['4', 'интерактивные лекции']].map(([n, l]) => '<div class="fact"><span class="fact-n">' + n + '</span><span class="fact-l">' + l + '</span></div>').join('') + '</div>' +
      '</div></section>' +

      '<section class="sec sec--deep"><div class="wrap"><p class="eyebrow eyebrow--light">Актуальность</p><h2 class="h2 h2--light">Почему важно замечать раньше</h2>' +
      '<p class="lead lead--light">Деструктивное поведение редко появляется внезапно. Чаще ему предшествует длительное истощение, отстранение и потеря ощущения собственной эффективности — изменения, которые можно заметить.</p>' +
      '<div class="path">' + M.EMP.path.map(([t, d], i) => '<div class="path-step"><span class="path-n">' + (i + 1) + '</span><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div>' +
      '<div class="issues">' + [['Нагрузка', 'Сессии, дедлайны и многозадачность без пауз на восстановление.'], ['Адаптация', 'Переезд, новая среда и отрыв от привычного круга поддержки.'], ['Стигма', 'Страх осуждения мешает вовремя обратиться за помощью.']].map(([t, d]) => '<div class="issue"><h4>' + t + '</h4><p>' + d + '</p></div>').join('') + '</div>' +
      '</div></section>' +

      '<section class="sec" id="sec-features"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">Возможности</p><h2 class="h2">Что умеет платформа</h2></div><a class="link-arrow" href="#enter" data-go="enter">Попробовать ' + icon('arrow') + '</a></div>' +
      '<div class="feats">' + feats.map(([ic, t, d]) => '<article class="feat"><span class="feat-ic">' + icon(ic) + '</span><h3>' + t + '</h3><p>' + d + '</p></article>').join('') + '</div></div></section>' +

      '<section class="sec sec--mist" id="sec-audience"><div class="wrap"><p class="eyebrow">Для кого</p><h2 class="h2">Четыре участника одной экосистемы</h2>' +
      '<div class="roles3 roles3--4">' + roles.map(([ic, t, d, r]) => '<a class="role3 role3--' + r + '" href="#enter" data-go="enter-' + r + '"><span class="role3-ic">' + icon(ic) + '</span><h3>' + t + '</h3><p>' + d + '</p><span class="role3-go">Открыть кабинет ' + icon('arrow') + '</span></a>').join('') + '</div>' +
      V.schema() + '</div></section>' +

      '<section class="sec"><div class="wrap"><p class="eyebrow">Преимущества</p><h2 class="h2">Почему «МАЯК»</h2>' +
      '<div class="adv">' + adv.map(([t, d]) => '<div class="adv-i"><span class="adv-ic">' + icon('check') + '</span><div><h3>' + t + '</h3><p>' + d + '</p></div></div>').join('') + '</div></div></section>' +

      '<section class="sec sec--sand"><div class="wrap split split--rev">' +
      '<div class="split-main"><p class="eyebrow">Психологическая жизнестойкость</p><h2 class="h2">Устойчивость, которую можно развивать</h2>' +
      '<p class="lead">' + esc(M.EMP.resilience.text) + '</p>' +
      '<p class="muted">Платформа поддерживает её развитие через техники самопомощи и тренинги программы. Диагностика платформы при этом не измеряет жизнестойкость напрямую и не ставит диагнозов — это скрининговый ориентир для своевременной поддержки.</p></div>' +
      '<div class="hardy">' + M.EMP.resilience.parts.map(([t, d], i) => '<div class="hardy-i hardy-' + (i + 1) + '"><h3>' + t + '</h3><p>' + d + '</p></div>').join('') + '</div>' +
      '</div></section>' +

      '<section class="cta"><div class="wrap cta-in"><div><h2 class="h2 h2--light">Посмотрите экосистему в работе</h2><p class="lead lead--light">Пройдите опросник от лица студента, а затем откройте кабинет психолога и найдите свой результат в статистике.</p></div>' +
      '<a class="btn btn-light btn-lg" href="#enter" data-go="enter">Перейти к демонстрации ' + icon('arrow') + '</a></div></section>' +

      '<section class="sec" id="sec-contacts"><div class="wrap contacts"><div><p class="eyebrow">Контакты</p><h2 class="h2">Психологическая служба</h2><p class="muted">Если вам или студенту нужна поддержка, обратитесь в психологическую службу университета. При непосредственной угрозе жизни и здоровью звоните 112.</p></div>' +
      '<div class="contact-cards"><div class="ccard"><span class="ccard-ic">' + icon('phone') + '</span><div><span class="ccard-l">Телефон психологической службы</span><span class="ccard-v sel">' + M.SUPPORT_PHONE + '</span></div></div>' +
      '<div class="ccard"><span class="ccard-ic">' + icon('calendar') + '</span><div><span class="ccard-l">Запись на консультацию</span><a class="ccard-v" href="#s-support" data-go="s-support">В кабинете студента</a></div></div>' +
      '<div class="ccard"><span class="ccard-ic">' + icon('alert') + '</span><div><span class="ccard-l">Экстренная помощь</span><span class="ccard-v sel">112</span></div></div></div></div></section>';
  };

  V.about = function () {
    const W = M.WHO5;
    return '<div class="page-hero"><div class="wrap"><p class="eyebrow eyebrow--light">О платформе</p><h1 class="ph-title">Дипломный проект</h1>' +
      '<p class="diploma">«Система развития психологической жизнестойкости личности средствами цифровой платформы „МАЯК“ как условие профилактики деструктивного поведения у студентов»</p></div></div>' +
      '<section class="sec"><div class="wrap split">' +
      '<div class="split-main"><p class="eyebrow">Замысел</p><h2 class="h2">Цифровая среда, связывающая диагностику, сопровождение и развитие</h2>' +
      '<p class="lead">Платформа «МАЯК» — прототип цифровой психологической экосистемы вуза. Она помогает своевременно замечать снижение психологического благополучия студентов, передавать результаты специалисту и предлагать практические инструменты развития жизнестойкости.</p>' +
      '<ul class="ticks"><li>Диагностика по этапам: первичный скрининг, уточняющие модули, ресурсный профиль.</li><li>Сопровождение: статусы, комментарии, рекомендации, динамика.</li><li>Профилактика: информационно-практический кабинет сотрудника.</li><li>Развитие: техники самопомощи и тренинги программы.</li></ul></div>' +
      '<figure class="about-logo"><img src="logo.jpg" alt="Логотип МАЯК: маяк на скале в круге, надпись «Маяк. Видеть сигналы. Находить решения.»" width="360" height="360"></figure></div></section>' +

      '<section class="sec sec--mist"><div class="wrap"><p class="eyebrow">Структура программы</p><h2 class="h2">Четыре блока профилактики</h2>' +
      '<p class="muted maxw">Программа «Методические рекомендации по профилактике деструктивного поведения и развитию жизнестойкости личности студентов» выстроена как последовательность: от базового дефицита ресурса к критическим маркерам.</p>' +
      '<div class="blocks">' + M.BLOCKS.map((b) => {
        const tr = M.TRAININGS.find((t) => t.id === b.training);
        return '<article class="blk"><div class="blk-top"><span class="blk-n">Блок ' + b.n + '</span><h3>' + esc(b.title) + '</h3></div><p class="blk-full">' + esc(b.full) + '</p>' +
          '<h4>Диагностические маркеры</h4><ul>' + b.markers.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul>' +
          '<h4>Техники самопомощи</h4><ul>' + M.TECH.filter((t) => t.block === b.n).map((t) => '<li>' + esc(t.title) + '</li>').join('') + '</ul>' +
          '<h4>Тренинг</h4><p class="blk-tr">«' + esc(tr.title) + '»</p></article>';
      }).join('') + '</div></div></section>' +

      '<section class="sec"><div class="wrap"><p class="eyebrow">Взаимодействие</p><h2 class="h2">Как связаны участники</h2>' + V.schema() + '</div></section>' +

      '<section class="sec sec--sand"><div class="wrap split">' +
      '<div class="split-main"><p class="eyebrow">Диагностика</p><h2 class="h2">Последовательное углубление, а не тест «на всё сразу»</h2>' +
      '<p class="lead">Первичная оценка из 15 вопросов — самочувствие и ощущение напряжения. По её результатам адаптивная воронка подключает только нужные блоки: истощение, дистанцирование, снижение эффективности; блок о способах справляться с трудностями работает параллельно. Затем — ресурсный профиль и индивидуальная траектория поддержки.</p>' +
      '<p class="muted">Это профилактический скрининг, а не постановка диагнозов. Пользователь видит нейтральные названия и бережные пояснения; официальные названия методик, шкалы и правила интерпретации доступны только психологу службы.</p></div>' +
      '<div class="cite"><h4>Этапы</h4><p>1. Первичная оценка: самочувствие и ощущение напряжения (15 вопросов).</p><p>2. Четыре блока по сигналам: запас сил, взаимодействие с окружающими, уверенность в своих силах; блок о способах справляться с трудностями — параллельно для всех.</p><p>3. Библиотека психологических ресурсов: подключается адаптивно.</p><p>4. Индивидуальная траектория: техники, лекции, приглашение к специалисту.</p></div></div></section>' +

      '<section class="sec"><div class="wrap demo-note"><span class="demo-ic">' + icon('info') + '</span><div><h3>О демонстрационных данных</h3>' +
      '<p>В прототипе заранее размещены синтетические обезличенные пользователи: ' + U.POP.student + ' студентов и ' + U.POP.teacher + ' преподавателей с повторными прохождениями, рекомендациями и историей выполнения техник. Это сгенерированные данные для показа возможностей, а не результаты реального исследования.</p>' +
      '<p>Каждый посетитель работает в своей демо-сессии: его прохождения, комментарии и записи сохраняются в его браузере и не видны другим посетителям. Сессию можно сбросить на странице входа.</p></div></div></section>';
  };

  V.enter = function () {
    const roles = [
      { r: 'student', ic: 'grad', t: 'Студент', d: 'Кабинет студента', li: ['Психологическое самочувствие', 'Прохождение диагностики', 'Рекомендации', 'Техники самопомощи', 'Участие в тренингах'] },
      { r: 'employee', ic: 'users', t: 'Преподаватель / сотрудник', d: 'Информационно-практический кабинет', li: ['Собственная диагностика и профиль', 'Признаки неблагополучия студентов', 'Рекомендации по взаимодействию', 'Лекции и техники самопомощи', 'Тренинги и психологическая поддержка'] },
      { r: 'psych', ic: 'psy', t: 'Психолог', d: 'Рабочее место специалиста', li: ['Студенты и преподаватели', 'Индивидуальные профили и методики', 'Статистика и динамика', 'Контроль выполнения техник', 'Рекомендации и сопровождение'] },
      { r: 'admin', ic: 'chart', t: 'Сотрудник администрации', d: 'Аналитика университета', li: ['Охват и вовлечённость', 'Агрегированные показатели', 'Динамика по периодам', 'Лекции и техники', 'Только обезличенные данные'] }
    ];
    const st = U.S.state;
    return '<div class="enter"><div class="enter-bg">' + V.scene() + '</div><div class="wrap enter-in">' +
      '<div class="enter-head"><p class="eyebrow eyebrow--light">Вход в экосистему</p><h1 class="enter-h">Выберите роль</h1><p class="lead lead--light">Регистрация не нужна. Каждая роль открывает свой демонстрационный кабинет.</p></div>' +
      '<div class="role-cards">' + roles.map((x) => '<button class="rc rc--' + x.r + '" data-go="enter-' + x.r + '"><span class="rc-ic">' + icon(x.ic) + '</span><span class="rc-d">' + x.d + '</span><span class="rc-t">' + x.t + '</span><ul>' + x.li.map((l) => '<li>' + icon('check') + l + '</li>').join('') + '</ul><span class="rc-go">Войти ' + icon('arrow') + '</span></button>').join('') + '</div>' +
      '<div class="guide"><div class="guide-h"><h2>Сценарий демонстрации</h2><span class="chip chip--glass">' + icon('lock') + ' Демо-сессия ' + esc(st.session) + '</span></div>' +
      '<ol class="guide-steps"><li><b>Студент</b> → «Диагностика» → пройдите первичную оценку (15 вопросов), блок о способах справляться и предложенные модули.</li><li>Откройте «Мои результаты» и технику из траектории: начните и завершите её.</li><li>Откройте кабинет <b>психолога</b> → «Пользователи» → ' + esc(st.me) + ': основания профиля, методики, маршрут, уведомления. В списке есть 9 демо-сценариев (STUDENT-028…036).</li><li>Кабинет <b>администрации</b>: агрегированная аналитика без персональных данных.</li></ol>' +
      '<div class="guide-f"><p>Ваши действия сохраняются в этом браузере и не смешиваются с сессиями других посетителей' + (U.S.persistent() ? '' : ' (хранилище браузера недоступно — данные сохранятся до перезагрузки страницы)') + '.</p>' +
      '<button class="btn btn-ghost-light btn-sm" data-act="reset-ask">' + icon('reset') + ' Сбросить демо-сессию</button></div></div>' +
      '</div></div>';
  };
})();
