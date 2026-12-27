/* 第一篇：統計基礎 */
(() => {
const { f, pv, pct, ci, nums, Plot, curve, hist, forest } = UI, S = Stats, T = String.raw;

CHAPTERS.push({
  id: 'descriptive', group: '統計基礎', title: '描述性統計', en: 'Descriptive statistics', tags: 'mean median SD SEM IQR 平均值 中位數 標準差 標準誤 四分位距 箱型圖 偏態 變數類型 離群值',
  intro: '在做任何檢定之前，先看懂資料的中心、分散程度與形狀。',
  goals: ['依變數類型選擇適當的摘要指標', '說明標準差（SD）與標準誤（SE）的差別', '判斷何時應報告中位數與四分位距'],
  plain: T`<p>描述性統計就是<strong>用幾個數字介紹一群人</strong>。最少要回答兩件事：大家通常在哪裡（中心），以及彼此差多少（分散程度）。</p>
<dl class="terms">
<dt>平均值 mean</dt><dd>全部加起來再除以人數。缺點是容易被極端值拉走：3、4、5、6、32 天的平均是 10 天，但五個人中有四個人不到 7 天。</dd>
<dt>中位數 median</dt><dd>從小排到大，站在正中間的那一位。上例的中位數是 5 天，比較像「一般人」的情況。</dd>
<dt>標準差 SD</dt><dd>每個人離平均值大約有多遠。SD 大，代表病人之間差異大。</dd>
<dt>標準誤 SE</dt><dd>「平均值」這個估計有多準。收的人越多，SE 越小。例如 SD 為 10、收 100 人時，SE 只有 1；病人之間的差異並沒有變小，只是平均值估得更準。</dd>
<dt>四分位距 IQR</dt><dd>去掉最低和最高的各四分之一，中間那一半的人所在的範圍。</dd>
</dl>
<p><strong>一句話記住：</strong>描述病人用 SD，描述估計的精確度用 SE；資料有長尾時，改用中位數與 IQR。</p>`,
  theory: T`<h3>先分清楚變數類型</h3>
<div class="tbl"><table><thead><tr><th>類型</th><th>例子</th><th>常用摘要</th></tr></thead><tbody>
<tr><td>連續 continuous</td><td>血壓、AUC、住院天數</td><td>平均值與 SD，或中位數與 IQR</td></tr>
<tr><td>名目 nominal</td><td>血型、用藥與否</td><td>人數與百分比</td></tr>
<tr><td>次序 ordinal</td><td>ECOG 體能狀態、疼痛分級</td><td>各級人數百分比、中位數</td></tr>
<tr><td>存活時間 time-to-event</td><td>至復發時間</td><td>Kaplan–Meier 中位存活時間</td></tr></tbody></table></div>
<h3>中心位置與分散程度</h3>
<p>平均值使用每一筆資料，因此容易被極端值拉動；中位數只看排序位置，較為穩健。</p>
$$\bar{x}=\frac{1}{n}\sum_{i=1}^{n}x_i \qquad s=\sqrt{\frac{\sum_{i=1}^{n}(x_i-\bar{x})^2}{n-1}}$$
<p>分母使用 $n-1$（自由度），是因為樣本平均值已經用掉一個自由度；如此 $s^2$ 才是母體變異數 $\sigma^2$ 的不偏估計。</p>
$$\mathrm{IQR}=Q_3-Q_1 \qquad \mathrm{CV}=\frac{s}{\bar{x}}\times100\%$$
<h3>SD 與 SE 回答不同的問題</h3>
$$\mathrm{SE}(\bar{x})=\frac{s}{\sqrt{n}}$$
<p>SD 描述<strong>個體之間</strong>有多分散，不會因樣本數增加而系統性變小；SE 描述<strong>平均值估計</strong>有多精確，樣本數越大就越小。描述病人特徵時應報告 SD。</p>`,
  when: ['平均值與 SD：連續變數，且分布大致對稱', '中位數與 IQR：明顯偏態、有離群值或次序變數', 'CV：比例尺度（ratio scale）且數值皆為正，例如藥物濃度'],
  limits: ['以 mean ± SE 呈現病人特徵，會讓資料看起來比實際更集中', '離群值不可只因「看起來怪」就刪除，應先查證來源並做敏感度分析', '平均值與 SD 相同的資料，分布形狀可以完全不同，因此務必畫圖'],
  example: T`<h3>住院天數（模擬資料）</h3><p>15 位病人的住院天數為 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9, 11, 14, 21, 38 天。平均值為 9.9 天、SD 為 9.1 天，但中位數只有 7 天（IQR 5 至 10 天）。</p>
<p>若以「9.9 ± 9.1 天」描述，隱含的對稱範圍會延伸到接近 0 甚至負值，並不合理。住院天數典型呈右偏，較好的寫法是「中位數 7 天（IQR 5–10）」。不過，若研究目的是估計總床日數或成本，平均值仍有意義，因為總量等於平均值乘以人數。</p>`,
  lab: {
    title: '改變分布形狀，觀察平均值與中位數', desc: '拖動偏態滑桿，看平均值如何被長尾拉走。資料為電腦模擬。',
    inputs: [{ id: 'n', label: '樣本數 $n$', min: 10, max: 1000, step: 10, value: 200 }, { id: 'm', label: '母體平均值', min: 60, max: 180, step: 1, value: 120 }, { id: 's', label: '母體標準差', min: 2, max: 30, step: 1, value: 15 }, { id: 'k', label: '右偏程度', min: 0, max: 1, step: 0.05, value: 0.5 }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const u = S.rng(v.seed * 7919), k = v.k, x = [...Array(v.n)].map(() => { const z = u.norm(); return v.m + v.s * (k ? (Math.exp(k * z) - Math.exp(k * k / 2)) / Math.sqrt((Math.exp(k * k) - 1) * Math.exp(k * k)) : z); });
      const d = S.describe(x), lo = v.m - 4 * v.s, hi = v.m + 6 * v.s, b = hist(x, lo, hi, 40), top = Math.max(...b.map(c => c.n)) * 1.25;
      const p = Plot({ x: [lo, hi], y: [0, top], title: '模擬資料的直方圖', ylab: '人數', h: 260 }).bars(b.map(c => ({ ...c, y: c.n })), 1).v(d.mean, `平均值 ${f(d.mean, 1)}`).v(d.median, `中位數 ${f(d.median, 1)}`, 1);
      const w = [Math.min(...x.filter(a => a >= d.q1 - 1.5 * d.iqr)), Math.max(...x.filter(a => a <= d.q3 + 1.5 * d.iqr))];
      const q = Plot({ x: [lo, hi], y: [0, 2], yt: [], title: '箱型圖', xlab: '測量值', h: 130 });
      q.seg(w[0], 1, d.q1, 1).seg(d.q3, 1, w[1], 1).raw(`<rect x="${q.X(d.q1)}" y="${q.Y(1.6)}" width="${q.X(d.q3) - q.X(d.q1)}" height="${q.Y(.4) - q.Y(1.6)}" fill="var(--wash)" stroke="var(--ink)" stroke-width="1.5"><title>Q1 ${f(d.q1, 1)}，Q3 ${f(d.q3, 1)}</title></rect>`).seg(d.median, .4, d.median, 1.6, 'ink', 3).dots(d.outliers.filter(a => a < hi).map(a => [a, 1, `離群值 ${f(a, 1)}`]), 2);
      return { plots: [p, q], stats: [['平均值', f(d.mean, 1)], ['中位數', f(d.median, 1)], ['SD', f(d.sd, 1)], ['SE', f(d.se)], ['IQR', ci(d.q1, d.q3, 1)], ['偏態係數', f(d.skew)]], say: Math.abs(d.skew) > 1 ? '偏態明顯，建議報告中位數與 IQR。' : '分布大致對稱，平均值與 SD 是合適的摘要。試著增加樣本數：SE 變小，SD 則大致不變。' };
    }
  },
  calc: {
    title: '描述統計計算器', desc: '貼上資料，以逗號、空白或換行分隔。',
    inputs: [{ id: 'x', type: 'area', label: '資料', value: '3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9, 11, 14, 21, 38' }],
    run(v) { const d = S.describe(nums(v.x)); return { stats: [['$n$', d.n], ['平均值', f(d.mean)], ['SD', f(d.sd)], ['SE', f(d.se)], ['中位數', f(d.median)], ['$Q_1$ 至 $Q_3$', ci(d.q1, d.q3)], ['最小至最大', ci(d.min, d.max)], ['CV', d.min > 0 ? pct(d.cv) : '不適用'], ['偏態係數', f(d.skew)], ['離群值（1.5×IQR）', d.outliers.join('、') || '無']], say: '四分位數採線性內插法（R 的 <code>quantile</code> 預設 type 7），其他軟體可能略有差異。' }; }
  },
  r: T`los <- c(3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9, 11, 14, 21, 38)

mean(los); sd(los)
sd(los) / sqrt(length(los))   # 標準誤 SE
quantile(los)                 # 最小值、Q1、中位數、Q3、最大值
IQR(los)

par(mfrow = c(1, 2))
hist(los, main = "住院天數", xlab = "天")
boxplot(los, horizontal = TRUE)`,
  quiz: [
    { q: '研究者將樣本數由 25 增加為 100，預期哪一項會明顯縮小？', o: ['樣本標準差 SD', '平均值的標準誤 SE', '母體標準差', '四分位距 IQR'], a: 1, why: 'SE 等於 $s/\\sqrt{n}$，樣本數變 4 倍時 SE 約減半。SD 與 IQR 描述個體差異，只會隨抽樣小幅波動，不會系統性變小。' },
    { q: '某藥的血中濃度呈明顯右偏，表 1 應優先報告什麼？', o: ['平均值 ± SE', '平均值 ± SD', '中位數（IQR），或幾何平均值與幾何 CV', '只報告最大值'], a: 2, why: '右偏資料以中位數與 IQR 較能代表典型病人。藥動學參數常近似對數常態，幾何平均值與幾何 CV 也是標準作法。' },
    { q: '計算樣本變異數時，分母為何用 $n-1$？', o: ['讓數值看起來比較大', '因為少了一筆遺漏值', '讓 $s^2$ 成為 $\\sigma^2$ 的不偏估計', '因為資料必須是常態'], a: 2, why: '離差是對樣本平均值計算，會比對真正的母體平均值來得小；除以 $n-1$ 可修正這個低估，而且不需要常態假設。' }],
  refs: ['altman', 'rosner', 'glantz']
});

const DIST = {
  normal: ['常態', v => ({ pdf: x => S.normPdf(x, v.a, v.b), sf: x => S.normSf((x - v.a) / v.b) })],
  t: ['t', v => ({ pdf: x => S.tPdf(x, v.a), sf: x => S.tSf(x, v.a) })],
  chisq: ['卡方', v => ({ sf: x => S.chiSf(x, v.a) })], f: ['F', v => ({ sf: x => S.fSf(x, v.a, v.b) })],
  binom: ['二項', v => ({ pmf: x => S.binomPmf(x, v.a, v.b), cdf: x => x < 0 ? 0 : S.binomCdf(x, v.a, v.b) })], pois: ['Poisson', v => ({ pmf: x => S.poisPmf(x, v.a), cdf: x => S.poisCdf(x, v.a) })]
};
CHAPTERS.push({
  id: 'distributions', group: '統計基礎', title: '機率分布', en: 'Probability distributions', tags: 'normal binomial Poisson t chi-square F 常態分布 二項分布 卜瓦松 z 分數 標準化 對數常態',
  intro: '用數學模型描述隨機變異，是計算 p 值與信賴區間的基礎。',
  goals: ['用常態分布與 $z$ 分數計算機率', '辨認何時使用二項與 Poisson 分布', '說明 $t$、$\\chi^2$ 與 $F$ 分布的用途'],
  plain: T`<p>機率分布是一張<strong>「各種結果各有多常出現」的地圖</strong>。知道地圖長什麼樣子，才能判斷眼前的數字是常見還是少見。</p>
<dl class="terms">
<dt>常態分布</dt><dd>中間多、兩邊少的鐘形，例如成人身高。</dd>
<dt>z 分數</dt><dd>離平均值幾個標準差。若平均身高 170 公分、SD 6 公分，182 公分的 z 就是 2，只有約 2.3% 的人比他高。</dd>
<dt>二項分布</dt><dd>固定人數中「有幾個人發生」。例如 20 人用藥，會有幾人出現皮疹。</dd>
<dt>Poisson 分布</dt><dd>固定時間內「發生幾次」。例如藥局一天接到幾通用藥諮詢電話。</dd>
<dt>t、卡方、F 分布</dt><dd>它們描述的不是病人的數值，而是<strong>檢定統計量</strong>在「其實沒有差異」時會怎麼變動，用來查出 p 值。</dd>
<dt>自由度 df</dt><dd>可以自由變動的資訊數量。知道三個數的平均後，只要再知道其中兩個，第三個就被決定了，所以自由度是 2。</dd>
</dl>`,
  theory: T`<h3>常態分布 Normal</h3>
$$f(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\left[-\frac{(x-\mu)^2}{2\sigma^2}\right] \qquad z=\frac{x-\mu}{\sigma}$$
<p>約 68% 的數值落在 $\mu\pm1\sigma$，95% 落在 $\mu\pm1.96\sigma$，99.7% 落在 $\mu\pm3\sigma$。標準化後的 $z$ 分數讓不同單位的測量得以比較。</p>
<h3>二項分布 Binomial</h3>
<p>$n$ 次獨立試驗、每次成功機率同為 $p$ 時，成功次數的分布：</p>
$$P(X=k)=\binom{n}{k}p^k(1-p)^{n-k} \qquad E(X)=np,\quad \mathrm{Var}(X)=np(1-p)$$
<h3>Poisson 分布</h3>
<p>單位時間或空間內，獨立發生的事件數：</p>
$$P(X=k)=\frac{e^{-\lambda}\lambda^k}{k!} \qquad E(X)=\mathrm{Var}(X)=\lambda$$
<h3>推論用的抽樣分布</h3>
<div class="tbl"><table><thead><tr><th>分布</th><th>由來</th><th>用途</th></tr></thead><tbody>
<tr><td>$t_\nu$</td><td>以樣本 SD 取代 $\sigma$ 的標準化平均值</td><td>平均值比較、迴歸係數</td></tr>
<tr><td>$\chi^2_k$</td><td>$k$ 個獨立標準常態變數的平方和</td><td>列聯表、log-rank 檢定</td></tr>
<tr><td>$F_{a,b}$</td><td>兩個獨立卡方變數各除以自由度後的比值</td><td>ANOVA、迴歸模型整體檢定</td></tr></tbody></table></div>`,
  when: ['常態：連續、對稱、鐘形；許多測量誤差近似常態', '二項：試驗次數固定、各次獨立、成功機率相同', 'Poisson：事件獨立、發生率固定，且平均數約等於變異數'],
  limits: ['藥物濃度、檢驗值與住院天數常為右偏，取對數後可能較接近常態', '同一病人的重複事件並不獨立，直接套用二項或 Poisson 會低估變異', '計數資料的變異數大於平均數（overdispersion）時，考慮負二項模型'],
  example: T`<h3>罕見不良反應要觀察多少人才看得到？</h3>
<p>某藥嚴重不良反應的真實發生率為 5%，若收 20 位受試者，一件都沒觀察到的機率為：</p>
$$P(X=0)=(1-0.05)^{20}=0.358$$
<p>也就是說，即使風險真實存在，仍有約 36% 的機會看到「0 件」。這說明小型試驗沒有看到不良反應，不代表藥物安全。由此衍生的「三的法則」（rule of three）指出：$n$ 人中觀察到 0 件時，發生率的單側 95% 信賴上限約為 $3/n$，此例約為 15%。</p>`,
  lab: [{
    title: '常態分布與區間機率', desc: '調整參數與區間，觀察陰影面積。',
    inputs: [{ id: 'm', label: '平均值 $\\mu$', min: 80, max: 160, step: 1, value: 120 }, { id: 's', label: '標準差 $\\sigma$', min: 5, max: 30, step: 1, value: 15 }, { id: 'a', label: '區間端點 1', min: 40, max: 220, step: 1, value: 105 }, { id: 'b', label: '區間端點 2', min: 40, max: 220, step: 1, value: 150 }],
    run(v) {
      const [a, b] = [Math.min(v.a, v.b), Math.max(v.a, v.b)], z = x => (x - v.m) / v.s, g = x => S.normPdf(x, v.m, v.s), p = S.normSf(z(a)) - S.normSf(z(b));
      return { plots: [Plot({ x: [40, 220], y: [0, g(v.m) * 1.12], xlab: '收縮壓（mmHg）', ylab: '機率密度' }).area(curve(g, a, b), 1, '所選區間').line(curve(g, 40, 220), 1, '機率密度')], stats: [['區間機率', pct(p)], ['$z_1$', f(z(a))], ['$z_2$', f(z(b))], ['區間以下', pct(S.normCdf(z(a)))], ['區間以上', pct(S.normSf(z(b)))]] };
    }
  }, {
    title: '二項分布與常態近似', desc: '當 $np$ 與 $n(1-p)$ 都夠大（常以 10 為準），二項分布接近常態。',
    inputs: [{ id: 'n', label: '試驗人數 $n$', min: 5, max: 100, step: 1, value: 20 }, { id: 'p', label: '發生機率 $p$', min: 0.01, max: 0.99, step: 0.01, value: 0.05, fmt: x => pct(x, 0) }],
    run(v) {
      const m = v.n * v.p, s = Math.sqrt(m * (1 - v.p)), lo = Math.max(0, Math.floor(m - 5 * s)), hi = Math.min(v.n, Math.ceil(m + 5 * s) + 1), ks = [...Array(hi - lo + 1)].map((_, i) => lo + i), y = ks.map(k => S.binomPmf(k, v.n, v.p));
      return { plots: [Plot({ x: [lo - .5, hi + .5], y: [0, Math.max(...y) * 1.15], xlab: '事件人數', ylab: '機率', xt: ks.filter((_, i) => i % Math.ceil(ks.length / 12) === 0) }).bars(ks.map((k, i) => ({ x0: k - .5, x1: k + .5, y: y[i], thin: true, tip: `${k} 人：${pct(y[i])}` })), 1, '二項機率').line(curve(x => S.normPdf(x, m, s), lo - .5, hi + .5), 2, '常態近似', { hover: false })], stats: [['期望人數 $np$', f(m, 1)], ['標準差', f(s)], ['一件都沒有', pct(S.binomPmf(0, v.n, v.p))], ['至少一件', pct(1 - S.binomPmf(0, v.n, v.p))]], say: Math.min(m, v.n - m) >= 10 ? '$np$ 與 $n(1-p)$ 皆至少為 10，常態近似合理。' : '$np$ 或 $n(1-p)$ 小於 10，常態近似不佳，宜用精確方法。' };
    }
  }, {
    title: 't 分布如何趨近常態', desc: '自由度越小，尾端越厚，需要更大的臨界值。',
    inputs: [{ id: 'v', label: '自由度 $\\nu$', min: 1, max: 60, step: 1, value: 4 }],
    run: v => ({ plots: [Plot({ x: [-5, 5], y: [0, .43], xlab: '統計量', ylab: '機率密度' }).line(curve(x => S.tPdf(x, v.v), -5, 5), 1, 't 分布').line(curve(x => S.normPdf(x), -5, 5), 2, '標準常態', { dash: true })], stats: [['$t_{0.975}$ 臨界值', f(S.tUp(.025, v.v), 3)], ['$z_{0.975}$ 臨界值', '1.960']] })
  }],
  calc: {
    title: '機率計算器', desc: '參數 1、2 依序為：常態 $\\mu,\\sigma$；$t$ 與 $\\chi^2$ 只用自由度；$F$ 兩個自由度；二項 $n,p$；Poisson 只用 $\\lambda$。',
    inputs: [{ id: 'd', type: 'select', label: '分布', value: 'normal', options: Object.entries(DIST).map(([k, v]) => [k, v[0]]) }, { id: 'a', type: 'number', label: '參數 1', value: 10 }, { id: 'b', type: 'number', label: '參數 2', value: 0.5 }, { id: 'x', type: 'number', label: '數值 $x$', value: 11 }],
    run(v) {
      const bad = { normal: v.b <= 0 && '標準差必須大於 0', t: v.a <= 0 && '自由度必須大於 0', chisq: v.a <= 0 && '自由度必須大於 0', f: (v.a <= 0 || v.b <= 0) && '兩個自由度都必須大於 0', binom: (!Number.isInteger(v.a) || v.a < 1 || v.a > 10000 || v.b < 0 || v.b > 1) && '二項分布的 n 須為 1 至 10000 的整數，p 須介於 0 與 1', pois: v.a <= 0 && 'λ 必須大於 0' }[v.d];
      if (bad) throw new Error(bad);
      const d = DIST[v.d][1](v);
      if (d.pmf) { if (!Number.isInteger(v.x) || v.x < 0) throw new Error('離散分布的 x 必須是非負整數'); return { stats: [['$P(X=x)$', f(d.pmf(v.x), 5)], ['$P(X\\le x)$', f(d.cdf(v.x), 5)], ['$P(X\\ge x)$', f(1 - d.cdf(v.x - 1), 5)]] }; }
      const u = v.x <= 0 && 'chisqf'.includes(v.d) ? 1 : d.sf(v.x);
      return { stats: [['$P(X\\le x)$', f(1 - u, 5)], ['$P(X>x)$', f(u, 5)], ...(d.pdf ? [['雙尾機率', f(2 * Math.min(u, 1 - u), 5)]] : [])] };
    }
  },
  r: T`# d = 密度或機率、p = 累積機率、q = 分位數、r = 隨機抽樣
pnorm(150, mean = 120, sd = 15)           # P(X <= 150)
pnorm(150, 120, 15) - pnorm(105, 120, 15) # P(105 < X <= 150)
qnorm(0.975)                              # 1.96

dbinom(0, size = 20, prob = 0.05)         # 20 人中 0 件不良反應
1 - pbinom(1, 20, 0.05)                   # 至少 2 件
ppois(4, lambda = 2, lower.tail = FALSE)  # 每月平均 2 件，出現 5 件以上

qt(0.975, df = 4)                         # t 臨界值`,
  quiz: [
    { q: '某檢驗值為常態分布，平均值 100、SD 10。約多少比例的人高於 120？', o: ['0.3%', '2.3%', '5%', '16%'], a: 1, why: '$z=(120-100)/10=2$，右尾機率 $P(Z>2)=0.0228$，約 2.3%。' },
    { q: '藥局每月平均發生 2 件調劑疏失，若要計算「下個月發生 5 件以上」的機率，最合適的模型是？', o: ['常態分布', '二項分布', 'Poisson 分布', '$F$ 分布'], a: 2, why: '這是固定期間內的事件計數，且沒有明確的試驗次數上限，適合 Poisson。$\\lambda=2$ 時 $P(X\\ge5)=0.053$。' },
    { q: '為何小樣本平均值推論用 $t$ 分布，而不是常態分布？', o: ['因為小樣本一定不是常態', '因為以樣本 SD 估計 $\\sigma$ 增加了不確定性', '因為 $t$ 分布比較容易計算', '因為樣本平均值有偏誤'], a: 1, why: '$\\sigma$ 未知而以 $s$ 代替，使統計量更分散，因此尾端較厚。自由度增加後，$t$ 會趨近標準常態。' }],
  refs: ['altman', 'rosner', 'nist']
});

const POP = {
  exp: ['指數（強烈右偏）', u => u.exp(), 1, 1, x => x < 0 ? 0 : Math.exp(-x), [0, 5]], unif: ['均勻', u => u() * 2, 1, 1 / Math.sqrt(3), x => x >= 0 && x <= 2 ? .5 : 0, [-.2, 2.2]],
  bi: ['雙峰', u => (u() < .5 ? 0 : 3) + u.norm(0, .5), 1.5, Math.sqrt(2.25 + .25), x => (S.normPdf(x, 0, .5) + S.normPdf(x, 3, .5)) / 2, [-2, 5]], norm: ['常態', u => u.norm(1, 1), 1, 1, x => S.normPdf(x, 1, 1), [-2.5, 4.5]]
};
CHAPTERS.push({
  id: 'clt', group: '統計基礎', title: '抽樣分布與中央極限定理', en: 'Sampling distributions and the central limit theorem', tags: 'CLT standard error 標準誤 大數法則 抽樣誤差 模擬',
  intro: '一個樣本的平均值會隨機波動。理解它如何波動，才能從樣本推論母體。',
  goals: ['區分母體分布、樣本分布與抽樣分布', '說明中央極限定理的內容與條件', '計算平均值的標準誤與相關機率'],
  plain: T`<p>想知道一鍋湯的鹹淡，不必整鍋喝完，攪勻後嚐一口就好。這一口就是<strong>樣本</strong>，整鍋湯就是<strong>母體</strong>。問題是：每次舀的一口都會有一點不同，差多少才算正常？</p>
<dl class="terms">
<dt>抽樣誤差</dt><dd>因為只看了一部分人，結果自然會有的上下浮動。它不是做錯了什麼。</dd>
<dt>抽樣分布</dt><dd>假如同樣的研究重做很多次，把每次得到的平均值收集起來畫成的圖。</dd>
<dt>標準誤 SE</dt><dd>這張圖的寬度，也就是平均值每次大約會浮動多少。</dd>
<dt>中央極限定理</dt><dd>就算個別病人的數值歪向一邊，只要人數夠多，「平均值」的分布仍會接近鐘形。這就是許多檢定能使用常態分布的理由。</dd>
</dl>
<p><strong>一句話記住：</strong>人越多，平均值越穩；但要讓誤差減半，人數必須變成 4 倍。</p>`,
  theory: T`<h3>三種分布</h3>
<ul><li><strong>母體分布</strong>：所有個體數值的分布，參數為 $\mu$、$\sigma$。</li><li><strong>樣本分布</strong>：手上這一批資料的分布。</li><li><strong>抽樣分布</strong>：若重複抽樣無限多次，每次都算一個統計量（例如平均值），這些統計量的分布。</li></ul>
<h3>樣本平均值的抽樣分布</h3>
<p>對獨立且同分布的樣本，不論母體形狀如何，只要變異數有限：</p>
$$E(\bar{X})=\mu \qquad \mathrm{SE}(\bar{X})=\frac{\sigma}{\sqrt{n}}$$
<h3>中央極限定理 Central limit theorem</h3>
$$\frac{\bar{X}-\mu}{\sigma/\sqrt{n}}\;\xrightarrow{\;d\;}\;N(0,1)\quad\text{當 } n\to\infty$$
<p>重點是<strong>平均值</strong>的分布趨近常態，而不是資料本身變成常態。母體越偏斜，需要的 $n$ 越大。若母體本身就是常態，任何 $n$ 下的 $\bar{X}$ 都精確地服從常態分布。</p>
<div class="note">SE 與 $\sqrt{n}$ 成反比：精確度要提高一倍（SE 減半），樣本數必須變成 4 倍。</div>`,
  when: ['觀察值彼此獨立（隨機抽樣或隨機分派）', '母體變異數有限', '樣本數足以克服母體的偏斜程度'],
  limits: ['「$n\\ge30$ 就夠」只是經驗法則；強烈偏態或極低比例需要更多樣本', '樣本再大也無法修正選樣偏差（selection bias）', '群集資料（同醫院、同病人重複測量）不獨立，用 $\\sigma/\\sqrt{n}$ 會低估 SE'],
  example: T`<h3>稽核平均等候時間</h3><p>門診領藥等候時間呈右偏，假設母體平均 20 分鐘、SD 18 分鐘。隨機抽查 81 人，樣本平均超過 24 分鐘的機率是多少？</p>
$$\mathrm{SE}=\frac{18}{\sqrt{81}}=2 \qquad z=\frac{24-20}{2}=2 \qquad P(\bar{X}>24)\approx0.023$$
<p>個別病人等超過 24 分鐘相當常見，但 81 人的<strong>平均值</strong>超過 24 分鐘則很少見。若真的觀察到這個結果，就有理由懷疑平均等候時間已經變長。</p>`,
  lab: {
    title: '親眼看見中央極限定理', desc: '選一個不像常態的母體，再逐步增加每次抽樣的人數。下圖為 3000 次模擬抽樣。',
    inputs: [{ id: 'p', type: 'select', label: '母體形狀', value: 'exp', options: Object.entries(POP).map(([k, v]) => [k, v[0]]) }, { id: 'n', label: '每次抽樣人數 $n$', min: 1, max: 100, step: 1, value: 5 }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const [, draw, mu, sd, pdf, r] = POP[v.p], u = S.rng(v.seed * 104729), means = [...Array(3000)].map(() => { let s = 0; for (let i = 0; i < v.n; i++) s += draw(u); return s / v.n; }), se = sd / Math.sqrt(v.n);
      const lo = mu - 4.5 * se, hi = mu + 4.5 * se, b = hist(means, lo, hi, 36), pk = curve(pdf, ...r, 300), top = Math.max(...b.map(c => c.y), S.normPdf(0, 0, se)) * 1.1;
      return { plots: [Plot({ x: r, y: [0, Math.max(...pk.map(q => q[1])) * 1.15], title: '母體分布', h: 170 }).area(pk, 3, null).line(pk, 3, '母體密度').v(mu, 'μ'), Plot({ x: [lo, hi], y: [0, top], title: '3000 個樣本平均值的分布', xlab: '樣本平均值', ylab: '密度', h: 270 }).bars(b, 1, '模擬結果').line(curve(x => S.normPdf(x, mu, se), lo, hi), 2, '常態近似', { hover: false })], stats: [['理論 SE', f(se, 3)], ['模擬平均值的 SD', f(S.sd(means), 3)], ['模擬的偏態係數', f(S.describe(means).skew)]] };
    }
  },
  calc: {
    title: '樣本平均值機率計算器', desc: '給定母體 $\\mu$、$\\sigma$ 與 $n$，計算樣本平均值高於或低於某數的機率（常態近似）。',
    inputs: [{ id: 'm', type: 'number', label: '母體平均值 $\\mu$', value: 20 }, { id: 's', type: 'number', label: '母體標準差 $\\sigma$', value: 18, min: 0.000001 }, { id: 'n', type: 'number', label: '樣本數 $n$', value: 81, min: 1, int: true }, { id: 'x', type: 'number', label: '樣本平均值 $\\bar{x}$', value: 24 }],
    run(v) { const se = v.s / Math.sqrt(v.n), z = (v.x - v.m) / se; return { stats: [['SE', f(se, 3)], ['$z$', f(z, 3)], ['$P(\\bar{X}>\\bar{x})$', f(S.normSf(z), 4)], ['$P(\\bar{X}\\le\\bar{x})$', f(S.normCdf(z), 4)], ['平均值的 95% 範圍', ci(v.m - 1.96 * se, v.m + 1.96 * se)]] }; }
  },
  r: T`set.seed(2026)
n <- 5
means <- replicate(3000, mean(rexp(n, rate = 1)))  # 母體為指數分布，平均 1、SD 1

mean(means)                 # 接近 1
sd(means); 1 / sqrt(n)      # 模擬 SE 與理論 SE

hist(means, breaks = 40, freq = FALSE)
curve(dnorm(x, 1, 1 / sqrt(n)), add = TRUE, lwd = 2)

pnorm(24, mean = 20, sd = 18 / sqrt(81), lower.tail = FALSE)`,
  quiz: [
    { q: '中央極限定理說的是什麼？', o: ['樣本夠大時，原始資料會變成常態', '樣本夠大時，樣本平均值的抽樣分布近似常態', '樣本夠大時，樣本平均值等於母體平均值', '所有生物資料都是常態'], a: 1, why: '定理談的是統計量的抽樣分布。收再多病人，住院天數本身仍然是右偏的。' },
    { q: '要將標準誤縮小為原來的三分之一，樣本數應為原來的幾倍？', o: ['3 倍', '6 倍', '9 倍', '27 倍'], a: 2, why: 'SE 與 $1/\\sqrt{n}$ 成正比，因此 $n$ 需變為 $3^2=9$ 倍。' },
    { q: '在 5 家醫院各收 200 位病人，直接用 $s/\\sqrt{1000}$ 計算 SE 的主要問題是？', o: ['樣本太大', '同院病人彼此相關，SE 會被低估', '資料必須是常態', '沒有問題'], a: 1, why: '同院病人較相似，有效樣本數小於 1000。應使用混合效應模型、GEE 或群集穩健標準誤。' }],
  refs: ['altman', 'rosner', 'nist']
});

CHAPTERS.push({
  id: 'ci', group: '統計基礎', title: '信賴區間', en: 'Confidence intervals', tags: 'CI 95% margin of error Wilson 比例 涵蓋率 coverage 精確度 三的法則',
  intro: '點估計加上不確定性，比單一 p 值提供更多臨床資訊。',
  goals: ['正確解釋 95% 信賴區間', '計算平均值與比例的信賴區間', '說明樣本數、變異與信賴水準對區間寬度的影響'],
  plain: T`<p>只說「降低 5 mmHg」就像只報一個點；加上信賴區間，等於同時交代<strong>這個數字有多不確定</strong>。</p>
<dl class="terms">
<dt>點估計</dt><dd>從資料算出來的單一最佳猜測，例如平均多降 5 mmHg。</dd>
<dt>95% 信賴區間</dt><dd>與資料相容性較高的數值範圍。例如「1 至 9」表示：真實效果小到 1、大到 9，都與資料說得通。</dd>
<dt>區間的寬窄</dt><dd>越窄代表估得越精確。收更多人、測量更穩定，區間就會變窄。</dd>
<dt>虛無值</dt><dd>代表「沒有差別」的數字。比較<strong>差異</strong>時是 0；比較<strong>比值</strong>（RR、OR、HR）時是 1，因為 1 倍就是一樣。</dd>
</dl>
<p><strong>怎麼讀：</strong>先看區間有沒有跨過虛無值，再看區間兩端在臨床上各代表什麼。HR 0.8（95% CI 0.6 至 1.1）跨過 1，表示可能降低風險，也可能沒有幫助。</p>
<p>比喻：信賴區間像套圈圈，真值是固定的柱子，每做一次研究就丟一個圈。95% 是指長期下來，約有 95% 的圈會套中。</p>`,
  theory: T`<h3>一般形式</h3>
$$\text{估計值} \pm \text{臨界值}\times\text{標準誤}$$
<h3>平均值</h3>
$$\bar{x}\pm t_{1-\alpha/2,\;n-1}\,\frac{s}{\sqrt{n}}$$
<h3>比例：建議使用 Wilson 區間</h3>
<p>教科書常見的 Wald 區間 $\hat{p}\pm z\sqrt{\hat{p}(1-\hat{p})/n}$ 在樣本小或比例接近 0、1 時涵蓋率不足，還可能超出 0 至 1。Wilson score 區間表現較佳：</p>
$$\frac{\hat{p}+\dfrac{z^2}{2n}\pm z\sqrt{\dfrac{\hat{p}(1-\hat{p})}{n}+\dfrac{z^2}{4n^2}}}{1+\dfrac{z^2}{n}}$$
<h3>「95%」是什麼意思？</h3>
<p>95% 指的是<strong>方法的長期表現</strong>：若重複同樣的研究很多次，約有 95% 的區間會包含真值。在頻率學派的架構下，真值是固定的，某一個已算出的區間要嘛包含、要嘛不包含真值，因此不宜說「真值有 95% 的機率落在此區間」。</p>
<p>實務上可解讀為：在模型假設成立下，區間內的數值與資料相容性較高，區間外較低。</p>`,
  when: ['觀察值獨立', '平均值：母體近似常態，或樣本數足夠讓中央極限定理成立', '比例：每人只有一個二元結果'],
  limits: ['信賴區間只反映抽樣誤差，不包含偏差、干擾或測量錯誤', '兩組各自的 95% CI 重疊，不代表差異不顯著；應直接計算<strong>差異</strong>的 CI', '95% CI 不是個別病人數值的範圍，那是參考區間或預測區間'],
  example: T`<h3>小型試驗的反應率（模擬資料）</h3><p>30 位病人中有 3 位有反應，反應率 10%。</p>
<ul><li>Wald 95% CI：−0.7% 至 20.7%，下限為負值，不合理。</li><li>Wilson 95% CI：3.5% 至 25.6%。</li></ul>
<p>資料與「幾乎無效」到「四分之一病人有效」都相容，此時下結論仍嫌過早。這正是點估計「10%」本身無法傳達的訊息。</p>`,
  lab: {
    title: '信賴區間的涵蓋率', desc: '每一條橫線是一次模擬研究的信賴區間；真值固定為 100。橘色代表沒有涵蓋真值。',
    inputs: [{ id: 'n', label: '樣本數 $n$', min: 3, max: 200, step: 1, value: 20 }, { id: 's', label: '標準差 $\\sigma$', min: 5, max: 40, step: 1, value: 15 }, { id: 'c', label: '信賴水準', min: 0.5, max: 0.99, step: 0.01, value: 0.95, fmt: x => pct(x, 0) }, { id: 'seed', type: 'button', label: '重做 50 次研究' }],
    run(v) {
      const u = S.rng(v.seed * 15485863), tc = S.tUp((1 - v.c) / 2, v.n - 1), one = () => { const x = [...Array(v.n)].map(() => u.norm(100, v.s)), m = S.mean(x), h = tc * S.sd(x) / Math.sqrt(v.n); return [m, h]; };
      const all = [...Array(1000)].map(one), miss = ([m, h]) => Math.abs(m - 100) > h, sh = all.slice(0, 50), R = Math.min(60, Math.max(...sh.map(([m, h]) => Math.abs(m - 100) + h)) * 1.05);
      const p = Plot({ x: [100 - R, 100 + R], y: [0, 55], yt: [], xlab: '平均值估計與信賴區間', h: 390, left: 16, label: '50 次模擬研究的信賴區間' }).v(100, '真值 100');
      sh.forEach(([m, h], i) => { const c = miss([m, h]) ? 2 : 1; p.seg(Math.max(100 - R, m - h), i + 1, Math.min(100 + R, m + h), i + 1, c, 2.5, `第 ${i + 1} 次：${ci(m - h, m + h, 1)}`).dots([[m, i + 1]], c, null, 3); });
      return { plots: [p], stats: [['圖中未涵蓋真值', `${sh.filter(miss).length} / 50`], ['1000 次模擬涵蓋率', pct(1 - all.filter(miss).length / 1000)], ['平均區間寬度', f(S.mean(all.map(a => 2 * a[1])))]], say: '提高信賴水準會讓區間變寬；增加樣本數則讓區間變窄，但長期涵蓋率仍等於所設定的信賴水準。' };
    }
  },
  calc: [{
    title: '平均值的信賴區間', inputs: [{ id: 'm', type: 'number', label: '樣本平均值', value: 98 }, { id: 's', type: 'number', label: '樣本標準差', value: 15, min: 0.000001 }, { id: 'n', type: 'number', label: '樣本數', value: 25, min: 2, int: true }, { id: 'c', type: 'number', label: '信賴水準（%）', value: 95, min: 50, max: 99.99 }],
    run(v) { const r = S.tOne(v, 0, v.c / 100); return { stats: [['SE', f(r.se, 3)], ['$t$ 臨界值', f(S.tUp((1 - v.c / 100) / 2, v.n - 1), 3)], [`${v.c}% CI`, ci(r.lo, r.hi)], ['誤差範圍', '± ' + f((r.hi - r.lo) / 2)]] }; }
  }, {
    title: '比例的信賴區間', inputs: [{ id: 'x', type: 'number', label: '事件人數', value: 3, min: 0, int: true }, { id: 'n', type: 'number', label: '總人數', value: 30, min: 1, int: true }, { id: 'c', type: 'number', label: '信賴水準（%）', value: 95, min: 50, max: 99.99 }],
    run(v) { const w = S.wilson(v.x, v.n, v.c / 100), a = S.wald(v.x, v.n, v.c / 100); return { plots: [forest([{ name: 'Wilson', est: w.p, ...w }, { name: 'Wald', est: a.p, ...a, col: 2 }], { x: [Math.min(0, a.lo) - .02, Math.min(1.05, Math.max(w.hi, a.hi) + .05)], ref: 0, xlab: '比例', left: 70 })], stats: [['比例', pct(w.p)], ['Wilson CI（建議）', `${pct(w.lo)} 至 ${pct(w.hi)}`], ['Wald CI', `${pct(a.lo)} 至 ${pct(a.hi)}`]] }; }
  }],
  r: T`# 平均值：由原始資料
x <- c(5.1, 6.3, 4.8, 7.2, 5.9, 6.6, 5.4, 8.1)
t.test(x)$conf.int

# 平均值：只有摘要統計量
m <- 98; s <- 15; n <- 25
m + c(-1, 1) * qt(0.975, n - 1) * s / sqrt(n)

# 比例：Wilson 區間（關閉連續性校正）
prop.test(3, 30, correct = FALSE)$conf.int

# 比例：Clopper-Pearson 精確區間，較保守
binom.test(3, 30)$conf.int`,
  quiz: [
    { q: '新藥降低收縮壓的平均差異為 5 mmHg，95% CI 為 1 至 9。何者解讀最適當？', o: ['95% 的病人血壓會下降 1 至 9 mmHg', '真實平均差異有 95% 機率介於 1 至 9', '在假設成立下，資料與 1 至 9 mmHg 的平均差異較相容，且排除 0', '重做研究時，95% 的平均差異會落在 1 至 9'], a: 2, why: 'CI 談的是平均效果而非個別病人；95% 指方法的長期涵蓋率，不是這個特定區間的機率，也不是未來研究結果的範圍。' },
    { q: '其他條件不變，將信賴水準由 95% 提高到 99%，區間會如何？', o: ['變窄', '變寬', '不變', '中心位置改變'], a: 1, why: '臨界值變大（$z$ 由 1.96 變為 2.58），區間隨之變寬。想更有把握涵蓋真值，就得接受較不精確的陳述。' },
    { q: '100 人使用新藥後沒有人發生嚴重不良反應，發生率的單側 95% 上限約為多少？', o: ['0%', '1%', '3%', '10%'], a: 2, why: '依三的法則，上限約為 $3/n=3/100=3\\%$。沒有觀察到事件，不等於風險為零。' }],
  refs: ['wilson', 'greenland', 'altman']
});

CHAPTERS.push({
  id: 'testing', group: '統計基礎', title: '假設檢定與 p 值', en: 'Hypothesis testing and p-values', tags: 'null hypothesis type I error type II error alpha beta power significance 虛無假設 對立假設 型一錯誤 型二錯誤 顯著水準 單尾 雙尾 p value',
  intro: 'p 值衡量資料與虛無假設有多不相容，但它不是效果大小，也不是假設為真的機率。',
  goals: ['寫出虛無與對立假設', '正確定義 p 值、型一與型二錯誤', '區分統計顯著與臨床重要'],
  plain: T`<p>假設檢定很像<strong>法庭審判</strong>：先假定被告無罪（沒有效果），再看證據是否強到讓這個假定難以成立。</p>
<dl class="terms">
<dt>虛無假設 H₀</dt><dd>「沒有差別」的預設立場，等於無罪推定。</dd>
<dt>p 值</dt><dd>如果真的沒有差別，得到目前這麼極端或更極端結果的機率。擲一枚公正的硬幣 10 次，全部同一面的機率約 0.2%；真的發生時，你會開始懷疑硬幣不公正。</dd>
<dt>顯著水準 α</dt><dd>事先訂好的門檻，通常是 0.05。p 值不大於它，就稱為「統計上顯著」。</dd>
<dt>型一錯誤</dt><dd>冤枉好人：藥其實沒效，卻說有效。</dd>
<dt>型二錯誤</dt><dd>放走壞人：藥其實有效，卻沒有發現。</dd>
<dt>檢定力 power</dt><dd>藥真的有效時，研究能夠發現的機率。</dd>
</dl>
<p><strong>一句話記住：</strong>p 值小，代表資料和「沒有差別」不太合；它不會告訴你差多少，也不會告訴你重不重要。「不顯著」是證據不足，不等於證明無效。</p>`,
  theory: T`<h3>基本流程</h3>
<ol><li>設定虛無假設 $H_0$ 與對立假設 $H_1$，例如 $H_0:\mu_1=\mu_2$。</li><li>事先決定顯著水準 $\alpha$（通常為雙尾 0.05）。</li><li>計算檢定統計量：</li></ol>
$$\text{檢定統計量}=\frac{\text{觀察到的估計值}-H_0\text{ 下的數值}}{\text{標準誤}}$$
<ol start="4"><li>計算 p 值：在 $H_0$ 與所有模型假設都成立時，得到<strong>與觀察結果一樣極端或更極端</strong>的檢定統計量的機率。</li><li>若 $p\le\alpha$ 則拒絕 $H_0$；同時報告效果量與信賴區間。</li></ol>
<h3>兩種錯誤</h3>
<div class="tbl"><table><thead><tr><th></th><th>$H_0$ 為真</th><th>$H_1$ 為真</th></tr></thead><tbody><tr><td>拒絕 $H_0$</td><td>型一錯誤，機率 $\alpha$</td><td>正確，檢定力 $1-\beta$</td></tr><tr><td>未拒絕 $H_0$</td><td>正確，機率 $1-\alpha$</td><td>型二錯誤，機率 $\beta$</td></tr></tbody></table></div>
<h3>與信賴區間的關係</h3>
<p>當兩者使用同一個標準誤與分布時，雙尾 $p<0.05$ 等同於 95% CI 不包含虛無值（差異為 0，或比值為 1）。</p>
<div class="note"><strong>p 值不是什麼：</strong>不是 $H_0$ 為真的機率、不是結果出於偶然的機率、不是效果大小，也不是結果可重現的機率。</div>`,
  when: ['假設與分析方法在看到資料前就已決定', '觀察值獨立，且符合所選檢定的分布假設', '單尾檢定只在事先有充分理由、且反方向結果與無效果同樣處理時使用'],
  limits: ['$p>0.05$ 不代表沒有差異，可能只是樣本數不足', '樣本數很大時，臨床上微不足道的差異也會顯著', '重複檢定多個終點、次族群或時間點，會使型一錯誤膨脹'],
  example: T`<h3>統計顯著不等於臨床重要</h3>
<p>兩項降壓藥試驗（假設情境，SD 皆為 12 mmHg）：</p>
<div class="tbl"><table><thead><tr><th>試驗</th><th>每組人數</th><th>平均差異</th><th>95% CI</th><th>p 值</th></tr></thead><tbody><tr><td>甲</td><td>10000</td><td>0.5 mmHg</td><td>0.2 至 0.8</td><td>0.003</td></tr><tr><td>乙</td><td>20</td><td>6 mmHg</td><td>−1.7 至 13.7</td><td>0.12</td></tr></tbody></table></div>
<p>甲試驗高度顯著，但 0.5 mmHg 幾乎沒有臨床意義。乙試驗不顯著，信賴區間卻同時包含「沒有效果」與「大幅有益」，正確結論是「尚無定論」，而非「無效」。</p>`,
  lab: {
    title: '型一錯誤、型二錯誤與檢定力', desc: '左側曲線為 $H_0$、右側為 $H_1$ 下的檢定統計量分布（兩獨立組、已知 SD 的 $z$ 檢定）。',
    inputs: [{ id: 'd', label: '真實平均差異', min: 0, max: 15, step: 0.5, value: 5 }, { id: 's', label: '標準差', min: 4, max: 25, step: 1, value: 12 }, { id: 'n', label: '每組樣本數', min: 5, max: 300, step: 5, value: 60 }, { id: 'a', label: '顯著水準 $\\alpha$', min: 0.001, max: 0.2, step: 0.001, value: 0.05 }, { id: 't', type: 'select', label: '檢定方向', value: '2', options: [['2', '雙尾'], ['1', '單尾（右）']] }],
    run(v) {
      const nc = v.d / (v.s * Math.sqrt(2 / v.n)), c = S.normUp(v.t === '2' ? v.a / 2 : v.a), hi = Math.max(5, nc + 4), g0 = x => S.normPdf(x), g1 = x => S.normPdf(x, nc), low = v.t === '2' ? S.normCdf(-c - nc) : 0, pw = S.normSf(c - nc) + low;
      const p = Plot({ x: [-4, hi], y: [0, .46], xlab: '檢定統計量 z', ylab: '機率密度', h: 320 });
      if (v.t === '2') p.area(curve(g0, -4, -c), 2, null, .5);
      p.area(curve(g0, c, hi), 2, 'α：型一錯誤', .5).area(curve(g1, v.t === '2' ? Math.max(-4, -c) : -4, c), 3, 'β：型二錯誤', .3).line(curve(g0, -4, hi), 2, 'H₀ 分布').line(curve(g1, -4, hi), 1, 'H₁ 分布').v(c, `臨界值 ${f(c)}`);
      return { plots: [p], stats: [['檢定力 $1-\\beta$', v.d ? pct(pw) : '不適用（無差異）'], ['$\\beta$', v.d ? pct(1 - pw) : '不適用'], ['標準化效果量 $d$', f(v.d / v.s)], ['統計量的期望值', f(nc)]], say: v.d ? '增加樣本數或效果量會讓兩條曲線分開；減小 $\\alpha$ 會降低型一錯誤，但在其他條件不變時會提高型二錯誤。' : '真實差異為 0 時兩條曲線重合，拒絕 $H_0$ 的機率就是 $\\alpha$。' };
    }
  },
  calc: {
    title: 'p 值計算器', desc: '由檢定統計量求 p 值。$z$ 不需要自由度，$F$ 需要兩個自由度。',
    inputs: [{ id: 'k', type: 'select', label: '統計量', value: 't', options: [['z', 'z'], ['t', 't'], ['c', '卡方 χ²'], ['f', 'F']] }, { id: 'x', type: 'number', label: '數值', value: 2.1 }, { id: 'a', type: 'number', label: '自由度 1', value: 38, min: 0.1 }, { id: 'b', type: 'number', label: '自由度 2（僅 F）', value: 20, min: 0.1 }],
    run(v) {
      if ('cf'.includes(v.k)) { if (v.x < 0) throw new Error('卡方與 F 統計量不可為負值'); const p = v.k === 'c' ? S.chiSf(v.x, v.a) : S.fSf(v.x, v.a, v.b); return { stats: [['p 值（右尾）', pv(p)], ['完整數值', p.toPrecision(5)]] }; }
      const p = v.k === 'z' ? S.normSf(v.x) : S.tSf(v.x, v.a), two = 2 * Math.min(p, 1 - p); return { stats: [['雙尾 p 值', pv(two)], ['右尾 p 值', pv(p)], ['左尾 p 值', pv(1 - p)], ['雙尾完整數值', two.toPrecision(5)]] };
    }
  },
  r: T`2 * pt(-abs(2.1), df = 38)                  # t 統計量的雙尾 p 值
2 * pnorm(-abs(1.96))                       # z 統計量
pchisq(6.2, df = 2, lower.tail = FALSE)     # 卡方
pf(4.1, df1 = 2, df2 = 27, lower.tail = FALSE)

# 模擬：H0 為真時，p 值呈均勻分布，約 5% 小於 0.05
set.seed(1)
p <- replicate(5000, t.test(rnorm(20), rnorm(20))$p.value)
mean(p < 0.05)`,
  quiz: [
    { q: '某試驗 $p=0.03$，最正確的解釋是？', o: ['$H_0$ 為真的機率是 3%', '新藥有效的機率是 97%', '若 $H_0$ 與模型假設成立，得到至少如此極端結果的機率是 3%', '有 3% 的病人沒有反應'], a: 2, why: 'p 值是在 $H_0$ 成立的條件下計算的資料機率，不能反過來當作假設的機率。' },
    { q: '某試驗每組 15 人，$p=0.20$，作者宣稱「兩藥療效相同」。最主要的問題是？', o: ['應該用單尾檢定', '未拒絕 $H_0$ 不等於證明相等，應檢視信賴區間與檢定力', '$p$ 值算錯了', '樣本數太多'], a: 1, why: '「沒有證據顯示有差異」不等於「有證據顯示沒有差異」。要證明相近，需要事先設定界值的等效性或不劣性設計。' },
    { q: '其他條件不變，將 $\\alpha$ 由 0.05 降為 0.01，會發生什麼？', o: ['檢定力上升', '型二錯誤機率上升', '效果量變大', '型一錯誤機率上升'], a: 1, why: '門檻更嚴格使型一錯誤減少，但更容易漏掉真正的效果，$\\beta$ 上升、檢定力下降。' }],
  refs: ['asa', 'greenland', 'absence']
});
})();
