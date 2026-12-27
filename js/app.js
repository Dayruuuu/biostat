/* 路由、側邊欄、搜尋、深淺色與章節排版 */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), { esc, tex, widget } = UI, main = $('#main'), root = document.documentElement;
  const SECTIONS = [['plain', '白話說明'], ['theory', '原理與公式'], ['when', '條件與限制'], ['example', '研究實例'], ['lab', '互動圖表'], ['calc', '計算工具'], ['r', 'R 程式碼'], ['quiz', '練習題'], ['refs', '參考資料']];
  const GROUPS = [...new Set(CHAPTERS.map(c => c.group))], no = c => String(CHAPTERS.indexOf(c) + 1).padStart(2, '0');
  const html = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content; };

  /* ---------- 導覽 ---------- */
  $('#nav').innerHTML = GROUPS.map(g => `<h2>${g}</h2><ol>${CHAPTERS.filter(c => c.group === g).map(c => `<li><a href="#/${c.id}"><span>${no(c)}</span>${c.title}</a></li>`).join('')}</ol>`).join('') + '<h2>附錄</h2><ol><li><a href="#/refs"><span></span>參考資料總表</a></li></ol>';
  const refItem = k => { const r = REFS[k]; return `<li>${esc(r.text)}${r.url ? ` <a href="${r.url}" target="_blank" rel="noopener">${esc(r.url.replace(/^https?:\/\//, ''))}</a>` : ''}</li>`; };

  /* ---------- 頁面 ---------- */
  const home = () => {
    main.innerHTML = `<div class="home"><h1>醫藥生物統計互動教室</h1><p class="lead">寫給醫藥衛生領域大學生與研究生。每一章都先用白話說明重要名詞，再介紹原理，讓你拖動樣本數、標準差或效果量，直接看見統計結果如何改變，再用自己的資料計算，並附上可執行的 R 程式碼。</p>
      <p>第一次學習建議依序閱讀；手上已有資料、只想知道該用什麼檢定，可直接前往<a href="#/choose">統計方法選擇</a>。</p>
      ${GROUPS.map(g => `<h2>${g}</h2><ol class="toc">${CHAPTERS.filter(c => c.group === g).map(c => `<li><a href="#/${c.id}"><span class="no">${no(c)}</span><span>${c.title}</span><small>${c.intro}</small></a></li>`).join('')}</ol>`).join('')}
      <p class="note">本站供教學使用。計算工具已與 R 逐項比對，但正式研究分析仍應使用經驗證的統計軟體，並諮詢生物統計專業人員。實例中標示「模擬資料」者為教學用途所編製，並非真實研究結果。</p></div>`;
  };
  const refs = () => { main.innerHTML = `<h1>參考資料總表</h1><p>書籍與指引提供理論依據，原始論文提供公式出處。</p><ol class="refs">${Object.keys(REFS).map(refItem).join('')}</ol>`; };
  const code = s => esc(s.trim()).replace(/(#.*)$|(&quot;.*?&quot;)/gm, (m, c) => `<span class="${c ? 'cm' : 'st'}">${m}</span>`);
  const chapter = c => {
    const i = CHAPTERS.indexOf(c), prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1], ul = a => `<ul>${a.map(v => `<li>${tex(v)}</li>`).join('')}</ul>`;
    const body = {
      plain: tex(c.plain), theory: tex(c.theory),
      when: `<div class="two"><div><h3>適用條件</h3>${ul(c.when)}</div><div><h3>限制與常見誤用</h3>${ul(c.limits)}</div></div>`,
      example: tex(c.example), lab: '', calc: '',
      r: `<div class="code"><button type="button">複製</button><pre tabindex="0"><code>${code(c.r)}</code></pre></div>`,
      quiz: `<ol class="quiz">${c.quiz.map((q, k) => `<li><p>${k + 1}. ${tex(q.q)}</p>${q.o.map(o => `<button type="button">${tex(o)}</button>`).join('')}<div class="say" aria-live="polite" hidden></div></li>`).join('')}</ol>`,
      refs: `<ol class="refs">${c.refs.map(refItem).join('')}</ol>`
    };
    main.innerHTML = `<header><p class="eyebrow">第 ${i + 1} 章　${c.group}</p><h1>${c.title}</h1><p class="en" lang="en">${c.en}</p><p class="lead">${c.intro}</p><h3>學習目標</h3><ul class="goals">${c.goals.map(g => `<li>${tex(g)}</li>`).join('')}</ul></header>
      <nav class="subnav" aria-label="本章小節">${SECTIONS.map(([k, t]) => `<a href="#/${c.id}/${k}">${t}</a>`).join('')}</nav>
      ${SECTIONS.map(([k, t]) => `<section id="${k}"><h2>${t}</h2>${body[k]}</section>`).join('')}
      <nav class="pager" aria-label="上下章">${prev ? `<a href="#/${prev.id}">上一章：${prev.title}</a>` : ''}${next ? `<a href="#/${next.id}">下一章：${next.title}</a>` : ''}</nav>`;
    for (const k of ['lab', 'calc']) [c[k]].flat().forEach(cfg => { const w = widget(cfg); $('#' + k).append(w); w.draw(); });
    $('.code button').onclick = async e => {
      const b = e.currentTarget;
      try { await navigator.clipboard.writeText(c.r.trim()); b.textContent = '已複製'; } catch { getSelection().selectAllChildren($('.code code')); b.textContent = '已選取，請按複製快捷鍵'; }
      setTimeout(() => { b.textContent = '複製'; }, 1800);
    };
    document.querySelectorAll('.quiz>li').forEach((li, k) => {
      const q = c.quiz[k], bs = [...li.querySelectorAll('button')], box = li.querySelector('.say');
      bs.forEach((b, j) => b.addEventListener('click', () => { const ok = j === q.a; bs.forEach(x => { x.className = ''; }); b.className = ok ? 'ok' : 'no'; if (!ok) bs[q.a].className = 'ok'; box.hidden = false; box.innerHTML = `<b>${ok ? '答對了。' : `再想想，正確答案是第 ${q.a + 1} 個選項。`}</b>${tex(q.why)}`; }));
    });
  };

  let current = null;
  const route = () => {
    if (location.hash && !location.hash.startsWith('#/')) return;   // 頁內錨點（跳到主要內容）
    const [id = '', sec] = location.hash.slice(2).split('/'), c = CHAPTERS.find(v => v.id === id);
    const jump = id !== current;
    if (jump) {
      current = id;
      c ? chapter(c) : id === 'refs' ? refs() : home();
      document.title = (c ? c.title + '｜' : id === 'refs' ? '參考資料｜' : '') + '醫藥生物統計互動教室';
      document.querySelectorAll('#nav a').forEach(a => { a.getAttribute('href') === '#/' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
      if (!sec) scrollTo({ top: 0, behavior: 'instant' });
    } else if (!sec) scrollTo({ top: 0 });
    menu(false);
    if (sec) document.getElementById(sec)?.scrollIntoView({ behavior: jump ? 'instant' : 'auto' });
  };

  /* ---------- 搜尋 ---------- */
  const strip = s => (html(s.replace(/\$\$?[^$]+\$\$?/g, ' ')).textContent).replace(/\s+/g, ' ');
  const INDEX = CHAPTERS.flatMap(c => [
    { c, sec: '', name: c.title, head: `${c.title} ${c.en} ${c.tags}`, text: strip(c.intro + ' ' + c.goals.join(' ')) },
    { c, sec: 'plain', name: '白話說明', head: '', text: strip(c.plain) }, { c, sec: 'theory', name: '原理與公式', head: '', text: strip(c.theory) }, { c, sec: 'when', name: '條件與限制', head: '', text: strip([...c.when, ...c.limits].join(' ')) },
    { c, sec: 'example', name: '研究實例', head: '', text: strip(c.example) }, { c, sec: 'calc', name: '計算工具', head: '', text: [c.calc].flat().map(w => w.title).join('、') },
    { c, sec: 'r', name: 'R 程式碼', head: '', text: c.r.replace(/\s+/g, ' ') }, { c, sec: 'quiz', name: '練習題', head: '', text: strip(c.quiz.map(q => q.q + ' ' + q.why).join(' ')) }]);
  const at = (t, w) => /^[a-z]{1,2}$/.test(w) ? t.search(new RegExp(`\\b${w}\\b`)) : t.indexOf(w);   // OR、HR 等縮寫須整字相符
  const search = () => {
    const q = $('#q').value.trim().toLowerCase(), box = $('#results'), words = q.split(/\s+/);
    box.hidden = !q; $('#nav').hidden = !!q; if (!q) return;
    const hits = INDEX.map(d => { const h = d.head.toLowerCase(), t = d.text.toLowerCase(); return words.every(w => at(h, w) >= 0 || at(t, w) >= 0) && { d, s: words.filter(w => at(h, w) >= 0).length * 10 + (d.c.title.toLowerCase().includes(q) ? 20 : 0) + (d.sec === 'plain' ? 2 : d.sec === 'theory' ? 1 : 0) }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 25);
    const snip = t => { const k = at(t.toLowerCase(), words[0]); if (k < 0) return esc(t.slice(0, 46)); return esc(t.slice(Math.max(0, k - 14), k)) + `<mark>${esc(t.slice(k, k + words[0].length))}</mark>` + esc(t.slice(k + words[0].length, k + 34)); };
    box.innerHTML = hits.length ? `<ul>${hits.map(({ d }) => `<li><a href="#/${d.c.id}${d.sec ? '/' + d.sec : ''}">${no(d.c)} ${d.c.title}${d.sec ? `，${d.name}` : ''}<small>${snip(d.text)}</small></a></li>`).join('')}</ul>` : '<p>找不到符合的內容，請換個關鍵字，中英文皆可。</p>';
  };
  $('#q').addEventListener('input', search);
  $('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; search(); } if (e.key === 'Enter') $('#results a')?.click(); });

  /* ---------- 選單、深淺色、縮放 ---------- */
  function menu(open) { document.body.classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', open); }
  $('#menu').onclick = () => menu(!document.body.classList.contains('open'));
  main.addEventListener('click', () => menu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  const sys = matchMedia('(prefers-color-scheme: dark)'), dark = () => (root.dataset.theme ?? (sys.matches ? 'dark' : 'light')) === 'dark', label = () => { $('#theme').textContent = dark() ? '淺色模式' : '深色模式'; };
  $('#theme').onclick = () => { root.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem('biostat-theme', root.dataset.theme); } catch {} label(); };
  sys.addEventListener('change', label); label();
  let w = innerWidth, timer;
  addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(timer); timer = setTimeout(() => document.querySelectorAll('.widget').forEach(x => x.draw()), 120); });
  addEventListener('hashchange', route);
  route();
})();
