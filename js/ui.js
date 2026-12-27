/* 共用介面元件：公式、SVG 圖表、互動元件。章節檔只需描述輸入與計算。 */
const UI = (() => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /* $...$ 行內公式、$$...$$ 獨立公式 */
  const tex = s => s.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (_, d, i) => katex.renderToString((d ?? i).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), { displayMode: d != null, strict: false }));

  /* ---------- 數字格式 ---------- */
  const f = (x, k = 2) => x == null || Number.isNaN(x) ? '—' : !isFinite(x) ? (x > 0 ? '∞' : '−∞') : (Math.abs(x) >= 1e6 ? x.toExponential(2) : x.toFixed(k)).replace(/^-(0(\.0+)?)$/, '$1').replace('-', '−');
  const pv = p => p < 0.001 ? '< 0.001' : f(p, 3);
  const pct = (x, k = 1) => f(100 * x, k) + '%';
  const ci = (lo, hi, k = 2) => `${f(lo, k)} 至 ${f(hi, k)}`;

  /* ---------- 資料解析 ---------- */
  const nums = (text, name = '資料') => {
    const t = text.trim().split(/[\s,;，、；]+/).filter(Boolean);
    return t.map(v => { const x = Number(v); if (!Number.isFinite(x)) throw new Error(`${name}含有無法辨識的內容「${v}」，請只輸入數字，並以逗號、空白或換行分隔`); return x; });
  };
  const groups = text => { const g = text.split('\n').filter(l => l.trim()).map((l, i) => { const m = l.match(/^([^:：]*)[:：](.*)$/); return { name: m ? m[1].trim() || `組${i + 1}` : `組${i + 1}`, x: nums(m ? m[2] : l, `第 ${i + 1} 行`) }; }); if (g.length < 2) throw new Error('請至少輸入兩組，每組一行'); return g; };
  const binary = (a, name) => { if (!a.every(v => v === 0 || v === 1)) throw new Error(`${name}只能是 0 或 1`); return a; };
  const same = (...a) => { if (new Set(a.map(v => v.length)).size > 1) throw new Error(`各欄資料筆數必須相同（目前為 ${a.map(v => v.length).join('、')} 筆）`); };

  /* ---------- 圖表 ---------- */
  const ticks = (lo, hi, n = 6) => { const raw = (hi - lo) / n, m = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= raw), r = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + st * 1e-9; v += st) r.push(Math.abs(v) < st * 1e-9 ? 0 : +v.toPrecision(10)); return r; };
  let width = 700;   // 由元件在繪製前設定，讓文字在手機上維持原尺寸
  function Plot({ x, y, h = 300, title = '', xlab = '', ylab = '', xt, yt, logx = false, left = ylab ? 62 : 46, right = 14, label }) {
    const W = width, top = 14, bot = 46, X = v => { const [a, b] = logx ? x.map(Math.log) : x; return left + ((logx ? Math.log(v) : v) - a) / (b - a) * (W - left - right); }, Y = v => h - bot - (v - y[0]) / (y[1] - y[0]) * (h - bot - top);
    const back = [], front = [], legend = [], series = [], c = k => typeof k === 'number' ? `var(--c${k})` : `var(--${k})`;
    const clampY = v => Math.max(y[0], Math.min(y[1], v));
    const path = pts => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(clampY(b)).toFixed(1)}`).join('');
    const key = (name, col, kind = '') => name && legend.push(`<span><i class="${kind}" style="${kind ? 'border-color' : 'background'}:${c(col)}"></i>${esc(name)}</span>`);
    const tip = t => t == null ? '' : ` data-tip="${esc(t)}"`;
    const P = {
      X, Y,
      line(pts, col = 1, name, { dash, w = 2, hover = true } = {}) { front.push(`<path d="${path(pts)}" fill="none" stroke="${c(col)}" stroke-width="${w}" stroke-linejoin="round" ${dash ? 'stroke-dasharray="6 4"' : ''}/>`); key(name, col, dash ? 'ln dash' : 'ln'); if (name && hover) series.push({ name, pts }); return P; },
      area(pts, col = 1, name, o = 0.22) { if (pts.length > 1) back.push(`<path d="${path(pts)}L${X(pts.at(-1)[0])} ${Y(y[0])}L${X(pts[0][0])} ${Y(y[0])}Z" fill="${c(col)}" fill-opacity="${o}"/>`); key(name, col); return P; },
      band(pts, col = 1, name) { back.push(`<path d="${path(pts.map(p => [p[0], p[1]]))}${path([...pts].reverse().map(p => [p[0], p[2]])).replace('M', 'L')}Z" fill="${c(col)}" fill-opacity=".16"/>`); key(name, col); return P; },
      bars(bs, col = 1, name, o = 0.75) { for (const b of bs) { const a = X(b.x0) + 1, w = Math.max(1, X(b.x1) - X(b.x0) - 2), t = Y(clampY(b.y)), k = Math.min(24, w); if (b.y > 0) back.push(`<rect x="${b.thin ? a + (w - k) / 2 : a}" y="${t}" width="${b.thin ? k : w}" height="${Math.max(0, Y(y[0]) - t)}" rx="2" fill="${c(b.col ?? col)}" fill-opacity="${o}"${tip(b.tip)}/>`); } key(name, col); return P; },
      dots(ps, col = 1, name, r = 4) { for (const p of ps) if (p[1] >= y[0] && p[1] <= y[1]) front.push(`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${r}" fill="${c(p[3] ?? col)}" stroke="var(--bg)" stroke-width="1.5"${tip(p[2])}/>`); key(name, col); return P; },
      seg(x1, y1, x2, y2, col = 'ink', w = 2, t) { front.push(`<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" stroke="${c(col)}" stroke-width="${w}"${tip(t)}/>`); return P; },
      v(at, text, row = 0) { if (at < x[0] || at > x[1]) return P; const px = X(at), end = px > W - 130; front.push(`<path d="M${px} ${top}V${h - bot}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="6 4"/>`); if (text) front.push(`<text class="lab" x="${px + (end ? -5 : 5)}" y="${top + 10 + row * 16}" text-anchor="${end ? 'end' : 'start'}">${esc(text)}</text>`); return P; },
      h(at, text) { front.push(`<path d="M${left} ${Y(at)}H${W - right}" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="6 4"/>`); if (text) front.push(`<text class="lab" x="${W - right}" y="${Y(at) - 5}" text-anchor="end">${esc(text)}</text>`); return P; },
      text(a, b, t, anchor = 'start') { front.push(`<text class="lab" x="${X(a)}" y="${Y(b)}" text-anchor="${anchor}">${esc(t)}</text>`); return P; },
      raw(s) { front.push(s); return P; },
      mount(host) {
        const xs = xt ?? ticks(...x, W < 480 ? 5 : 8), ys = yt ?? ticks(...y, 5), lab = t => Array.isArray(t) ? t : [t, String(t).replace('-', '−')];
        const el = document.createElement('div'); el.className = 'plot';
        const desc = label || [title, ylab, xlab].filter(Boolean).join('，');
        el.innerHTML = `${title ? `<h4>${esc(title)}</h4>` : ''}${legend.length > 1 ? `<div class="legend">${legend.join('')}</div>` : ''}<svg viewBox="0 0 ${W} ${h}" height="${h}" role="img" aria-label="${esc(desc)}">`
          + ys.map(lab).map(([v, t]) => `<path d="M${left} ${Y(v)}H${W - right}" stroke="var(--grid)"/><text x="${left - 8}" y="${Y(v) + 4}" text-anchor="end">${esc(t)}</text>`).join('')
          + back.join('') + `<path d="M${left} ${h - bot}H${W - right}" stroke="var(--mute)"/>`
          + xs.map(lab).map(([v, t]) => `<path d="M${X(v)} ${h - bot}v5" stroke="var(--mute)"/><text x="${X(v)}" y="${h - bot + 19}" text-anchor="middle">${esc(t)}</text>`).join('')
          + front.join('') + `<path class="cross" stroke="var(--mute)" hidden/>`
          + (xlab ? `<text x="${(left + W - right) / 2}" y="${h - 6}" text-anchor="middle">${esc(xlab)}</text>` : '') + (ylab ? `<text x="13" y="${(top + h - bot) / 2}" text-anchor="middle" transform="rotate(-90 13 ${(top + h - bot) / 2})">${esc(ylab)}</text>` : '') + '</svg>';
        const svg = el.querySelector('svg'), cross = el.querySelector('.cross'), box = document.getElementById('tip');
        const hide = () => { box.hidden = true; cross.setAttribute('hidden', ''); };
        svg.addEventListener('pointerleave', hide);
        svg.addEventListener('pointermove', e => {
          const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width; let t = e.target.dataset?.tip;
          cross.setAttribute('hidden', '');
          if (!t && series.length && px >= left && px <= W - right) {
            const near = pts => pts.reduce((m, p) => Math.abs(X(p[0]) - px) < Math.abs(X(m[0]) - px) ? p : m), at = near(series[0].pts)[0], d = Math.abs(x[1] - x[0]);
            t = `${xlab || 'x'}：${f(at, d > 50 ? 0 : d > 5 ? 1 : 2)}\n` + series.map(s => `${s.name}：${f(near(s.pts)[1], 3)}`).join('\n');
            cross.setAttribute('d', `M${X(at)} ${top}V${h - bot}`); cross.removeAttribute('hidden');
          }
          if (!t) return hide();
          box.textContent = t; box.hidden = false;
          box.style.left = Math.min(innerWidth - box.offsetWidth - 8, e.clientX + 14) + 'px'; box.style.top = Math.max(8, e.clientY - box.offsetHeight - 12) + 'px';
        });
        host.append(el);
      }
    };
    return P;
  }
  const curve = (fn, a, b, n = 200) => [...Array(n + 1)].map((_, i) => { const x = a + (b - a) * i / n; return [x, fn(x)]; });
  const hist = (data, lo, hi, k) => { const w = (hi - lo) / k, c = Array(k).fill(0); data.forEach(v => { const i = Math.floor((v - lo) / w); if (i >= 0 && i < k) c[i]++; }); return c.map((n, i) => ({ x0: lo + i * w, x1: lo + (i + 1) * w, n, y: n / data.length / w, tip: `${f(lo + i * w)} 至 ${f(lo + (i + 1) * w)}\n次數：${n}` })); };
  /* 信賴區間森林圖列：[{name, est, lo, hi, col}] */
  const forest = (rows, { x, ref, xlab, logx, xt, title, left = 130, extra }) => {
    const p = Plot({ x, y: [0, rows.length + (extra ? 0.7 : 0)], yt: rows.map((r, i) => [rows.length - i - 0.5, r.name]), h: 64 + rows.length * 30 + (extra ? 20 : 0), xlab, logx, xt, title, left });
    if (ref != null) p.v(ref);
    extra?.(p);
    rows.forEach((r, i) => { const y = rows.length - i - 0.5, a = Math.max(x[0], r.lo), b = Math.min(x[1], r.hi), t = `${r.name}\n${f(r.est, 3)}（${ci(r.lo, r.hi, 3)}）`; if (a < b) p.seg(a, y, b, y, r.col ?? 1, r.w ?? 2, t); if (r.est >= x[0] && r.est <= x[1]) p.dots([[r.est, y, t]], r.col ?? 1, null, r.r ?? 5); });
    return p;
  };

  /* ---------- 互動元件 ---------- */
  let uid = 0;
  const table = ({ head, rows }) => `<div class="tbl"><table><thead><tr>${head.map(h => `<th scope="col">${tex(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const control = (i, id) => {
    const at = `id="${id}" data-k="${i.id}"`, wide = i.type === 'area' ? ' class="wide"' : '';
    if (i.type === 'button') return `<button type="button" data-k="${i.id}">${esc(i.label)}</button>`;
    const box = i.type === 'select' ? `<select ${at}>${i.options.map(([v, l]) => `<option value="${esc(v)}"${v === i.value ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`
      : i.type === 'area' ? `<textarea ${at} rows="${i.rows ?? 2}" spellcheck="false">${esc(i.value)}</textarea>`
      : i.type === 'number' ? `<input ${at} type="number" inputmode="decimal" step="any" value="${i.value}">`
      : `<input ${at} type="range" min="${i.min}" max="${i.max}" step="${i.step}" value="${i.value}">`;
    return `<label for="${id}"${wide}>${tex(i.label)}${i.type ? '' : '<b></b>'}${box}</label>`;
  };
  /* cfg = { title, desc, inputs, run(v) -> { plots, stats, table, say } }；run 丟出的錯誤會顯示給使用者 */
  function widget(cfg) {
    const el = document.createElement('section'), pre = 'w' + ++uid + '-', state = {};
    el.className = 'widget';
    el.innerHTML = `<h3>${esc(cfg.title)}</h3>${cfg.desc ? `<p>${tex(cfg.desc)}</p>` : ''}<div class="inputs">${cfg.inputs.map(i => control(i, pre + i.id)).join('')}</div><div class="out" aria-live="polite"></div>`;
    const out = el.querySelector('.out'), get = i => el.querySelector(`[data-k="${i.id}"]`);
    const read = i => {
      if (i.type === 'button') return state[i.id] ?? i.value ?? 1;
      const v = get(i).value; if (i.type === 'select' || i.type === 'area') return v;
      const name = i.label.replace(/\$/g, ''), x = Number(v);
      if (v.trim() === '' || !Number.isFinite(x)) throw new Error(`請在「${name}」輸入數字`);
      if (i.type === 'number') { if (i.min != null && x < i.min) throw new Error(`「${name}」不可小於 ${i.min}`); if (i.max != null && x > i.max) throw new Error(`「${name}」不可大於 ${i.max}`); if (i.int && !Number.isInteger(x)) throw new Error(`「${name}」必須是整數`); }
      else get(i).parentElement.querySelector('b').textContent = i.fmt ? i.fmt(x) : v.replace('-', '−') + (i.unit ?? '');
      return x;
    };
    const draw = () => {
      out.replaceChildren();
      document.getElementById('tip').hidden = true;
      width = Math.max(270, out.clientWidth || 700);
      try {
        const v = Object.fromEntries(cfg.inputs.map(i => [i.id, read(i)])), r = cfg.run(v);
        (r.plots ?? []).forEach(p => p.mount(out));
        out.insertAdjacentHTML('beforeend', (r.stats ? `<dl class="stats">${r.stats.map(([k, x]) => `<div><dt>${tex(k)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>` : '') + (r.table ? table(r.table) : '') + (r.say ? `<div class="say">${tex(r.say)}</div>` : ''));
      } catch (e) { out.innerHTML = `<div class="err" role="alert">${esc(e.message)}</div>`; }
    };
    el.addEventListener('input', draw);
    cfg.inputs.filter(i => i.type === 'button').forEach(i => get(i).addEventListener('click', () => { state[i.id] = (state[i.id] ?? i.value ?? 1) + 1; draw(); }));
    el.draw = draw;
    return el;
  }
  return { esc, tex, f, pv, pct, ci, nums, groups, binary, same, Plot, curve, hist, forest, table, widget };
})();
const CHAPTERS = [];
