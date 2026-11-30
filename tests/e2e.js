// GHS 그림문자 퀴즈 자동 점검 (E2E)
//
// 실제 Chrome을 스크립트로 조작해 앱을 끝까지 풀어 보고 화면 동작을 확인한다.
// 데이터 값(그림문자·신호어·절 번호) 자체가 맞는지는 이 점검이 아니라 고시 원문 대조로 확인한다.
//
// 준비: npm install  (playwright-core 설치, PC에 Chrome이 깔려 있어야 함)
// 실행: 앱 폴더에서 python -m http.server 8000 으로 서버를 띄운 뒤
//       npm test -- http://localhost:8000/
// 화면 캡처는 tests/shots/ 에 저장된다(저장소에는 올리지 않음).

const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:8000/';
const SHOTS = process.argv[3] || path.join(__dirname, 'shots');
// 앱은 화면이 바뀐 뒤 500ms 안의 마우스 클릭을 무시한다(두 번 클릭 방지). 점검은 그보다 조금 기다렸다 누른다.
const GUARD_WAIT = 550;
const STORE_KEY = 'ghs-pictogram-quiz:v1';
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail: detail || '' });
}

const readStore = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}'), STORE_KEY);
// 화면이 바뀐 뒤 앱 안의 요소를 마우스로 누른다
const tap = async (p, selector) => { await p.waitForTimeout(GUARD_WAIT); await p.click(selector); };
// 받침 유무 (조사 확인용)
const hasFinal = (w) => { const c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0; };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const errors = [];
  const dialogs = [];
  const watch = (p, tag) => {
    p.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag} console: ${m.text()}`); });
    p.on('pageerror', (e) => errors.push(`${tag} pageerror: ${e.message}`));
    p.on('requestfailed', (r) => errors.push(`${tag} requestfailed: ${r.url()}`));
    p.on('response', (r) => { if (r.status() >= 400) errors.push(`${tag} http ${r.status()}: ${r.url()}`); });
    p.on('dialog', (d) => { dialogs.push(`${tag}: ${d.message()}`); d.accept(); });
  };

  /* ---------- 데스크톱, 밝은 테마 ---------- */
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'ko-KR', colorScheme: 'light' });
  const page = await ctx.newPage();
  watch(page, 'desktop');

  await page.goto(BASE, { waitUntil: 'networkidle' });
  const data = await page.evaluate(() => window.GHS_DATA);
  const pic = (code) => data.pictograms.find((p) => p.code === code);
  check('데이터 로드 (그림 9, 분류 40)', data && data.pictograms.length === 9 && data.hazards.length === 40,
    `pictograms=${data && data.pictograms.length}, hazards=${data && data.hazards.length}`);
  check('데이터: 모든 분류의 그림문자 코드가 존재', data.hazards.every((x) => !!pic(x.pictogram)));
  check('데이터: 분류 이름 중복 없음', new Set(data.hazards.map((x) => x.label)).size === data.hazards.length);
  check('데이터: 모든 그림에 shape/meaning/detail', data.pictograms.every((p) => p.shape && p.meaning && p.detail));

  const broken = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src));
  check('처음 화면 이미지 9개 로드', broken.length === 0, broken.join(', '));
  await page.screenshot({ path: path.join(SHOTS, '01_home.png'), fullPage: true });

  /* ---------- 퀴즈 1: 그림 보고 뜻 맞히기 (첫 문제만 일부러 틀림, 키보드로 답함) ---------- */
  await tap(page, 'text=그림 보고 뜻 맞히기');
  check('답하기 전 "다음 문제" 버튼 숨김', await page.$eval('.next-btn', (b) => getComputedStyle(b).display === 'none'));
  const seen = [];
  for (let i = 0; ; i++) {
    const src = await page.$eval('.prompt .pic', (img) => img.getAttribute('src'));
    const code = data.pictograms.find((p) => p.file === src).code;
    seen.push(code);
    // 퀴즈 1에는 9종이 모두 나오므로 모든 그림의 대체텍스트를 빠짐없이 확인할 수 있다
    const qAlt = await page.$eval('.prompt .pic', (img) => img.alt);
    check(`퀴즈1 Q${i + 1} 문제 그림 대체텍스트`,
      qAlt === `문제 그림: 빨간 테두리 마름모 안에 ${pic(code).shape}` && !/undefined/.test(qAlt), qAlt);
    const codes = await page.$$eval('.choice', (bs) => bs.map((b) => b.dataset.code));
    check(`퀴즈1 Q${i + 1} 보기 4개·중복 없음·정답 포함`, codes.length === 4 && new Set(codes).size === 4 && codes.includes(code), codes.join(','));
    if (i === 0) await page.screenshot({ path: path.join(SHOTS, '02_pic_question.png'), fullPage: true });

    const pick = i === 0 ? codes.find((c) => c !== code) : code;
    // 키보드(1~4)는 새 문제가 뜨자마자 눌러도 바로 받아야 한다
    const key = String(codes.indexOf(pick) + 1);
    await page.keyboard.press(key);
    let verdictEl = await page.waitForSelector('.verdict', { timeout: 1500 }).catch(() => null);
    check(`퀴즈1 Q${i + 1} 키보드 즉시 입력이 받아짐`, !!verdictEl, '숫자키를 눌렀는데 채점되지 않음');
    if (!verdictEl) {
      // 점검을 이어 가기 위해 잠시 기다렸다가 다시 누른다
      await page.waitForTimeout(GUARD_WAIT);
      await page.keyboard.press(key);
      verdictEl = await page.waitForSelector('.verdict', { timeout: 5000 });
    }
    const verdict = await verdictEl.textContent();
    check(`퀴즈1 Q${i + 1} 채점`, i === 0 ? verdict.includes('아쉬워요') : verdict.includes('정답이에요'), verdict);
    if (i === 0) {
      const w = pic(pick);
      const expectPicked = `고른 “${w.meaning}”${hasFinal(w.meaning) ? '은' : '는'} ${w.code} ${w.name} 그림이에요.`;
      const picked = (await page.textContent('.picked')).trim();
      check('퀴즈1 오답 문장(고른 답 설명·조사)', picked === expectPicked, `${picked} ≠ ${expectPicked}`);
      await page.screenshot({ path: path.join(SHOTS, '03_pic_feedback_wrong.png'), fullPage: true });
    }
    const last = (await page.textContent('.next-btn')).includes('결과');
    await page.keyboard.press('Enter');
    if (last) break;
  }
  check('퀴즈1: 9종이 한 번씩 나옴', seen.length === 9 && new Set(seen).size === 9, seen.join(','));
  const score1 = await page.textContent('.result-score');
  check('퀴즈1 결과 8/9', score1.replace(/\s/g, '') === '8/9', score1);
  check('결과 화면 h1 있음', (await page.$$('h1')).length === 1);
  await page.screenshot({ path: path.join(SHOTS, '04_result.png'), fullPage: true });

  /* ---------- 오답 노트 ---------- */
  await tap(page, 'text=처음으로');
  const reviewMeta = await page.textContent('.mode-card:nth-child(3) .mode-meta');
  check('오답 노트에 1개', reviewMeta.includes('1개'), reviewMeta);
  await tap(page, '.mode-card:nth-child(3)');
  const rsrc = await page.$eval('.prompt .pic', (img) => img.getAttribute('src'));
  check('오답 노트 문제 = 틀린 그림', rsrc === pic(seen[0]).file, rsrc);
  await tap(page, `.choice[data-code="${seen[0]}"]`);
  await page.click('.next-btn');
  await tap(page, 'text=처음으로');
  check('맞히면 오답 노트에서 빠짐', await page.$eval('.mode-card:nth-child(3)', (b) => b.disabled));

  /* ---------- 퀴즈 2: 분류 보고 그림 고르기 (첫 문제만 일부러 틀림, 마우스로 답함) ---------- */
  await tap(page, 'text=분류 보고 그림 고르기');
  const hazSeen = [];
  for (let i = 0; ; i++) {
    await page.waitForTimeout(GUARD_WAIT);
    const label = (await page.textContent('.prompt-title')).trim();
    const hz = data.hazards.find((x) => x.label === label);
    check(`퀴즈2 Q${i + 1} 분류가 데이터에 있음`, !!hz, label);
    hazSeen.push(hz.pictogram);
    const codes = await page.$$eval('.choice', (bs) => bs.map((b) => b.dataset.code));
    if (i === 0) {
      const alts = await page.$$eval('.choice', (bs) => bs.map((b) => ({ code: b.dataset.code, alt: b.querySelector('img').alt })));
      const okAlt = alts.every(({ code, alt }) => alt === `빨간 테두리 마름모 안에 ${pic(code).shape}` && !/undefined/.test(alt));
      check('퀴즈2 그림 보기 대체텍스트 = 데이터의 모양 설명', okAlt, JSON.stringify(alts));
      check('문제 화면 h1 1개', (await page.$$('h1')).length === 1);
      await page.screenshot({ path: path.join(SHOTS, '05_haz_question.png'), fullPage: true });
    }
    const pick = i === 0 ? codes.find((c) => c !== hz.pictogram) : hz.pictogram;
    await page.click(`.choice[data-code="${pick}"]`);
    const verdict = await page.textContent('.verdict');
    check(`퀴즈2 Q${i + 1} 채점`, i === 0 ? verdict.includes('아쉬워요') : verdict.includes('정답이에요'), verdict);
    if (i === 0) {
      const w = pic(pick);
      const expectPicked = `고른 ${w.code} ${w.name} 그림은 “${w.meaning}”${hasFinal(w.meaning) ? '을' : '를'} 뜻해요.`;
      const picked = (await page.textContent('.picked')).trim();
      check('퀴즈2 오답 문장(고른 그림 설명·조사)', picked === expectPicked, `${picked} ≠ ${expectPicked}`);
    }
    const line = await page.textContent('.explain-line');
    const expectSignal = hz.signal === '없음' ? '신호어 없음' : `신호어 「${hz.signal}」`;
    check(`퀴즈2 Q${i + 1} 해설의 그림·신호어`, line.includes(`그림문자 ${hz.pictogram},`) && line.includes(expectSignal), line);
    const srcText = (await page.textContent('.explain-src')).trim();
    check(`퀴즈2 Q${i + 1} 해설의 절 번호(정확히 일치)`, srcText.endsWith(` ${hz.ref}`), srcText);
    if (i === 0) await page.screenshot({ path: path.join(SHOTS, '06_haz_feedback.png'), fullPage: true });
    const last = (await page.textContent('.next-btn')).includes('결과');
    if (!last) {
      await page.click('.next-btn');
      continue;
    }
    // 회귀: '결과 보기'를 두 번 누르면 두 번째 클릭이 결과 화면의 '한 번 더' 위에 떨어진다
    await page.click('.next-btn'); // 이 클릭이 끝나는 시점에 결과 화면이 이미 그려져 있다
    const t0 = Date.now();
    await page.click('.result-card .btn--primary', { force: true });
    const gap = Date.now() - t0;
    check('결과 화면 두 번 클릭 점검의 전제: 간격 500ms 미만', gap < 500, `${gap}ms`);
    check('결과 화면: 두 번 클릭해도 "한 번 더"가 눌리지 않음', !!(await page.$('.result-score')) && !(await page.$('.quiz')));
    break;
  }
  check('퀴즈2: 10문제', hazSeen.length === 10, String(hazSeen.length));
  check('퀴즈2: 그림문자 고르게 출제(5종 이상)', new Set(hazSeen).size >= 5, hazSeen.join(','));

  /* ---------- 도감, 출처 ---------- */
  await page.click('.topnav >> text=도감');
  check('도감 카드 9장', (await page.$$('.g-card')).length === 9);
  await tap(page, '.g-card:nth-child(6) summary');
  check('도감 카드가 열림', await page.$eval('.g-card:nth-child(6)', (d) => d.open));
  await page.screenshot({ path: path.join(SHOTS, '07_gallery.png'), fullPage: true });
  await page.click('.topnav >> text=출처');
  const links = await page.$$eval('.src-list a', (as) => as.map((a) => a.href));
  check('출처 링크 3개', links.length === 3, links.join(' | '));
  await page.screenshot({ path: path.join(SHOTS, '08_sources.png'), fullPage: true });

  /* ---------- 휴대폰 화면, 어두운 테마 ---------- */
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', colorScheme: 'dark', deviceScaleFactor: 2 });
  const mp = await m.newPage();
  watch(mp, 'mobile');
  await mp.goto(BASE, { waitUntil: 'networkidle' });
  const bg = await mp.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const rgb = (bg.match(/\d+/g) || []).slice(0, 3).map(Number);
  check('어두운 테마: 배경이 어두움', rgb.length === 3 && rgb[0] + rgb[1] + rgb[2] < 150, bg);
  check('휴대폰: 가로 넘침 없음(처음)', !(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)));
  await mp.screenshot({ path: path.join(SHOTS, '09_mobile_home_dark.png'), fullPage: true });
  await tap(mp, 'text=분류 보고 그림 고르기');
  check('휴대폰: 가로 넘침 없음(문제)', !(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)));
  await tap(mp, '.choice >> nth=0');
  await mp.screenshot({ path: path.join(SHOTS, '10_mobile_haz_dark.png'), fullPage: true });

  /* ---------- 퀴즈 중 이동하면 확인창이 뜸 ---------- */
  const dialogsBefore = dialogs.length;
  await mp.click('.brand'); // 상단 바는 앱 영역 밖이라 클릭 방지 대상이 아니다
  check('퀴즈 중 이동 시 확인창이 뜸', dialogs.length === dialogsBefore + 1, dialogs.slice(dialogsBefore).join(' | '));
  check('확인 후 처음 화면으로 이동', !!(await mp.$('.home')));

  /* ---------- 회귀: '다음 문제' 두 번 클릭 ---------- */
  await tap(mp, 'text=그림 보고 뜻 맞히기');
  await tap(mp, '.choice >> nth=0');
  const wrongBefore = (await readStore(mp)).wrong || {};
  // 더블클릭의 두 번째 클릭이 새 문제의 보기 위에 떨어지는 상황을 화면 배치와 상관없이 재현한다
  await mp.click('.next-btn'); // 이 클릭이 끝나는 시점에 새 문제가 이미 그려져 있다
  const t1 = Date.now();
  await mp.click('.choice >> nth=0', { force: true });
  const gap2 = Date.now() - t1;
  const after = await mp.evaluate(() => ({
    count: document.querySelector('.quiz-count').textContent.trim(),
    disabled: [...document.querySelectorAll('.choice')].some((b) => b.disabled),
    feedback: document.querySelector('#feedback').textContent,
  }));
  const wrongAfter = (await readStore(mp)).wrong || {};
  check('두 번 클릭 점검의 전제: 간격 500ms 미만', gap2 < 500, `${gap2}ms`);
  check('두 번 클릭해도 새 문제가 저절로 채점되지 않음',
    after.count === '2 / 9' && !after.disabled && after.feedback === '' && JSON.stringify(wrongAfter) === JSON.stringify(wrongBefore),
    JSON.stringify(after));

  /* ---------- 회귀: 깨진 저장값 ---------- */
  const c3 = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  const p3 = await c3.newPage();
  watch(p3, 'corrupt');
  await p3.goto(BASE, { waitUntil: 'networkidle' });
  await p3.evaluate((k) => localStorage.setItem(k, JSON.stringify({
    best: { pic: 'x', haz: { score: 'a' } },
    wrong: { 'p:GHS01': 'z', 'p:NOPE': 2, 'h:acute-1': 1 },
  })), STORE_KEY);
  await p3.reload({ waitUntil: 'networkidle' });
  const homeText = await p3.textContent('main');
  check('깨진 저장값: 화면에 undefined/NaN 없음', !/undefined|NaN/.test(homeText), homeText.slice(0, 200));
  const reviewMeta2 = await p3.textContent('.mode-card:nth-child(3) .mode-meta');
  check('깨진 저장값: 유효한 오답만 셈(1개)', reviewMeta2.includes('1개'), reviewMeta2);

  check('콘솔·네트워크 오류 없음', errors.length === 0, errors.join(' || '));

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${!r.ok && r.detail ? '  -> ' + r.detail : ''}`);
  console.log(`\n${results.length - failed.length}/${results.length} PASS`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => {
  console.error('점검 실행 오류:', e);
  process.exit(2);
});
