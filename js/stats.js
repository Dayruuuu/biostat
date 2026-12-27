/* 統計計算核心：純函式，不碰 DOM。每個函式的結果都在 test/ 與 R 對照。 */
const Stats = (() => {
  'use strict';
  const { abs, exp, log, sqrt, PI, max, min, floor } = Math;

  /* ---------- 特殊函數 ---------- */
  const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = x => {
    if (x < 0.5) return log(PI / Math.sin(PI * x)) - lgamma(1 - x);
    x -= 1;
    let a = LG[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
    return 0.5 * log(2 * PI) + (x + 0.5) * log(t) - t + log(a);
  };
  const lchoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);

  /* 正則化不完全 beta 函數 I_x(a,b)，Lentz 連分數 */
  const ibeta = (x, a, b) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - ibeta(1 - x, b, a);
    let c = 1, d = 1 / (1 - (a + b) * x / (a + 1)), h = d;
    for (let m = 1; m < 1000; m++) {
      let n = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m));
      d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c;
      n = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1));
      d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c;
      if (abs(d * c - 1) < 1e-15) break;
    }
    return exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * log(x) + b * log(1 - x)) * h / a;
  };

  /* 不完全 gamma：回傳右尾 Q(a,x)，避免 1-P 的抵銷誤差 */
  const gammaQ = (a, x) => {
    if (x <= 0) return 1;
    const k = exp(-x + a * log(x) - lgamma(a));
    if (x < a + 1) {
      let t = 1 / a, s = t;
      for (let n = 1; n < 1000 && t > s * 1e-16; n++) { t *= x / (a + n); s += t; }
      return 1 - s * k;
    }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 1000; i++) {
      const n = -i * (i - a);
      b += 2; d = 1 / (n * d + b); c = b + n / c; h *= d * c;
      if (abs(d * c - 1) < 1e-15) break;
    }
    return k * h;
  };

  /* ---------- 機率分布（sf = 右尾機率） ---------- */
  const normPdf = (x, m = 0, s = 1) => exp(-(((x - m) / s) ** 2) / 2) / (s * sqrt(2 * PI));
  const normSf = z => z >= 0 ? gammaQ(0.5, z * z / 2) / 2 : 1 - gammaQ(0.5, z * z / 2) / 2;
  const normCdf = z => normSf(-z);
  const tSf = (t, v) => { const p = ibeta(v / (v + t * t), v / 2, 0.5) / 2; return t >= 0 ? p : 1 - p; };
  const tPdf = (x, v) => exp(lgamma((v + 1) / 2) - lgamma(v / 2) - (v + 1) / 2 * log(1 + x * x / v)) / sqrt(v * PI);
  const chiSf = (x, k) => gammaQ(k / 2, x / 2);
  const chiPdf = (x, k) => x <= 0 ? 0 : exp((k / 2 - 1) * log(x) - x / 2 - k / 2 * Math.LN2 - lgamma(k / 2));
  const fSf = (f, a, b) => f <= 0 ? 1 : ibeta(b / (b + a * f), b / 2, a / 2);
  const fPdf = (x, a, b) => x <= 0 ? 0 : exp(lgamma((a + b) / 2) - lgamma(a / 2) - lgamma(b / 2) + a / 2 * log(a / b) + (a / 2 - 1) * log(x) - (a + b) / 2 * log(1 + a * x / b));
  const binomPmf = (k, n, p) => k < 0 || k > n ? 0 : p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : exp(lchoose(n, k) + k * log(p) + (n - k) * log(1 - p));
  const binomCdf = (k, n, p) => { let s = 0; for (let i = 0; i <= k; i++) s += binomPmf(i, n, p); return min(1, s); };
  const poisPmf = (k, m) => k < 0 ? 0 : exp(k * log(m) - m - lgamma(k + 1));
  const poisCdf = (k, m) => k < 0 ? 0 : gammaQ(k + 1, m);

  /* 由遞減的右尾函式反求分位數（二分法） */
  const invert = (sf, q, lo, hi) => {
    while (sf(hi) > q) { lo = hi; hi *= 2; }
    for (let i = 0; i < 200 && hi - lo > 1e-13 * max(1, abs(hi)); i++) { const m = (lo + hi) / 2; sf(m) > q ? lo = m : hi = m; }
    return (lo + hi) / 2;
  };
  const upperQ = sf => (q, ...a) => q > 0.5 ? -invert(x => sf(x, ...a), 1 - q, 0, 2) : invert(x => sf(x, ...a), q, 0, 2);
  const normUp = upperQ(normSf);                 // 右尾面積為 q 的 z
  const tUp = upperQ(tSf);                       // 右尾面積為 q 的 t
  const chiUp = (q, k) => invert(x => chiSf(x, k), q, 0, k + 2);
  const fUp = (q, a, b) => invert(x => fSf(x, a, b), q, 0, 2);

  /* 非中央 t 的 CDF（AS 243） */
  const nctCdf = (t, v, d) => {
    if (t < 0) return 1 - nctCdf(-t, v, -d);
    const x = t * t / (t * t + v), l = d * d / 2;
    let s = 0;
    for (let j = 0; j < 2000; j++) {
      const p = exp(-l + (l ? j * log(l) : j ? -Infinity : 0) - lgamma(j + 1));
      const q = d / Math.SQRT2 * exp(-l + (l ? j * log(l) : j ? -Infinity : 0) - lgamma(j + 1.5));
      s += p * ibeta(x, j + 0.5, v / 2) + q * ibeta(x, j + 1, v / 2);
      if (j > l && p < 1e-14) break;
    }
    return min(1, max(0, normCdf(-d) + s / 2));
  };
  const ncfSf = (f, a, b, l) => {
    let s = 0;
    for (let j = 0; j < 5000; j++) {
      const p = poisPmf(j, l / 2);
      s += p * ibeta(b / (b + a * f), b / 2, a / 2 + j);
      if (j > l / 2 && p < 1e-14) break;
    }
    return s;
  };

  /* 複合 Simpson 積分，n 為偶數 */
  const simpson = (f, a, b, n) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };

  /* Studentized range 的右尾機率（Tukey HSD） */
  const tukeySf = (q, k, df) => {
    const N = 160, L = 8, h = 2 * L / N, zs = [...Array(N + 1)].map((_, i) => -L + i * h);
    const w = zs.map((z, i) => normPdf(z) * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * h / 3), P = zs.map(normCdf);
    const range = r => { let s = 0; for (let i = 0; i <= N; i++) if (w[i] > 1e-17) s += w[i] * (P[i] - normCdf(zs[i] - r)) ** (k - 1); return k * s; };
    const c = Math.LN2 + df / 2 * log(df / 2) - lgamma(df / 2);
    const sd = 1 / sqrt(2 * df), lo = max(1e-6, 1 - 9 * sd), hi = 1 + 9 * sd;
    return max(0, 1 - simpson(s => exp(c + (df - 1) * log(s) - df * s * s / 2) * range(q * s), lo, hi, 120));
  };
  const tukeyUp = (a, k, df) => { let lo = 0, hi = 10; while (tukeySf(hi, k, df) > a) hi *= 2; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; tukeySf(m, k, df) > a ? lo = m : hi = m; } return (lo + hi) / 2; };

  /* ---------- 亂數（固定種子，可重現） ---------- */
  const rng = seed => {
    const u = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    u.norm = (m = 0, s = 1) => m + s * sqrt(-2 * log(1 - u())) * Math.cos(2 * PI * u());
    u.exp = (rate = 1) => -log(1 - u()) / rate;
    return u;
  };

  /* ---------- 描述統計 ---------- */
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mean = a => sum(a) / a.length;
  const variance = a => { const m = mean(a); return sum(a.map(v => (v - m) ** 2)) / (a.length - 1); };
  const sd = a => sqrt(variance(a));
  const quantile = (a, p) => { const v = [...a].sort((x, y) => x - y), h = (v.length - 1) * p, i = floor(h); return v[i] + (h - i) * ((v[i + 1] ?? v[i]) - v[i]); };  // R type 7
  const median = a => quantile(a, 0.5);
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const describe = a => {
    need(a.length >= 2, '至少需要 2 筆資料');
    const n = a.length, m = mean(a), s = sd(a), m2 = sum(a.map(v => (v - m) ** 2)) / n, m3 = sum(a.map(v => (v - m) ** 3)) / n;
    const q1 = quantile(a, 0.25), q3 = quantile(a, 0.75), iqr = q3 - q1;
    return { n, mean: m, sd: s, se: s / sqrt(n), median: median(a), q1, q3, iqr, min: Math.min(...a), max: Math.max(...a), cv: s / m, skew: m2 ? m3 / m2 ** 1.5 : 0, outliers: a.filter(v => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr) };
  };
  const ranks = a => {
    const o = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(a.length);
    let ties = 0;
    for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j + 1) / 2; ties += (j - i) ** 3 - (j - i); i = j; }
    return { r, ties };
  };

  /* ---------- 平均值比較 ---------- */
  const tResult = (est, se, df, conf) => { need(se > 0, '變異為 0，無法計算檢定'); const t = est / se, c = tUp((1 - conf) / 2, df); return { est, se, df, t, p: 2 * tSf(abs(t), df), lo: est - c * se, hi: est + c * se }; };
  const tOne = ({ n, m, s }, mu = 0, conf = 0.95) => { need(n >= 2, '樣本數至少為 2'); const r = tResult(m - mu, s / sqrt(n), n - 1, conf); return { ...r, d: (m - mu) / s }; };
  const tTwo = (a, b, conf = 0.95, equalVar = false) => {
    need(a.n >= 2 && b.n >= 2, '每組樣本數至少為 2');
    const va = a.s ** 2 / a.n, vb = b.s ** 2 / b.n, sp = sqrt(((a.n - 1) * a.s ** 2 + (b.n - 1) * b.s ** 2) / (a.n + b.n - 2));
    const se = equalVar ? sp * sqrt(1 / a.n + 1 / b.n) : sqrt(va + vb);
    const df = equalVar ? a.n + b.n - 2 : (va + vb) ** 2 / (va ** 2 / (a.n - 1) + vb ** 2 / (b.n - 1));
    return { ...tResult(a.m - b.m, se, df, conf), sp, d: (a.m - b.m) / sp };
  };
  const summ = a => ({ n: a.length, m: mean(a), s: sd(a) });

  const anova = groups => {
    const k = groups.length, all = groups.flat(), N = all.length, gm = mean(all);
    need(k >= 2 && groups.every(g => g.length >= 2), '至少 2 組，且每組至少 2 筆資料');
    const ssb = sum(groups.map(g => g.length * (mean(g) - gm) ** 2)), ssw = sum(groups.map(g => (g.length - 1) * variance(g)));
    const df1 = k - 1, df2 = N - k, msb = ssb / df1, msw = ssw / df2;
    need(msw > 0, '組內變異為 0，無法計算 F');
    const F = msb / msw;
    return { ssb, ssw, df1, df2, msb, msw, F, p: fSf(F, df1, df2), eta2: ssb / (ssb + ssw), omega2: max(0, (ssb - df1 * msw) / (ssb + ssw + msw)) };
  };
  const welchAnova = groups => {
    const k = groups.length, w = groups.map(g => g.length / variance(g)), W = sum(w), m = sum(groups.map((g, i) => w[i] * mean(g))) / W;
    const t = sum(groups.map((g, i) => (1 - w[i] / W) ** 2 / (g.length - 1))) / (k * k - 1);
    const F = sum(groups.map((g, i) => w[i] * (mean(g) - m) ** 2)) / (k - 1) / (1 + 2 * (k - 2) * t), df2 = 1 / (3 * t);
    return { F, df1: k - 1, df2, p: fSf(F, k - 1, df2) };
  };
  const levene = groups => anova(groups.map(g => { const m = median(g); return g.map(v => abs(v - m)); }));  // Brown–Forsythe
  const pairs = k => { const r = []; for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) r.push([i, j]); return r; };
  const padjust = (p, how) => {
    const n = p.length, o = p.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]), out = Array(n);
    if (how === 'bonferroni') return p.map(v => min(1, v * n));
    if (how === 'holm') { let c = 0; o.forEach(([v, i], r) => { c = max(c, min(1, v * (n - r))); out[i] = c; }); return out; }
    let c = 1; for (let r = n - 1; r >= 0; r--) { c = min(c, o[r][0] * n / (r + 1)); out[o[r][1]] = c; } return out;  // BH
  };
  const posthoc = (groups, conf = 0.95) => {
    const { msw, df2 } = anova(groups), k = groups.length, qc = tukeyUp(1 - conf, k, df2);
    const r = pairs(k).map(([i, j]) => {
      const diff = mean(groups[j]) - mean(groups[i]), se = sqrt(msw * (1 / groups[i].length + 1 / groups[j].length));
      return { i, j, diff, raw: 2 * tSf(abs(diff / se), df2), tukey: tukeySf(abs(diff) / se * Math.SQRT2, k, df2), lo: diff - qc / Math.SQRT2 * se, hi: diff + qc / Math.SQRT2 * se };
    });
    const b = padjust(r.map(v => v.raw), 'bonferroni'), h = padjust(r.map(v => v.raw), 'holm');
    return r.map((v, i) => ({ ...v, bonf: b[i], holm: h[i] }));
  };

  /* ---------- 無母數 ---------- */
  const exactP = (counts, stat) => { const T = sum(counts), s = floor(stat + 1e-9), lo = sum(counts.slice(0, s + 1)) / T, hi = sum(counts.slice(s)) / T; return min(1, 2 * min(lo, hi)); };
  const mannWhitney = (x, y) => {
    const n = x.length, m = y.length, N = n + m;
    need(n && m, '兩組都需要資料');
    const { r, ties } = ranks([...x, ...y]), U = sum(r.slice(0, n)) - n * (n + 1) / 2;
    const exact = !ties && n < 50 && m < 50;
    let p, z = null;
    if (exact) {  // U 的虛無分布：Gaussian 二項式係數
      let c = Array(n * m + 1).fill(0); c[0] = 1;
      for (let i = 1; i <= n; i++) { for (let k = n * m; k >= m + i; k--) c[k] -= c[k - m - i]; for (let k = i; k <= n * m; k++) c[k] += c[k - i]; }
      p = exactP(c, U);
    } else {
      const v = n * m / 12 * (N + 1 - ties / (N * (N - 1))), d = U - n * m / 2;
      need(v > 0, '所有數值相同，無法檢定');
      z = (d - Math.sign(d) * 0.5) / sqrt(v); p = min(1, 2 * normSf(abs(z)));
    }
    return { U, p, z, exact, prob: U / (n * m), hl: median(x.flatMap(a => y.map(b => a - b))) };
  };
  const signedRank = d0 => {
    const d = d0.filter(v => v !== 0), n = d.length;
    need(n >= 1, '差值全為 0，無法檢定');
    const { r, ties } = ranks(d.map(abs)), V = sum(r.filter((_, i) => d[i] > 0)), exact = !ties && n === d0.length && n < 50;
    let p, z = null;
    if (exact) { const c = Array(n * (n + 1) / 2 + 1).fill(0); c[0] = 1; for (let i = 1; i <= n; i++) for (let k = c.length - 1; k >= i; k--) c[k] += c[k - i]; p = exactP(c, V); }
    else { const e = V - n * (n + 1) / 4; z = (e - Math.sign(e) * 0.5) / sqrt(n * (n + 1) * (2 * n + 1) / 24 - ties / 48); p = min(1, 2 * normSf(abs(z))); }
    return { V, n, p, z, exact };
  };
  const kruskal = groups => {
    need(groups.length >= 2 && groups.every(g => g.length), '至少 2 組，且每組都要有資料');
    const all = groups.flat(), N = all.length, { r, ties } = ranks(all), cf = 1 - ties / (N ** 3 - N);
    need(cf > 0, '所有數值相同，無法檢定');
    let i = 0; const R = groups.map(g => sum(r.slice(i, i += g.length)));
    const H = (12 / (N * (N + 1)) * sum(R.map((v, j) => v * v / groups[j].length)) - 3 * (N + 1)) / cf;
    const dunn = pairs(groups.length).map(([a, b]) => { const z = (R[b] / groups[b].length - R[a] / groups[a].length) / sqrt((N * (N + 1) / 12 - ties / (12 * (N - 1))) * (1 / groups[a].length + 1 / groups[b].length)); return { i: a, j: b, z, raw: 2 * normSf(abs(z)) }; });
    const h = padjust(dunn.map(v => v.raw), 'holm');
    return { H, df: groups.length - 1, p: chiSf(H, groups.length - 1), dunn: dunn.map((v, k) => ({ ...v, holm: h[k] })) };
  };

  /* ---------- 比例與列聯表 ---------- */
  const wilson = (x, n, conf = 0.95) => { need(n > 0 && x >= 0 && x <= n, '事件數須介於 0 與 n 之間'); const z = normUp((1 - conf) / 2), p = x / n, c = (p + z * z / (2 * n)) / (1 + z * z / n), h = z / (1 + z * z / n) * sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return { p, lo: max(0, c - h), hi: min(1, c + h) }; };
  const wald = (x, n, conf = 0.95) => { const z = normUp((1 - conf) / 2), p = x / n, h = z * sqrt(p * (1 - p) / n); return { p, lo: p - h, hi: p + h }; };
  /* 兩比例差：Newcombe (1998) 混合 Wilson 區間 */
  const propDiff = (x1, n1, x2, n2, conf = 0.95) => { const a = wilson(x1, n1, conf), b = wilson(x2, n2, conf), d = a.p - b.p; return { d, lo: d - sqrt((a.p - a.lo) ** 2 + (b.hi - b.p) ** 2), hi: d + sqrt((a.hi - a.p) ** 2 + (b.p - b.lo) ** 2) }; };
  const chisq = (O, yates = false) => {
    const R = O.map(sum), C = O[0].map((_, j) => sum(O.map(r => r[j]))), N = sum(R);
    need(R.every(v => v > 0) && C.every(v => v > 0), '每一列與每一欄的合計都必須大於 0');
    const E = R.map(r => C.map(c => r * c / N)), y = yates ? min(0.5, ...O.flatMap((r, i) => r.map((v, j) => abs(v - E[i][j])))) : 0;
    const x2 = sum(O.flatMap((r, i) => r.map((v, j) => (abs(v - E[i][j]) - y) ** 2 / E[i][j]))), df = (R.length - 1) * (C.length - 1);
    return { x2, df, p: chiSf(x2, df), E, minE: Math.min(...E.flat()), V: sqrt(x2 / (N * min(R.length - 1, C.length - 1))) };
  };
  const fisher = (a, b, c, d) => {
    const r = a + b, s = c + d, k = a + c, f = x => exp(lchoose(r, x) + lchoose(s, k - x) - lchoose(r + s, k)), p0 = f(a);
    let p = 0; for (let x = max(0, k - s); x <= min(r, k); x++) { const v = f(x); if (v <= p0 * (1 + 1e-7)) p += v; }
    return min(1, p);
  };
  /* a,b = 暴露組 事件/無事件；c,d = 對照組 */
  const twoByTwo = (a, b, c, d, conf = 0.95) => {
    need([a, b, c, d].every(v => v >= 0 && Number.isInteger(v)), '細格必須是非負整數');
    need(a + b > 0 && c + d > 0, '兩組人數都必須大於 0');
    const z = normUp((1 - conf) / 2), n1 = a + b, n2 = c + d, zero = [a, b, c, d].some(v => v === 0);
    const [A, B, C, D] = zero ? [a + .5, b + .5, c + .5, d + .5] : [a, b, c, d];   // Haldane–Anscombe 校正
    const rr = (A / (A + B)) / (C / (C + D)), or = A * D / (B * C);
    const sR = sqrt(1 / A - 1 / (A + B) + 1 / C - 1 / (C + D)), sO = sqrt(1 / A + 1 / B + 1 / C + 1 / D), rd = propDiff(a, n1, c, n2, conf);
    return { p1: a / n1, p2: c / n2, rr, rrLo: rr * exp(-z * sR), rrHi: rr * exp(z * sR), or, orLo: or * exp(-z * sO), orHi: or * exp(z * sO), rd: rd.d, rdLo: rd.lo, rdHi: rd.hi, zero };
  };
  const mcnemar = (b, c) => { need(b + c > 0, '不一致配對數為 0，無法檢定'); const x2 = max(0, abs(b - c) - 1) ** 2 / (b + c), k = min(b, c); return { x2, p: chiSf(x2, 1), exact: min(1, 2 * binomCdf(k, b + c, 0.5)), or: b / c }; };

  /* ---------- 相關與迴歸 ---------- */
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const corr = (x, y, conf = 0.95) => {
    const n = x.length; need(n === y.length, 'X 與 Y 的筆數必須相同'); need(n >= 4, '至少需要 4 對資料');
    const mx = mean(x), my = mean(y), dx = x.map(v => v - mx), dy = y.map(v => v - my), den = sqrt(dot(dx, dx) * dot(dy, dy));
    need(den > 0, 'X 或 Y 沒有變異，無法計算相關');
    const r = max(-1, min(1, dot(dx, dy) / den)), t = r * sqrt((n - 2) / (1 - r * r)), h = normUp((1 - conf) / 2) / sqrt(n - 3);
    return { r, n, t, p: abs(r) === 1 ? 0 : 2 * tSf(abs(t), n - 2), lo: Math.tanh(Math.atanh(r) - h), hi: Math.tanh(Math.atanh(r) + h) };
  };
  const spearman = (x, y) => corr(ranks(x).r, ranks(y).r);   // p 值為 t 近似，同 R 的 exact = FALSE
  const blandAltman = (x, y) => { const d = x.map((v, i) => v - y[i]), m = mean(d), s = sd(d); return { bias: m, sd: s, lo: m - 1.96 * s, hi: m + 1.96 * s }; };
  const inverse = A => {
    const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i; r < n; r++) if (abs(M[r][i]) > abs(M[p][i])) p = r;
      [M[i], M[p]] = [M[p], M[i]];
      const d = M[i][i]; need(abs(d) > 1e-12, '預測變數沒有變異或完全共線，無法估計');
      M[i] = M[i].map(v => v / d);
      for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i]; M[r] = M[r].map((v, j) => v - f * M[i][j]); }
    }
    return M.map(r => r.slice(n));
  };
  const wls = (X, y, w) => {
    const I = X[0].map((_, i) => i), V = inverse(I.map(i => I.map(j => sum(X.map((r, m) => w[m] * r[i] * r[j]))))), g = I.map(i => sum(X.map((r, m) => w[m] * r[i] * y[m])));
    return { b: V.map(r => dot(r, g)), V };
  };
  const ols = (X, y) => {   // X 每列含截距 1
    need(y.length > X[0].length, '資料筆數必須多於迴歸係數個數');
    const { b, V } = wls(X, y, y.map(() => 1)), res = y.map((v, i) => v - dot(X[i], b)), my = mean(y), sse = dot(res, res), sst = sum(y.map(v => (v - my) ** 2)), df = y.length - b.length, mse = sse / df;
    const se = b.map((_, i) => sqrt(mse * V[i][i])), t = b.map((v, i) => v / se[i]), r2 = 1 - sse / sst;
    return { b, V, se, t, p: t.map(v => 2 * tSf(abs(v), df)), res, df, mse, s: sqrt(mse), r2, r2adj: 1 - (1 - r2) * (y.length - 1) / df, tc: tUp(0.025, df) };
  };
  const logistic = (X, y) => {
    let b = X[0].map(() => 0), V;
    for (let it = 0; it < 50; it++) {
      const e = X.map(r => dot(r, b)), p = e.map(v => 1 / (1 + exp(-v))), w = p.map(v => v * (1 - v));
      need(w.every(v => v > 1e-10), '資料出現完全分離（complete separation），最大概似估計不存在；可考慮 Firth 迴歸');
      const nb = wls(X, e.map((v, i) => v + (y[i] - p[i]) / w[i]), w), d = max(...nb.b.map((v, i) => abs(v - b[i])));
      b = nb.b; V = nb.V; if (d < 1e-10) break;
    }
    const pr = X.map(r => 1 / (1 + exp(-dot(r, b)))), se = b.map((_, i) => sqrt(V[i][i])), z = b.map((v, i) => v / se[i]);
    return { b, se, z, p: z.map(v => 2 * normSf(abs(v))), fit: pr, ll: sum(pr.map((v, i) => log(y[i] ? v : 1 - v))) };
  };

  /* ---------- 診斷與 ROC ---------- */
  const roc = (score, y) => {   // 分數越高越傾向陽性
    const P = score.filter((_, i) => y[i]), N = score.filter((_, i) => !y[i]);
    need(P.length >= 2 && N.length >= 2, '有病與無病者都至少需要 2 人');
    const psi = (a, b) => a > b ? 1 : a === b ? 0.5 : 0, v10 = P.map(a => mean(N.map(b => psi(a, b)))), v01 = N.map(b => mean(P.map(a => psi(a, b))));
    const auc = mean(v10), se = sqrt(variance(v10) / P.length + variance(v01) / N.length);  // DeLong
    const pts = [Infinity, ...[...new Set(score)].sort((a, b) => b - a)].map(c => ({ c, tpr: P.filter(v => v >= c).length / P.length, fpr: N.filter(v => v >= c).length / N.length }));
    return { auc, se, lo: max(0, auc - 1.959964 * se), hi: min(1, auc + 1.959964 * se), pts, best: pts.reduce((m, v) => v.tpr - v.fpr > m.tpr - m.fpr ? v : m) };
  };

  /* ---------- 存活分析 ---------- */
  const eventTimes = (t, e) => [...new Set(t.filter((_, i) => e[i]))].sort((a, b) => a - b);
  const km = (t, e, conf = 0.95) => {
    const z = normUp((1 - conf) / 2); let S = 1, g = 0;
    const steps = eventTimes(t, e).map(u => {
      const n = t.filter(v => v >= u).length, d = t.filter((v, i) => v === u && e[i]).length;
      S *= 1 - d / n; g += d / (n * (n - d));
      const h = z * sqrt(g);
      return { t: u, n, d, S, lo: S ? S * exp(-h) : 0, hi: S ? min(1, S * exp(h)) : 0, se: S ? S * sqrt(g) : 0 };  // Greenwood，log 轉換 CI（R 預設）
    });
    /* S 剛好等於 0.5 時，依慣例取該平台的中點（同 R survfit） */
    const i = steps.findIndex(s => s.S <= 0.5 + 1e-12), at = steps[i];
    return { steps, median: !at ? null : abs(at.S - 0.5) < 1e-12 && steps[i + 1] ? (at.t + steps[i + 1].t) / 2 : at.t };
  };
  const logrank = (t, e, g) => {
    let O = 0, E = 0, V = 0;
    for (const u of eventTimes(t, e)) {
      let n = 0, n1 = 0, d = 0, d1 = 0;
      t.forEach((v, i) => { if (v >= u) { n++; n1 += g[i]; if (v === u && e[i]) { d++; d1 += g[i]; } } });
      O += d1; E += d * n1 / n; if (n > 1) V += d * n1 / n * (1 - n1 / n) * (n - d) / (n - 1);
    }
    need(V > 0, '兩組需有重疊的追蹤時間與至少一個事件');
    const x2 = (O - E) ** 2 / V;
    return { O, E, V, x2, p: chiSf(x2, 1) };
  };
  const cox = (t, e, x) => {   // 單一共變數，Efron 處理同時間事件
    let b = 0, I = 0; const ut = eventTimes(t, e);
    for (let it = 0; it < 50; it++) {
      let U = 0; I = 0;
      for (const u of ut) {
        let s0 = 0, s1 = 0, s2 = 0, d0 = 0, d1 = 0, d2 = 0, d = 0, xs = 0;
        t.forEach((v, i) => { if (v >= u) { const w = exp(b * x[i]); s0 += w; s1 += w * x[i]; s2 += w * x[i] ** 2; if (v === u && e[i]) { d++; xs += x[i]; d0 += w; d1 += w * x[i]; d2 += w * x[i] ** 2; } } });
        U += xs;
        for (let l = 0; l < d; l++) { const f = l / d, a = s0 - f * d0, m = (s1 - f * d1) / a; U -= m; I += (s2 - f * d2) / a - m * m; }
      }
      need(I > 1e-9 && abs(b) < 15, '風險比無法估計（其中一組可能沒有事件）');
      const step = U / I; b += step; if (abs(step) < 1e-10) break;
    }
    const se = 1 / sqrt(I), z = b / se;
    return { b, se, z, hr: exp(b), lo: exp(b - 1.959964 * se), hi: exp(b + 1.959964 * se), p: 2 * normSf(abs(z)) };
  };

  /* ---------- 檢定力與樣本數 ---------- */
  const powerT = (d, n1, n2, alpha = 0.05) => { const v = n1 + n2 - 2, nc = abs(d) * sqrt(n1 * n2 / (n1 + n2)), c = tUp(alpha / 2, v); return 1 - nctCdf(c, v, nc) + nctCdf(-c, v, nc); };
  const powerPaired = (dz, n, alpha = 0.05) => { const nc = abs(dz) * sqrt(n), c = tUp(alpha / 2, n - 1); return 1 - nctCdf(c, n - 1, nc) + nctCdf(-c, n - 1, nc); };
  const powerAnova = (f, k, n, alpha = 0.05) => ncfSf(fUp(alpha, k - 1, k * (n - 1)), k - 1, k * (n - 1), f * f * k * n);
  const powerProp = (p1, p2, n, alpha = 0.05) => normCdf((sqrt(n) * abs(p1 - p2) - normUp(alpha / 2) * sqrt((p1 + p2) * (1 - (p1 + p2) / 2))) / sqrt(p1 * (1 - p1) + p2 * (1 - p2)));
  /* 最小整數 n 使 power(n) >= target：先倍增再二分 */
  const solveN = (power, target, lo = 2) => {
    let hi = max(4, lo); while (power(hi) < target) { hi *= 2; need(hi < 2e6, '效果量太小，所需樣本數超出計算範圍'); }
    while (lo < hi) { const m = floor((lo + hi) / 2); power(m) >= target ? hi = m : lo = m + 1; }
    return hi;
  };
  const nEvents = (hr, alpha, power, frac = 0.5) => (normUp(alpha / 2) + normUp(1 - power)) ** 2 / (frac * (1 - frac) * log(hr) ** 2);   // Schoenfeld
  const nCorr = (r, alpha, power) => ((normUp(alpha / 2) + normUp(1 - power)) / Math.atanh(r)) ** 2 + 3;
  /* 不劣性，單側 alpha；diff 為假設真實差（正值代表試驗組較好），margin > 0 */
  const nNIMean = (sd, margin, diff, alpha, power) => 2 * (sd * (normUp(alpha) + normUp(1 - power)) / (margin + diff)) ** 2;
  const nNIProp = (pT, pC, margin, alpha, power) => (normUp(alpha) + normUp(1 - power)) ** 2 * (pT * (1 - pT) + pC * (1 - pC)) / (margin + pT - pC) ** 2;

  /* ---------- 臨床試驗 ---------- */
  /* 等資訊量群集逐次設計：回傳每次期中分析後的累積跨界機率。drift 為最終分析的 E[Z] */
  const seqCross = (bounds, drift = 0) => {
    const K = bounds.length, th = drift / sqrt(K), N = 200; let grid, f, out = [], cum = 0;
    bounds.forEach((c, k) => {
      const L = c * sqrt(k + 1), h = 2 * L / N, s = [...Array(N + 1)].map((_, i) => -L + i * h);
      const dens = k === 0 ? s.map(v => normPdf(v, th)) : s.map(v => { let a = 0; for (let i = 0; i <= N; i++) a += f[i] * normPdf(v - grid.s[i], th) * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2); return a * grid.h / 3; });
      let inside = 0; for (let i = 0; i <= N; i++) inside += dens[i] * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2); inside *= h / 3;
      cum = 1 - inside; out.push(cum); grid = { s, h }; f = dens;
    });
    return out;
  };
  const seqBounds = (K, alpha, type) => { const mk = c => [...Array(K)].map((_, k) => type === 'obf' ? c * sqrt(K / (k + 1)) : c); let lo = 1, hi = 6; for (let i = 0; i < 45; i++) { const m = (lo + hi) / 2; seqCross(mk(m)).at(-1) > alpha ? lo = m : hi = m; } return mk((lo + hi) / 2); };
  /* 2×2 交叉生體相等性：由 GMR、個體內 CV、總人數（序列平衡）求 CI */
  const be = (gmr, cv, n, conf = 0.9) => { need(n >= 4 && n % 2 === 0, '總人數須為至少 4 的偶數（兩序列平衡）'); const se = sqrt(2 * log(1 + cv * cv) / n), c = tUp((1 - conf) / 2, n - 2), l = log(gmr); return { lo: exp(l - c * se), hi: exp(l + c * se), se, p: max(tSf((l - log(0.8)) / se, n - 2), tSf((log(1.25) - l) / se, n - 2)) }; };

  /* ---------- 統合分析 ---------- */
  const meta = (yi, sei) => {
    const k = yi.length; need(k >= 2 && k === sei.length, '至少需要 2 個研究，且估計值與標準誤筆數相同'); need(sei.every(s => s > 0), '標準誤必須大於 0');
    const pool = t2 => { const w = sei.map(s => 1 / (s * s + t2)), W = sum(w), est = dot(w, yi) / W, se = 1 / sqrt(W); return { est, se, lo: est - 1.959964 * se, hi: est + 1.959964 * se, p: 2 * normSf(abs(est / se)), w: w.map(v => v / W) }; };
    const fixed = pool(0), w = sei.map(s => 1 / (s * s)), Q = sum(yi.map((y, i) => w[i] * (y - fixed.est) ** 2)), W = sum(w);
    const tau2 = max(0, (Q - (k - 1)) / (W - dot(w, w) / W));   // DerSimonian–Laird
    return { fixed, random: pool(tau2), Q, df: k - 1, pQ: chiSf(Q, k - 1), I2: Q > 0 ? max(0, (Q - (k - 1)) / Q) : 0, tau2 };
  };

  /* ---------- Bootstrap 與蒙地卡羅 ---------- */
  const bca = (reps, est, u, conf = 0.95) => {   // u：各觀察值的影響值除以 n（jackknife）
    const z0 = -normUp(reps.filter(v => v < est).length / reps.length), a = sum(u.map(v => v ** 3)) / (6 * sum(u.map(v => v * v)) ** 1.5), z = normUp((1 - conf) / 2);
    const at = q => quantile(reps, normCdf(z0 + (z0 + q) / (1 - a * (z0 + q))));
    return { z0, a, lo: at(-z), hi: at(z) };
  };
  /* groups：一組或兩組資料，各組分開重抽；stat(groups) 回傳一個數字 */
  const bootstrap = (groups, stat, B, u, conf = 0.95) => {
    need(groups.every(g => g.length >= 3), '每組至少需要 3 筆資料');
    const est = stat(groups), reps = [...Array(B)].map(() => stat(groups.map(g => g.map(() => g[floor(u() * g.length)]))));
    need(Number.isFinite(est) && reps.every(Number.isFinite) && sd(reps) > 0, '重抽結果沒有變異或無法計算，請檢查資料');
    const infl = groups.flatMap((g, k) => { const j = g.map((_, i) => stat(groups.map((h, m) => m === k ? h.filter((_, q) => q !== i) : h))), m = mean(j); return j.map(v => (g.length - 1) * (m - v) / g.length); });
    return { est, reps, se: sd(reps), bias: mean(reps) - est, lo: quantile(reps, (1 - conf) / 2), hi: quantile(reps, (1 + conf) / 2), infl };
  };
  /* 一室模式、間歇輸注、穩定狀態：游離濃度高於 MIC 的時間占給藥間隔的比例 */
  const fTmic = (dose, tau, tinf, cl, v, mic) => {
    const k = cl / v, css = dose / tinf / cl, mx = css * (1 - exp(-k * tinf)) / (1 - exp(-k * tau)), mn = mx * exp(-k * (tau - tinf));
    if (mx <= mic) return 0;
    return (tinf - (mn >= mic ? 0 : log((css - mn) / (css - mic)) / k) + min(tau - tinf, log(mx / mic) / k)) / tau;
  };

  /* ---------- 資訊準則與貝氏估計 ---------- */
  const ic = (m2ll, k, n) => { const aic = m2ll + 2 * k; return { aic, aicc: n > k + 1 ? aic + 2 * k * (k + 1) / (n - k - 1) : null, bic: m2ll + k * log(n) }; };
  const betaPdf = (x, a, b) => x <= 0 || x >= 1 ? 0 : exp(lgamma(a + b) - lgamma(a) - lgamma(b) + (a - 1) * log(x) + (b - 1) * log(1 - x));
  const betaUp = (q, a, b) => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; ibeta(m, a, b) < 1 - q ? lo = m : hi = m; } return (lo + hi) / 2; };
  const bayesNorm = (m0, s0, x, s) => { const p0 = 1 / (s0 * s0), p1 = 1 / (s * s), w = p1 / (p0 + p1); return { m: w * x + (1 - w) * m0, s: 1 / sqrt(p0 + p1), w }; };

  return { lgamma, normPdf, normSf, normCdf, normUp, tSf, tPdf, tUp, chiSf, chiPdf, chiUp, fSf, fPdf, fUp, binomPmf, binomCdf, poisPmf, poisCdf, nctCdf, ncfSf, tukeySf, tukeyUp, rng, sum, mean, variance, sd, quantile, median, describe, ranks, summ, tOne, tTwo, anova, welchAnova, levene, padjust, posthoc, mannWhitney, signedRank, kruskal, wilson, wald, propDiff, chisq, fisher, twoByTwo, mcnemar, corr, spearman, blandAltman, ols, logistic, roc, km, logrank, cox, powerT, powerPaired, powerAnova, powerProp, solveN, nEvents, nCorr, nNIMean, nNIProp, seqCross, seqBounds, be, meta, bca, bootstrap, fTmic, ic, betaPdf, betaCdf: ibeta, betaUp, bayesNorm };
})();
