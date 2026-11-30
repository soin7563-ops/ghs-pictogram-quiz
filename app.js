(() => {
  'use strict';

  const D = window.GHS_DATA;
  const app = document.getElementById('app');

  if (!D || !Array.isArray(D.pictograms) || !Array.isArray(D.hazards)) {
    app.textContent = '데이터 파일(data.js)을 불러오지 못했어요.';
    return;
  }

  const STORE_KEY = 'ghs-pictogram-quiz:v1';
  const ROUND_SIZE = { pic: D.pictograms.length, haz: 10, review: 10 };

  const picByCode = new Map(D.pictograms.map((p) => [p.code, p]));
  const hazById = new Map(D.hazards.map((x) => [x.id, x]));
  const srcById = new Map((D.sources || []).map((s) => [s.id, s]));

  // 데이터 오류는 화면을 망가뜨리기 전에 콘솔에 알린다
  D.hazards.forEach((x) => {
    if (!picByCode.has(x.pictogram)) console.error('알 수 없는 그림문자 코드:', x.id, x.pictogram);
  });

  /* ---------- 기록 저장 (이 브라우저에만 저장, 실패해도 앱은 동작) ---------- */
  const store = loadStore();

  function loadStore() {
    const empty = { best: {}, wrong: {} };
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const s = raw ? JSON.parse(raw) : null;
      if (!s || typeof s !== 'object') return empty;
      // 저장값이 깨져 있어도 화면에 undefined가 나오지 않도록 숫자만 남긴다
      const best = {};
      if (s.best && typeof s.best === 'object') {
        for (const [m, b] of Object.entries(s.best)) {
          if (b && Number.isFinite(b.score) && Number.isFinite(b.total) && b.total > 0) {
            best[m] = { score: b.score, total: b.total };
          }
        }
      }
      const wrong = {};
      if (s.wrong && typeof s.wrong === 'object') {
        for (const [k, n] of Object.entries(s.wrong)) {
          if (Number.isFinite(n) && n > 0) wrong[k] = n;
        }
      }
      return { best, wrong };
    } catch (e) {
      return empty;
    }
  }

  function saveStore() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch (e) {
      /* 저장할 수 없는 환경(사생활 보호 모드 등): 기록 없이 계속 */
    }
  }

  function isValidKey(k) {
    if (k.startsWith('p:')) return picByCode.has(k.slice(2));
    if (k.startsWith('h:')) return hazById.has(k.slice(2));
    return false;
  }

  function wrongKeys() {
    return Object.keys(store.wrong).filter(isValidKey);
  }

  /* ---------- DOM 도우미 ---------- */
  function h(tag, props, ...kids) {
    const node = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      node.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return node;
  }

  function picImg(code, alt) {
    const p = picByCode.get(code);
    return h('img', {
      class: 'pic',
      src: p.file,
      alt: alt == null ? `${p.code} ${p.name}` : alt,
      width: 160,
      height: 160,
      draggable: 'false',
    });
  }

  function tile(code, extraClass, alt) {
    return h('span', { class: `pic-tile ${extraClass || ''}`.trim() }, picImg(code, alt));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // 화면이 바뀐 직후의 마우스·터치 클릭은 무시한다. 버튼을 두 번 누르면 두 번째 클릭이
  // 새 화면의 버튼(보기, '한 번 더' 등) 위에 떨어지기 때문이다. (Windows 기본 더블클릭 간격 500ms)
  // 키보드로 누른 클릭은 e.detail이 0이라 막지 않는다.
  const CLICK_GUARD_MS = 500;
  let shownAt = 0;
  app.addEventListener('click', (e) => {
    if (e.detail > 0 && performance.now() - shownAt < CLICK_GUARD_MS) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  function show(...nodes) {
    shownAt = performance.now();
    app.replaceChildren(...nodes);
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  function srcLabel(id, ref) {
    const s = srcById.get(id);
    if (!s) return '';
    return ref ? `${s.short} ${ref}` : s.short;
  }

  // “따옴표로 감싼 말” 뒤에 받침에 맞는 조사(은/는, 을/를)를 붙인다
  function quoted(word, withFinal, withoutFinal) {
    const ch = word.charCodeAt(word.length - 1);
    const hasFinal = ch >= 0xac00 && ch <= 0xd7a3 && (ch - 0xac00) % 28 !== 0;
    return `“${word}”${hasFinal ? withFinal : withoutFinal}`;
  }

  function signalText(x) {
    return x.signal === '없음' ? '신호어 없음' : `신호어 「${x.signal}」`;
  }

  /* ---------- 문제 만들기 ---------- */
  function distractors(correct) {
    return shuffle(D.pictograms.map((p) => p.code).filter((c) => c !== correct)).slice(0, 3);
  }

  function makeQuestion(key) {
    if (key.startsWith('p:')) {
      const code = key.slice(2);
      return { key, type: 'pic', answer: code, choices: shuffle([code, ...distractors(code)]) };
    }
    const hz = hazById.get(key.slice(2));
    return {
      key,
      type: 'haz',
      hazard: hz,
      answer: hz.pictogram,
      choices: shuffle([hz.pictogram, ...distractors(hz.pictogram)]),
    };
  }

  // 분류 문제는 건강 유해성 그림(GHS08)처럼 분류가 많은 그림에 몰리지 않도록
  // 그림문자별로 돌아가며 하나씩 뽑는다.
  function pickHazardKeys(n) {
    const byPic = new Map();
    for (const x of shuffle(D.hazards)) {
      if (!byPic.has(x.pictogram)) byPic.set(x.pictogram, []);
      byPic.get(x.pictogram).push('h:' + x.id);
    }
    const queues = shuffle([...byPic.values()]);
    const out = [];
    while (out.length < n && queues.some((q) => q.length)) {
      for (const q of queues) {
        if (out.length >= n) break;
        if (q.length) out.push(q.shift());
      }
    }
    return shuffle(out);
  }

  function buildRound(mode) {
    let keys;
    if (mode === 'pic') keys = shuffle(D.pictograms.map((p) => 'p:' + p.code));
    else if (mode === 'haz') keys = pickHazardKeys(ROUND_SIZE.haz);
    else keys = shuffle(wrongKeys());
    return keys.slice(0, ROUND_SIZE[mode]).map(makeQuestion);
  }

  /* ---------- 퀴즈 진행 ---------- */
  let quiz = null;

  function startQuiz(mode) {
    const qs = buildRound(mode);
    if (!qs.length) {
      renderHome();
      return;
    }
    quiz = { mode, qs, i: 0, score: 0, answered: false, log: [] };
    renderQuestion();
  }

  function renderQuestion() {
    const q = quiz.qs[quiz.i];
    const total = quiz.qs.length;
    quiz.answered = false;

    const head = h('div', { class: 'quiz-head' },
      h('button', { class: 'link-btn', type: 'button', 'data-go': 'home' }, '← 처음'),
      h('div', {
        class: 'progress',
        role: 'progressbar',
        'aria-label': '진행률',
        'aria-valuemin': 0,
        'aria-valuemax': total,
        'aria-valuenow': quiz.i,
      }, h('div', { class: 'progress-bar', style: `width:${(quiz.i / total) * 100}%` })),
      h('span', { class: 'quiz-count' }, `${quiz.i + 1} / ${total}`),
      h('span', { class: 'quiz-score' }, `맞힘 ${quiz.score}`));

    const prompt = q.type === 'pic'
      ? h('div', { class: 'prompt' },
        tile(q.answer, 'pic-tile--big', `문제 그림: 빨간 테두리 마름모 안에 ${picByCode.get(q.answer).shape}`),
        h('h1', { class: 'prompt-q', id: 'qtitle' }, '이 그림문자는 어떤 위험을 알릴까요?'))
      : h('div', { class: 'prompt prompt--haz' },
        h('p', { class: 'chip' }, q.hazard.group),
        h('h1', { class: 'prompt-title', id: 'qtitle' }, q.hazard.label),
        h('p', { class: 'prompt-q' }, '이 분류의 경고표지에 들어가는 그림문자는?'));

    const choices = h('div', {
      class: `choices choices--${q.type === 'pic' ? 'text' : 'image'}`,
      role: 'group',
      'aria-labelledby': 'qtitle',
    }, q.choices.map((code, idx) => {
      const p = picByCode.get(code);
      const body = q.type === 'pic'
        ? [h('span', { class: 'choice-text' }, h('strong', null, p.meaning), h('small', null, p.detail))]
        : [tile(code, '', `빨간 테두리 마름모 안에 ${p.shape}`), h('span', { class: 'choice-cap' })];
      return h('button', {
        class: 'choice',
        type: 'button',
        'data-code': code,
        onclick: () => answer(code),
      }, h('span', { class: 'choice-num', 'aria-hidden': 'true' }, String(idx + 1)), body);
    }));

    const feedback = h('div', { class: 'feedback', id: 'feedback', 'aria-live': 'polite' });
    const nextBtn = h('button', {
      class: 'btn btn--primary next-btn',
      type: 'button',
      hidden: true,
      onclick: next,
    }, quiz.i + 1 < total ? '다음 문제 →' : '결과 보기 →');

    show(h('section', { class: 'quiz' }, head, prompt, choices, feedback, nextBtn));
  }

  function answer(code) {
    if (!quiz || quiz.answered) return;
    quiz.answered = true;

    const q = quiz.qs[quiz.i];
    const ok = code === q.answer;
    if (ok) {
      quiz.score += 1;
      delete store.wrong[q.key];
    } else {
      store.wrong[q.key] = (store.wrong[q.key] || 0) + 1;
    }
    saveStore();
    quiz.log.push({ q, picked: code, ok });

    app.querySelectorAll('.choice').forEach((btn) => {
      const c = btn.dataset.code;
      btn.disabled = true;
      if (c === q.answer) btn.classList.add('is-correct');
      else if (c === code) btn.classList.add('is-wrong');
      else btn.classList.add('is-dim');
      const cap = btn.querySelector('.choice-cap');
      if (cap) cap.textContent = `${c} · ${picByCode.get(c).name}`;
    });

    app.querySelector('.quiz-score').textContent = `맞힘 ${quiz.score}`;

    const fb = app.querySelector('#feedback');
    fb.classList.add(ok ? 'is-ok' : 'is-bad');
    fb.replaceChildren(...explain(q, ok, code));

    const nb = app.querySelector('.next-btn');
    nb.hidden = false;
    nb.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function explain(q, ok, picked) {
    const p = picByCode.get(q.answer);
    const answerText = q.type === 'pic' ? `“${p.meaning}”` : `${p.code} ${p.name}`;
    const nodes = [h('p', { class: 'verdict' }, ok ? '정답이에요!' : `아쉬워요. 정답은 ${answerText}`)];

    if (!ok) {
      const w = picByCode.get(picked);
      nodes.push(h('p', { class: 'picked' },
        q.type === 'pic'
          ? `고른 ${quoted(w.meaning, '은', '는')} ${w.code} ${w.name} 그림이에요.`
          : `고른 ${w.code} ${w.name} 그림은 ${quoted(w.meaning, '을', '를')} 뜻해요.`));
    }

    nodes.push(h('div', { class: 'explain' },
      tile(p.code, 'pic-tile--sm', ''),
      h('div', { class: 'explain-body' },
        h('p', { class: 'explain-title' }, `${p.code} · ${p.name} `, h('span', { class: 'en' }, p.en)),
        h('p', { class: 'explain-meaning' }, `${p.meaning} · ${p.detail}`),
        q.type === 'haz'
          ? h('p', { class: 'explain-line' },
            `${q.hazard.label} → 그림문자 ${p.code}, ${signalText(q.hazard)}`)
          : null,
        q.type === 'haz' && q.hazard.note ? h('p', { class: 'muted' }, q.hazard.note) : null,
        h('p', { class: 'explain-sub' }, '이 그림문자가 붙는 분류'),
        h('ul', { class: 'class-list' }, p.classes.map((c) => h('li', null, c))),
        h('p', { class: 'explain-src' }, `기준: ${q.type === 'haz' ? srcLabel(q.hazard.src, q.hazard.ref) : srcLabel(p.src)}`))));

    return nodes;
  }

  function next() {
    if (!quiz || !quiz.answered) return;
    quiz.i += 1;
    if (quiz.i >= quiz.qs.length) renderResult();
    else renderQuestion();
  }

  /* ---------- 결과 ---------- */
  function renderResult() {
    const { mode, score, qs, log } = quiz;
    const total = qs.length;

    if (mode !== 'review') {
      const prev = store.best[mode];
      if (!prev || score / total > prev.score / prev.total) {
        store.best[mode] = { score, total };
        saveStore();
      }
    }

    const wrongCount = log.filter((x) => !x.ok).length;
    const msg = score === total
      ? '전부 맞혔어요!'
      : score >= Math.ceil(total * 0.7)
        ? '잘했어요. 틀린 문제는 오답 노트에 모아 뒀어요.'
        : '도감에서 그림을 한 번 훑어보고 다시 도전해 봐요.';

    const list = h('ul', { class: 'review-list' }, log.map(({ q, picked, ok }) => {
      const p = picByCode.get(q.answer);
      const title = q.type === 'pic' ? `${p.code} ${p.name}` : q.hazard.label;
      const sub = q.type === 'pic'
        ? p.meaning
        : `정답 ${p.code} ${p.name} · ${signalText(q.hazard)}`;
      return h('li', { class: 'review-item' },
        tile(q.answer, '', ''),
        h('p', { class: 'review-text' }, title, h('span', null, ok ? sub : `${sub} (고른 답 ${picked})`)),
        h('span', { class: `mark ${ok ? 'mark--ok' : 'mark--bad'}` }, ok ? '맞힘' : '틀림'));
    }));

    const again = mode === 'review' ? '오답 다시 풀기' : '한 번 더';
    show(h('section', { class: 'result' },
      h('div', { class: 'result-card' },
        h('h1', { class: 'chip' }, `${MODES[mode].title} 결과`),
        h('p', { class: 'result-score' }, String(score), h('small', null, ` / ${total}`)),
        h('p', { class: 'result-msg' }, msg),
        h('div', { class: 'btn-row', style: 'justify-content:center' },
          (mode !== 'review' || wrongKeys().length)
            ? h('button', { class: 'btn btn--primary', type: 'button', onclick: () => startQuiz(mode) }, again)
            : null,
          mode !== 'review' && wrongCount
            ? h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => startQuiz('review') }, `오답 노트 풀기 (${wrongKeys().length})`)
            : null,
          h('button', { class: 'btn btn--ghost', type: 'button', 'data-go': 'home' }, '처음으로'))),
      list));
  }

  /* ---------- 처음 화면 ---------- */
  const MODES = {
    pic: {
      tag: '기본',
      title: '그림 보고 뜻 맞히기',
      desc: '그림문자 9종을 하나씩 보고, 어떤 위험을 알리는지 고르세요.',
    },
    haz: {
      tag: '심화',
      title: '분류 보고 그림 고르기',
      desc: '「발암성 구분 1A」처럼 SDS에 적힌 분류를 보고 맞는 그림문자를 고르세요.',
    },
    review: {
      tag: '복습',
      title: '오답 노트',
      desc: '틀린 문제만 다시 풀어요. 맞히면 노트에서 빠져요.',
    },
  };

  function bestText(mode) {
    const b = store.best[mode];
    return b ? `최고 기록 ${b.score} / ${b.total}` : '아직 기록 없음';
  }

  function modeCard(mode, meta, disabled, main) {
    const m = MODES[mode];
    return h('button', {
      class: `mode-card${main ? ' mode-card--main' : ''}`,
      type: 'button',
      disabled,
      onclick: () => startQuiz(mode),
    },
      h('span', { class: 'mode-tag' }, m.tag),
      h('span', { class: 'mode-title' }, m.title),
      h('span', { class: 'mode-desc' }, m.desc),
      h('span', { class: 'mode-meta' }, meta));
  }

  function renderHome() {
    quiz = null;
    const wc = wrongKeys().length;
    show(h('section', { class: 'home' },
      h('div', { class: 'hero' },
        h('div', { class: 'hero-pics', 'aria-hidden': 'true' },
          D.pictograms.map((p) => h('img', { class: 'hero-pic', src: p.file, alt: '', width: 54, height: 54 }))),
        h('h1', null, '화학물질 경고표지, 그림만 보고 읽을 수 있나요?'),
        h('p', { class: 'lead' },
          '시약병 라벨과 SDS(물질안전보건자료)에 들어가는 GHS 그림문자 9종을 퀴즈로 익혀요. ',
          '정답과 해설은 고용노동부 고시의 경고표지 기준을 따라요.')),
      h('div', { class: 'modes' },
        modeCard('pic', bestText('pic'), false, true),
        modeCard('haz', bestText('haz'), false, true),
        modeCard('review', wc ? `틀린 문제 ${wc}개` : '아직 틀린 문제가 없어요', wc === 0, false),
        h('button', { class: 'mode-card', type: 'button', 'data-go': 'gallery' },
          h('span', { class: 'mode-tag' }, '참고'),
          h('span', { class: 'mode-title' }, '그림문자 도감'),
          h('span', { class: 'mode-desc' }, '9종의 이름과 붙는 분류를 한눈에 봐요.'),
          h('span', { class: 'mode-meta' }, '퀴즈 전에 훑어보기')))));
  }

  /* ---------- 도감 ---------- */
  function renderGallery() {
    quiz = null;
    show(h('section', { class: 'gallery' },
      h('div', { class: 'page-head' }, h('h1', null, '그림문자 도감')),
      h('p', { class: 'lead' }, '카드를 누르면 그 그림문자가 붙는 분류와 신호어를 볼 수 있어요.'),
      h('div', { class: 'gallery-grid' }, D.pictograms.map((p) => {
        const hz = D.hazards.filter((x) => x.pictogram === p.code);
        return h('details', { class: 'g-card' },
          h('summary', null,
            tile(p.code),
            h('span', { class: 'g-code' }, p.code),
            h('span', { class: 'g-name' }, p.name),
            h('span', { class: 'en' }, p.en),
            h('span', { class: 'g-meaning' }, p.meaning)),
          h('div', { class: 'g-body' },
            h('p', { class: 'explain-sub' }, '붙는 분류'),
            h('ul', { class: 'class-list' }, p.classes.map((c) => h('li', null, c))),
            hz.length
              ? [
                h('p', { class: 'explain-sub' }, '퀴즈에 나오는 분류 → 신호어'),
                h('ul', { class: 'class-list' }, hz.map((x) => h('li', null, `${x.label} → ${signalText(x)}`))),
              ]
              : null));
      }))));
  }

  /* ---------- 출처 ---------- */
  function renderSources() {
    quiz = null;
    show(h('section', { class: 'sources' },
      h('div', { class: 'page-head' }, h('h1', null, '출처와 라이선스')),
      h('ul', { class: 'src-list' }, (D.sources || []).map((s) => h('li', null,
        h('p', { class: 'src-title' }, s.title),
        s.meta ? h('p', { class: 'src-meta' }, s.meta) : null,
        s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.url) : null,
        s.note ? h('p', { class: 'src-note' }, s.note) : null))),
      h('p', { class: 'muted' },
        '이 앱은 학습용이에요. 실제 경고표지 작성이나 안전 판단은 고시 원문과 해당 물질의 SDS를 따르세요.')));
  }

  /* ---------- 이동과 키보드 ---------- */
  const ROUTES = { home: renderHome, gallery: renderGallery, sources: renderSources };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go]');
    if (!t) return;
    const go = ROUTES[t.dataset.go];
    if (!go) return;
    const inProgress = quiz && app.querySelector('.quiz') && (quiz.i > 0 || quiz.answered);
    if (inProgress && !window.confirm('퀴즈를 그만두고 이동할까요? (틀린 문제는 오답 노트에 남아요)')) return;
    go();
  });

  document.addEventListener('keydown', (e) => {
    if (!quiz || e.altKey || e.ctrlKey || e.metaKey || !app.querySelector('.quiz')) return;
    if (!quiz.answered && /^[1-4]$/.test(e.key)) {
      const btn = app.querySelectorAll('.choice')[Number(e.key) - 1];
      if (btn) {
        e.preventDefault();
        btn.click();
      }
    } else if (quiz.answered && e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      next();
    }
  });

  renderHome();
})();
