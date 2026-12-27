/* 第三篇：關聯與模型 */
(() => {
const { esc, f, pv, pct, ci, nums, groups, binary, same, Plot, curve, forest } = UI, S = Stats, T = String.raw;
const CRCL = '35, 48, 52, 60, 71, 80, 88, 95, 104, 118', CL = '2.1, 2.9, 2.7, 3.6, 3.9, 4.8, 4.6, 5.5, 5.7, 6.9';
const range = (a, pad = .08) => { const lo = Math.min(...a), hi = Math.max(...a), d = (hi - lo || 1) * pad; return [lo - d, hi + d]; };
const add1 = x => x.map(v => [1, v]);

CHAPTERS.push({
  id: 'correlation', group: '關聯與模型', title: '相關分析', en: 'Correlation', tags: 'Pearson Spearman Bland-Altman agreement 相關係數 一致性 散布圖 共變異',
  intro: '量化兩個連續或次序變數一起變動的程度，並避免把相關當成因果或一致性。',
  goals: ['區分 Pearson 與 Spearman 相關', '辨認離群值與非線性對相關係數的影響', '說明為何相關不等於一致性'],
  plain: T`<p>相關分析在問：<strong>一個變數變大時，另一個是不是也跟著變大或變小？</strong></p>
<dl class="terms">
<dt>相關係數 r</dt><dd>介於 −1 與 1 之間。正號表示同方向變動，負號表示反方向；越接近 1 或 −1，點越集中在一條直線上，0 代表沒有直線關係。</dd>
<dt>Pearson</dt><dd>看<strong>直線</strong>關係，用原始數值計算。</dd>
<dt>Spearman</dt><dd>看<strong>名次</strong>是否一致，不要求直線，也比較不怕極端值。</dd>
<dt>r²</dt><dd>一個變數的差異，有多少比例能用另一個解釋。r = 0.5 時只有 25%。</dd>
<dt>一致性</dt><dd>兩種測量方法的<strong>數值是否真的接近</strong>。一支體重計永遠多 5 公斤，和標準機的相關仍是 1，但數值並不準。</dd>
</dl>
<p><strong>相關不等於因果：</strong>冰淇淋銷量和溺水人數會一起上升，是因為天氣熱，不是冰淇淋造成溺水。「天氣熱」就是干擾因子。</p>`,
  theory: T`<h3>Pearson 相關係數</h3>
$$r=\frac{\sum(x_i-\bar{x})(y_i-\bar{y})}{\sqrt{\sum(x_i-\bar{x})^2\sum(y_i-\bar{y})^2}}\qquad -1\le r\le1$$
<p>衡量<strong>直線</strong>關係的強度。檢定 $H_0:\rho=0$：</p>
$$t=r\sqrt{\frac{n-2}{1-r^2}}\qquad \mathrm{df}=n-2$$
<h3>信賴區間：Fisher z 轉換</h3>
$$z=\tanh^{-1}(r)=\tfrac12\ln\frac{1+r}{1-r}\qquad \mathrm{SE}(z)=\frac{1}{\sqrt{n-3}}$$
<p>先在 $z$ 尺度計算區間，再以 $\tanh$ 還原。</p>
<h3>Spearman 等級相關</h3>
<p>對排序後的等級計算 Pearson 相關，衡量<strong>單調</strong>關係，對離群值較不敏感，也適用於次序變數。</p>
<h3>一致性要用 Bland–Altman 分析</h3>
<p>比較兩種測量方法時，若 B 法永遠是 A 法的兩倍，$r$ 仍等於 1，但兩者完全不一致。應以差值對平均值作圖，並計算一致性界限（limits of agreement）：</p>
$$\bar{d}\pm1.96\,s_d$$`,
  when: ['Pearson：兩個連續變數、線性關係，推論時需近似雙變量常態', 'Spearman：次序變數、單調但非直線的關係，或有離群值', '每位受試者只貢獻一對資料'],
  limits: ['相關不等於因果；可能來自干擾因子、反向因果或選樣', '$r\\approx0$ 只代表沒有<strong>線性</strong>關係，U 形關係也可能得到 0', '合併異質族群可能製造或掩蓋相關，應依族群分別作圖', '樣本數很大時，$r=0.1$ 也會顯著，但只解釋 1% 的變異', '界定範圍會影響 $r$：$x$ 範圍越窄，$r$ 通常越小'],
  example: T`<h3>肌酸酐清除率與藥物清除率（模擬資料）</h3>
<p>10 位病人的肌酸酐清除率（CrCl, mL/min）與藥物清除率（CL, L/h）之間，Pearson $r=0.99$（95% CI 0.95 至 1.00，$p<0.001$），Spearman $\rho=0.98$。</p>
<p>這支持該藥主要由腎臟排除的假說，但不能只憑相關就決定劑量。要預測特定 CrCl 下的 CL，需要下一章的迴歸模型。</p>`,
  lab: {
    title: '同樣的 r，不同的故事', desc: '調整母體相關與樣本數，再加入一個離群值，比較 Pearson 與 Spearman 的反應。',
    inputs: [{ id: 'r', label: '母體相關 $\\rho$', min: -0.95, max: 0.95, step: 0.05, value: 0.5 }, { id: 'n', label: '樣本數 $n$', min: 5, max: 300, step: 5, value: 40 }, { id: 'k', type: 'select', label: '關係形狀', value: 'l', options: [['l', '直線'], ['m', '單調曲線（指數）'], ['u', 'U 形']] }, { id: 'o', type: 'select', label: '離群值', value: '0', options: [['0', '無'], ['1', '右下角加一點']] }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const u = S.rng(v.seed * 7717), x = [], y = []; for (let i = 0; i < v.n; i++) { const a = u.norm(), e = u.norm() * Math.sqrt(1 - v.r * v.r), b = v.r * a + e; x.push(a); y.push(v.k === 'l' ? b : v.k === 'm' ? Math.exp(1.2 * b) : v.r * (a * a - 1) + e); }
      if (v.o === '1') { x.push(5); y.push(-4); }
      const p = S.corr(x, y), s = S.spearman(x, y);
      return { plots: [Plot({ x: range(x), y: range(y), xlab: 'X', ylab: 'Y', h: 330 }).dots(x.map((a, i) => [a, y[i], `X ${f(a)}\nY ${f(y[i])}`, v.o === '1' && i === v.n ? 2 : 1]), 1)], stats: [['Pearson $r$', f(p.r)], ['95% CI', ci(p.lo, p.hi)], ['p 值', pv(p.p)], ['$r^2$', f(p.r ** 2)], ['Spearman $\\rho$', f(s.r)]], say: v.k === 'u' ? 'U 形關係下，兩變數明明有關，$r$ 卻可能接近 0。一定要先畫圖。' : v.o === '1' ? '單一離群值（橘色）對 Pearson 的影響通常遠大於 Spearman，樣本小時尤其明顯。' : '樣本數小時，每次抽樣的 $r$ 波動很大；按幾次「重新抽樣」感受一下。' };
    }
  },
  calc: {
    title: '相關與一致性計算器', desc: 'X 與 Y 需依相同順序排列。Bland–Altman 結果只在兩欄為<strong>同單位的同一種測量</strong>時才有意義。',
    inputs: [{ id: 'x', type: 'area', label: 'X', value: CRCL }, { id: 'y', type: 'area', label: 'Y', value: CL }],
    run(v) { const x = nums(v.x, 'X'), y = nums(v.y, 'Y'); same(x, y); const p = S.corr(x, y), s = S.spearman(x, y), b = S.blandAltman(x, y); return { plots: [Plot({ x: range(x), y: range(y), xlab: 'X', ylab: 'Y', h: 260 }).dots(x.map((a, i) => [a, y[i], `X ${a}\nY ${y[i]}`]), 1)], stats: [['$n$', p.n], ['Pearson $r$', f(p.r, 3)], ['95% CI', ci(p.lo, p.hi, 3)], ['p 值', pv(p.p)], ['Spearman $\\rho$', f(s.r, 3)], ['Spearman p（$t$ 近似）', pv(s.p)], ['Bland–Altman 平均差 X − Y', f(b.bias)], ['95% 一致性界限', ci(b.lo, b.hi)]] }; }
  },
  r: T`crcl <- c(35, 48, 52, 60, 71, 80, 88, 95, 104, 118)
cl   <- c(2.1, 2.9, 2.7, 3.6, 3.9, 4.8, 4.6, 5.5, 5.7, 6.9)

plot(crcl, cl)                             # 先畫圖
cor.test(crcl, cl)                         # Pearson
cor.test(crcl, cl, method = "spearman")

# Bland-Altman：兩種方法測同一個量
a <- c(5.1, 6.3, 4.8, 7.2, 5.9, 6.6); b <- c(5.4, 6.1, 5.0, 7.6, 6.2, 6.5)
d <- a - b; m <- (a + b) / 2
plot(m, d); abline(h = mean(d) + c(-1.96, 0, 1.96) * sd(d), lty = c(2, 1, 2))`,
  quiz: [
    { q: '新血糖機與標準方法的相關係數 $r=0.98$，可以直接取代標準方法嗎？', o: ['可以，$r$ 很高', '不行，相關高不代表一致，應看差值與一致性界限', '不行，$r$ 必須等於 1', '可以，只要 $p<0.05$'], a: 1, why: '若新機一律高估 30 mg/dL，$r$ 仍可很高。應以 Bland–Altman 分析評估系統性偏差與一致性界限，再判斷臨床上能否接受。' },
    { q: '研究發現冰淇淋銷量與溺水人數高度相關，最合理的解釋是？', o: ['冰淇淋導致溺水', '溺水導致買冰淇淋', '氣溫是共同原因（干擾因子）', '計算錯誤'], a: 2, why: '天氣熱同時增加冰淇淋銷量與戲水人數。觀察性醫學研究也常有同樣的問題。' },
    { q: '$r=0.3$、$n=1000$、$p<0.001$，最適當的描述是？', o: ['非常強的關係', '有統計證據支持的弱至中度線性關係，約解釋 9% 的變異', '沒有關係', '有 30% 的病人符合'], a: 1, why: '$r^2=0.09$。p 值小主要反映樣本數大，與關係強度是兩回事。' }],
  refs: ['bland', 'altman', 'rosner']
});

CHAPTERS.push({
  id: 'linear', group: '關聯與模型', title: '線性迴歸', en: 'Linear regression', tags: 'simple multiple regression confounding 複迴歸 多元迴歸 干擾因子 R squared R平方 R² 決定係數 coefficient of determination 複相關係數 殘差 prediction interval 共線性 交互作用 ANCOVA',
  intro: '以一個或多個變數預測連續結果，並在調整干擾因子後估計關聯。',
  goals: ['解讀截距與斜率，並分辨 $R$ 與 $R^2$', '區分平均反應的信賴區間與個人的預測區間', '說明複迴歸如何調整干擾因子'],
  plain: T`<p>線性迴歸就是<strong>在散布圖上畫一條最貼近所有點的直線</strong>，再用這條線描述關係或做預測。</p>
<dl class="terms">
<dt>斜率 β₁</dt><dd>X 每增加 1 單位，Y 平均改變多少。例如斜率 0.056，表示 CrCl 每增加 1 mL/min，藥物清除率平均增加 0.056 L/h。</dd>
<dt>截距 β₀</dt><dd>X 等於 0 時，直線預測的 Y。X 不可能為 0 時（例如體重），截距沒有實際意義。</dd>
<dt>殘差</dt><dd>實際值與直線預測值的差距，也就是模型沒有猜中的部分。</dd>
<dt>R（相關係數）</dt><dd>X 與 Y 一起變動的<strong>方向與緊密程度</strong>，介於 −1 與 1。正號代表同向，負號代表反向。</dd>
<dt>R²（決定係數，R 的平方）</dt><dd>Y 的差異中，模型能解釋的<strong>比例</strong>，介於 0 與 1。例如 R² = 0.64，表示 Y 的變異有 64% 可由模型解釋。</dd>
<dt>信賴區間與預測區間</dt><dd>信賴區間講「<strong>這類病人的平均</strong>」在哪裡；預測區間講「<strong>下一位病人</strong>」可能在哪裡。個人比平均難猜，所以預測區間一定比較寬。</dd>
<dt>調整 adjusted</dt><dd>讓比較更公平。若用新藥的病人剛好年紀較大，複迴歸可以估計「年齡相同時，兩種藥差多少」。它只能調整有測量到的因素。</dd>
</dl>
<h3>R 與 R² 差在哪裡</h3>
<div class="tbl"><table><thead><tr><th></th><th>R</th><th>R²</th></tr></thead><tbody>
<tr><td>回答的問題</td><td>往哪個方向、關係多緊密？</td><td>模型解釋了多少差異？</td></tr>
<tr><td>範圍</td><td>−1 至 1</td><td>0 至 1，常寫成百分比</td></tr>
<tr><td>看得出正負方向嗎</td><td>可以</td><td>不行，平方後負號消失</td></tr>
<tr><td>R = 0.5 時</td><td>看起來「中等相關」</td><td>0.25，只解釋 25%</td></tr>
<tr><td>R = −0.8 時</td><td>很強的反向關係</td><td>0.64，解釋 64%</td></tr></tbody></table></div>
<p>因此看論文時要先確認寫的是 R 還是 R²：R = 0.7 聽起來很高，其實只解釋了約一半（49%）的差異。兩者都<strong>不代表斜率大小</strong>，也不代表因果。</p>`,
  theory: T`<h3>簡單線性迴歸</h3>
$$y_i=\beta_0+\beta_1x_i+\varepsilon_i\qquad \varepsilon_i\sim N(0,\sigma^2)$$
<p>最小平方法找出使殘差平方和最小的直線：</p>
$$\hat\beta_1=\frac{\sum(x_i-\bar{x})(y_i-\bar{y})}{\sum(x_i-\bar{x})^2}\qquad \hat\beta_0=\bar{y}-\hat\beta_1\bar{x}\qquad R^2=1-\frac{SS_{\text{res}}}{SS_{\text{total}}}$$
<h3>$R$ 與 $R^2$</h3>
<p>只有一個 $x$ 時，$R^2$ 就是 Pearson 相關係數 $r$ 的平方，且 $r$ 的正負號與斜率相同。有多個 $x$ 時，$R$ 稱為複相關係數，是實際值與預測值的相關，介於 0 與 1，不再有方向：</p>
$$R^2=r_{xy}^2\ (\text{簡單迴歸})\qquad R=\mathrm{corr}(y,\hat y)\ (\text{複迴歸})$$
<p>每多放一個變數，$R^2$ 只會上升或不變。比較變數個數不同的模型時，應看調整後 $R^2$，或使用<a href="#/model-selection">AIC 與 BIC</a>：</p>
$$R^2_{\text{adj}}=1-(1-R^2)\frac{n-1}{n-k-1}\qquad k\text{ 為自變數個數}$$
<p>斜率的意義：$x$ 每增加一個單位，$y$ 的<strong>平均值</strong>改變 $\beta_1$。</p>
<h3>兩種區間</h3>
$$\text{平均反應的 CI: }\hat{y}_0\pm t\,s\sqrt{\frac1n+\frac{(x_0-\bar{x})^2}{\sum(x_i-\bar{x})^2}}$$
$$\text{個人的 PI: }\hat{y}_0\pm t\,s\sqrt{1+\frac1n+\frac{(x_0-\bar{x})^2}{\sum(x_i-\bar{x})^2}}$$
<p>預測區間多了 1，代表個體間變異，樣本數再大也不會消失。</p>
<h3>複迴歸 Multiple regression</h3>
$$y=\beta_0+\beta_1x_1+\beta_2x_2+\dots+\beta_kx_k+\varepsilon$$
<p>$\beta_1$ 為<strong>其他變數固定時</strong>，$x_1$ 每增加一單位，$y$ 平均值的改變。類別變數以虛擬變數（dummy variable）放入；兩變數效果互相依賴時，加入交互作用項 $x_1x_2$。</p>`,
  when: ['線性：$x$ 與 $y$ 的平均值呈直線關係（可用轉換或 spline 放寬）', '獨立：殘差彼此獨立', '等變異：殘差的分散程度不隨預測值改變', '常態：殘差近似常態，主要影響小樣本推論與預測區間'],
  limits: ['假設針對<strong>殘差</strong>，不是 $x$ 或 $y$ 本身的分布', '不要外推到資料範圍之外', '$R^2$ 高不代表模型正確，也不代表因果', '以逐步選擇（stepwise）挑變數會使 p 值過小、係數偏誤；應依領域知識事先決定', '不應調整治療之後才發生的中介變數，否則會扭曲總效果'],
  example: T`<h3>以腎功能預測藥物清除率（模擬資料）</h3>
<p>延續上一章的 10 位病人，迴歸式為 $\widehat{CL}=0.063+0.0560\times CrCl$，$R^2=0.98$。</p>
<ul><li>CrCl 每增加 10 mL/min，CL 平均增加 0.56 L/h。</li><li>截距接近 0（95% CI 包含 0），表示非腎臟清除率很小。但 CrCl = 0 在資料範圍（35 至 118）之外，解讀需保守。</li><li>在計算工具輸入 $x_0=80$，可比較平均值的 CI 與個別病人的 PI：替單一病人估算劑量時，應考慮後者。</li></ul>`,
  lab: [{
    title: '迴歸線、信賴帶與預測帶', desc: '深色帶為平均反應的 95% CI，淺色帶為個人的 95% PI。',
    inputs: [{ id: 'b', label: '真實斜率 $\\beta_1$', min: -0.1, max: 0.1, step: 0.01, value: 0.05 }, { id: 's', label: '殘差標準差 $\\sigma$', min: 0.1, max: 3, step: 0.1, value: 1 }, { id: 'n', label: '樣本數', min: 5, max: 200, step: 5, value: 30 }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const u = S.rng(v.seed * 911), x = [...Array(v.n)].map(() => 30 + 90 * u()), y = x.map(a => 5 + v.b * (a - 75) + u.norm(0, v.s)), m = S.ols(add1(x), y), mx = S.mean(x), sx = S.sum(x.map(a => (a - mx) ** 2)), at = a => m.b[0] + m.b[1] * a, h = (a, k) => m.tc * m.s * Math.sqrt(k + 1 / v.n + (a - mx) ** 2 / sx), gx = curve(a => a, 30, 120, 60).map(p => p[0]);
      const yr = range([...y, at(30) - h(30, 1), at(30) + h(30, 1), at(120) + h(120, 1), at(120) - h(120, 1)], .02);
      return { plots: [Plot({ x: [30, 120], y: yr, xlab: 'CrCl（mL/min）', ylab: 'CL（L/h）', h: 340 }).band(gx.map(a => [a, at(a) - h(a, 1), at(a) + h(a, 1)]), 3, '個人 95% PI').band(gx.map(a => [a, at(a) - h(a, 0), at(a) + h(a, 0)]), 1, '平均 95% CI').line([[30, at(30)], [120, at(120)]], 1, '估計迴歸線', { hover: false }).line([[30, 5 - 45 * v.b], [120, 5 + 45 * v.b]], 2, '真實關係', { dash: true, hover: false }).dots(x.map((a, i) => [a, y[i], `CrCl ${f(a, 0)}\nCL ${f(y[i])}`]), 1, null, 3.5)], stats: [['估計斜率', f(m.b[1], 4)], ['斜率 95% CI', ci(m.b[1] - m.tc * m.se[1], m.b[1] + m.tc * m.se[1], 3)], ['p 值', pv(m.p[1])], ['$R^2$', f(m.r2)], ['殘差 SD', f(m.s)]], say: '增加樣本數：CI 帶會收窄，PI 帶幾乎不變。' };
    }
  }, {
    title: '干擾因子如何扭曲關聯', desc: '情境：醫師傾向把新藥給較年長的病人，而年齡本身會提高血壓。藥物真實效果與年齡效果都由你設定。',
    inputs: [{ id: 'e', label: '藥物真實效果（mmHg）', min: -15, max: 5, step: 1, value: -5 }, { id: 'a', label: '年齡每增 10 歲的效果', min: 0, max: 10, step: 1, value: 6 }, { id: 'c', label: '年長者優先用藥的程度', min: 0, max: 3, step: 0.25, value: 2 }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const u = S.rng(v.seed * 2741), n = 400, age = [...Array(n)].map(() => u.norm(60, 10)), g = age.map(a => +(u() < 1 / (1 + Math.exp(-v.c * (a - 60) / 10)))), y = age.map((a, i) => 140 + v.a * (a - 60) / 10 + v.e * g[i] + u.norm(0, 8));
      const cr = S.ols(add1(g), y), ad = S.ols(g.map((k, i) => [1, k, age[i]]), y), row = (name, m, col) => ({ name, est: m.b[1], lo: m.b[1] - m.tc * m.se[1], hi: m.b[1] + m.tc * m.se[1], col }), rows = [row('未調整', cr, 2), row('調整年齡後', ad, 1)];
      const p = Plot({ x: [30, 90], y: [95, 190], xlab: '年齡（歲）', ylab: '收縮壓（mmHg）', h: 300 }).dots(age.map((a, i) => [a, y[i], null, g[i] ? 1 : 2]).filter(d => d[0] > 30 && d[0] < 90), 1, null, 3).line([[30, ad.b[0] + ad.b[1] + 30 * ad.b[2]], [90, ad.b[0] + ad.b[1] + 90 * ad.b[2]]], 1, '新藥組', { hover: false, w: 3 }).line([[30, ad.b[0] + 30 * ad.b[2]], [90, ad.b[0] + 90 * ad.b[2]]], 2, '對照組', { hover: false, w: 3 });
      return { plots: [p, forest(rows, { x: [-20, 20], ref: v.e, xlab: '藥物效果估計（虛線為真實效果）', left: 95 })], stats: [['未調整差異', f(rows[0].est, 1)], ['調整年齡後差異', f(rows[1].est, 1)], ['新藥組平均年齡', f(S.mean(age.filter((_, i) => g[i])), 1)], ['對照組平均年齡', f(S.mean(age.filter((_, i) => !g[i])), 1)]], say: '把「年長者優先用藥的程度」設為 0，等同隨機分派：未調整與調整後的估計都會接近真值。複迴歸只能調整<strong>有測量到</strong>的干擾因子。' };
    }
  }],
  calc: {
    title: '簡單線性迴歸計算器', inputs: [{ id: 'x', type: 'area', label: '預測變數 X', value: CRCL }, { id: 'y', type: 'area', label: '結果變數 Y', value: CL }, { id: 'x0', type: 'number', label: '預測點 $x_0$', value: 80 }],
    run(v) {
      const x = nums(v.x, 'X'), y = nums(v.y, 'Y'); same(x, y); const m = S.ols(add1(x), y), mx = S.mean(x), sx = S.sum(x.map(a => (a - mx) ** 2)), at = a => m.b[0] + m.b[1] * a, h = k => m.tc * m.s * Math.sqrt(k + 1 / x.length + (v.x0 - mx) ** 2 / sx), r = range(x), y0 = at(v.x0), fit = x.map(at);
      return { plots: [Plot({ x: r, y: range([...y, ...r.map(at)]), title: '資料與迴歸線', xlab: 'X', ylab: 'Y', h: 260 }).line(r.map(a => [a, at(a)]), 1, null).dots(x.map((a, i) => [a, y[i], `X ${a}\nY ${y[i]}`]), 1), Plot({ x: range(fit), y: range(m.res, .15), title: '殘差圖：應無明顯形狀', xlab: '預測值', ylab: '殘差', h: 200 }).h(0).dots(fit.map((a, i) => [a, m.res[i], `殘差 ${f(m.res[i], 3)}`]), 2)],
        table: { head: ['係數', '估計值', 'SE', '95% CI', '$t$', 'p 值'], rows: ['截距', '斜率'].map((n, i) => [n, f(m.b[i], 4), f(m.se[i], 4), ci(m.b[i] - m.tc * m.se[i], m.b[i] + m.tc * m.se[i], 4), f(m.t[i]), pv(m.p[i])]) },
        stats: [['$R$（相關係數，含方向）', f(Math.sign(m.b[1]) * Math.sqrt(m.r2), 3)], ['$R^2$（解釋的比例）', f(m.r2, 3)], ['調整後 $R^2$', f(m.r2adj, 3)], ['殘差 SD', f(m.s, 3)], ['$x_0$ 的預測值', f(y0, 3)], ['平均 95% CI', ci(y0 - h(0), y0 + h(0), 3)], ['個人 95% PI', ci(y0 - h(1), y0 + h(1), 3)]], say: v.x0 < Math.min(...x) || v.x0 > Math.max(...x) ? '提醒：預測點在資料範圍之外，屬於外推，結果可能不可靠。' : '' };
    }
  },
  r: T`crcl <- c(35, 48, 52, 60, 71, 80, 88, 95, 104, 118)
cl   <- c(2.1, 2.9, 2.7, 3.6, 3.9, 4.8, 4.6, 5.5, 5.7, 6.9)

fit <- lm(cl ~ crcl)
summary(fit)
confint(fit)
predict(fit, data.frame(crcl = 80), interval = "confidence")  # 平均反應
predict(fit, data.frame(crcl = 80), interval = "prediction")  # 個別病人

par(mfrow = c(2, 2)); plot(fit)    # 診斷圖

# 複迴歸：以 R 內建的 mtcars 示範語法
m <- lm(mpg ~ wt + hp + factor(am), data = mtcars)
summary(m)`,
  quiz: [
    { q: '迴歸式 SBP = 90 + 0.6 × 年齡，斜率 0.6 的意思是？', o: ['每人每年血壓一定上升 0.6', '年齡相差 1 歲的族群，平均 SBP 相差 0.6 mmHg', '血壓變異有 60% 由年齡解釋', '相關係數為 0.6'], a: 1, why: '橫斷資料的斜率描述族群平均值之間的差異，不等於個人隨時間的變化，也與 $R^2$ 或 $r$ 不同。' },
    { q: '要預估「下一位 CrCl 80 的病人」的清除率可能範圍，應使用？', o: ['平均反應的 95% CI', '95% 預測區間 PI', '斜率的 95% CI', '$R^2$'], a: 1, why: '個別病人還有自身的隨機變異，PI 比 CI 寬。用 CI 會低估個人層次的不確定性。' },
    { q: '未調整時新藥使血壓「上升」2 mmHg，調整年齡後變成「下降」5 mmHg。最可能的原因是？', o: ['軟體錯誤', '年齡是干擾因子，用新藥者較年長', '樣本數太大', '殘差不是常態'], a: 1, why: '年長者較常用新藥、血壓又較高，掩蓋了藥效。這正是觀察性研究需要調整干擾因子的原因，也可用上方第二個互動圖重現。' }],
  refs: ['altman', 'rosner', 'nist']
});

const AGE = '42, 45, 48, 50, 52, 55, 57, 58, 60, 62, 63, 65, 66, 68, 70, 72, 74, 75, 78, 81', AKI = '0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1';
CHAPTERS.push({
  id: 'logistic', group: '關聯與模型', title: '羅吉斯迴歸', en: 'Logistic regression', tags: 'OR aOR binary outcome odds ratio logit Poisson regression 二元結果 勝算比 調整後 EPV 預測模型 Firth',
  intro: '結果為「有或無」時的標準迴歸模型，係數取指數後就是勝算比。',
  goals: ['說明 logit 轉換的理由', '把迴歸係數轉換為 OR 並解讀', '了解事件數不足與完全分離的問題'],
  plain: T`<p>結果只有「有」或「沒有」時，用羅吉斯迴歸。它估計的是<strong>各項因素與事件發生勝算的關係</strong>，也能算出每個人的預測機率。</p>
<dl class="terms">
<dt>機率與勝算</dt><dd>機率 20% 表示 100 人中 20 人發生；換成勝算是 20 比 80，等於 0.25。</dd>
<dt>勝算比 OR</dt><dd>某因素存在或增加 1 單位時，勝算變成幾倍。OR = 1 表示沒有關聯，大於 1 表示勝算增加，小於 1 表示勝算降低。</dd>
<dt>OR 不是風險倍數</dt><dd>原本風險 20%，OR = 2 時，勝算由 0.25 變成 0.5，換回機率約為 33%，而不是 40%。</dd>
<dt>調整後 OR（aOR）</dt><dd>把年齡、性別等模型中的其他因素固定後得到的 OR。論文表格中常見。</dd>
<dt>log odds</dt><dd>勝算取對數，只是為了讓計算可以用直線處理，並保證機率落在 0 與 1 之間。解讀時換回 OR 就好。</dd>
</dl>
<p><strong>論文怎麼讀：</strong>「aOR 1.8（95% CI 1.2 至 2.7）」表示在調整其他因素後，有此因素者的事件勝算是沒有者的 1.8 倍；區間沒有跨過 1，統計上顯著。</p>`,
  theory: T`<h3>為什麼不用線性迴歸？</h3><p>機率必須介於 0 與 1，直線卻會超出範圍。羅吉斯迴歸改以勝算的對數（log odds）作線性模型：</p>
$$\ln\frac{p}{1-p}=\beta_0+\beta_1x_1+\dots+\beta_kx_k\qquad p=\frac{1}{1+e^{-(\beta_0+\beta_1x_1+\dots+\beta_kx_k)}}$$
<h3>係數與勝算比</h3>
$$\mathrm{OR}=e^{\beta_1}\qquad 95\%\ \mathrm{CI}=e^{\hat\beta_1\pm1.96\,\mathrm{SE}(\hat\beta_1)}$$
<p>$x_1$ 每增加 1 單位，在其他變數固定下，<strong>勝算</strong>變為 $e^{\beta_1}$ 倍。若要換算 10 單位，使用 $e^{10\beta_1}$，而不是 $10\times e^{\beta_1}$。</p>
<h3>估計方法</h3><p>以最大概似法（maximum likelihood）迭代求解。個別係數常用 Wald 檢定 $z=\hat\beta/\mathrm{SE}$；比較巢狀模型以概似比檢定（likelihood ratio test）較可靠。</p>
<h3>評估模型</h3><ul><li><strong>鑑別力</strong> discrimination：AUC（c-statistic）。</li><li><strong>校準</strong> calibration：預測機率與實際發生率是否相符，以校準圖評估。</li></ul>`,
  when: ['結果為二元變數', '觀察值獨立；重複測量改用 GEE 或混合模型', '連續預測變數與 log odds 呈線性（可用 spline 放寬）', '事件數相對於參數個數足夠'],
  limits: ['OR 不是 RR；事件常見時，可用修正 Poisson 迴歸直接估計 RR', '「每個變數至少 10 個事件」（EPV 10）只是粗略法則，建立預測模型應使用正式樣本數計算', '某變數完美區分結果時會發生完全分離，估計值發散，可用 Firth 懲罰概似法', '病例對照研究的截距沒有直接意義，不能用來計算絕對風險'],
  example: T`<h3>年齡與急性腎損傷 AKI（模擬資料）</h3>
<p>20 位病人中 8 位發生 AKI。模型估計 $\hat\beta_1=0.126$（SE 0.061，$p=0.040$）：</p>
<ul><li>每增加 1 歲：OR $=e^{0.126}=1.13$（95% CI 1.01 至 1.28）。</li><li>每增加 10 歲：OR $=e^{1.26}=3.53$（95% CI 1.06 至 11.8）。</li></ul>
<p>兩種寫法是同一個模型，但以 10 歲為單位較有臨床意義。信賴區間非常寬，因為只有 8 個事件；此結果只適合示範計算，不足以支持任何結論。</p>`,
  lab: {
    title: '由係數看機率曲線', desc: '調整係數，觀察 S 形曲線；再移動年齡，看相同的 OR 在不同位置對應多大的機率變化。',
    inputs: [{ id: 'b', label: '每 10 歲的 OR', min: 0.3, max: 5, step: 0.1, value: 2.5 }, { id: 'p', label: '60 歲時的機率', min: 0.02, max: 0.9, step: 0.01, value: 0.3, fmt: x => pct(x, 0) }, { id: 'x', label: '比較年齡（與再加 10 歲）', min: 20, max: 85, step: 1, value: 60 }],
    run(v) {
      const b1 = Math.log(v.b) / 10, b0 = Math.log(v.p / (1 - v.p)) - 60 * b1, g = x => 1 / (1 + Math.exp(-b0 - b1 * x)), a = g(v.x), c = g(v.x + 10);
      return { plots: [Plot({ x: [20, 100], y: [0, 1], xlab: '年齡（歲）', ylab: '事件機率', h: 310 }).line(curve(g, 20, 100), 1, '預測機率').dots([[v.x, a, `${v.x} 歲：${pct(a)}`], [v.x + 10, c, `${v.x + 10} 歲：${pct(c)}`]], 2, null, 6)], stats: [['$\\beta_0$', f(b0)], ['$\\beta_1$（每歲）', f(b1, 4)], [`${v.x} 歲機率`, pct(a)], [`${v.x + 10} 歲機率`, pct(c)], ['機率差', pct(c - a)], ['對應 RR', f(c / a)], ['OR', f(v.b)]], say: 'OR 在每個年齡都相同，但機率差與 RR 會隨位置改變：中段曲線最陡，兩端趨於平緩。' };
    }
  },
  calc: {
    title: '單變數羅吉斯迴歸計算器', inputs: [{ id: 'x', type: 'area', label: '預測變數 X', value: AGE }, { id: 'y', type: 'area', label: '結果 Y（1 為有事件，0 為無）', value: AKI }, { id: 'u', type: 'number', label: 'OR 的單位（X 增加多少）', value: 10 }, { id: 'x0', type: 'number', label: '預測點 $x_0$', value: 70 }],
    run(v) {
      const x = nums(v.x, 'X'), y = binary(nums(v.y, 'Y'), 'Y'); same(x, y); const e = S.sum(y); if (!e || e === y.length) throw new Error('Y 必須同時包含 0 與 1');
      const m = S.logistic(add1(x), y), g = a => 1 / (1 + Math.exp(-m.b[0] - m.b[1] * a)), or = k => Math.exp(v.u * (m.b[1] + k * 1.959964 * m.se[1])), [lo, hi] = [or(-1), or(1)].sort((a, b) => a - b), p0 = e / y.length, ll0 = e * Math.log(p0) + (y.length - e) * Math.log(1 - p0), lr = 2 * (m.ll - ll0), r = range(x);
      return { plots: [Plot({ x: r, y: [-.05, 1.05], xlab: 'X', ylab: '事件機率', h: 260, yt: [0, .25, .5, .75, 1] }).line(curve(g, ...r), 1, '預測機率').dots(x.map((a, i) => [a, y[i], `X ${a}\nY ${y[i]}`]), 2)], table: { head: ['係數', '估計值', 'SE', '$z$', 'p 值'], rows: ['截距', 'X'].map((n, i) => [n, f(m.b[i], 4), f(m.se[i], 4), f(m.z[i]), pv(m.p[i])]) }, stats: [[`X 每增加 ${v.u} 的 OR`, f(or(0))], ['95% CI', ci(lo, hi)], ['概似比檢定 p', pv(S.chiSf(Math.max(0, lr), 1))], ['AUC', f(S.roc(m.fit, y).auc, 3)], ['$x_0$ 的預測機率', pct(g(v.x0))], ['事件數', `${e} / ${y.length}`]], say: Math.min(e, y.length - e) < 10 ? '事件數（或非事件數）少於 10，估計可能不穩定，信賴區間僅供參考。' : '' };
    }
  },
  r: T`age <- c(42,45,48,50,52,55,57,58,60,62,63,65,66,68,70,72,74,75,78,81)
aki <- c(0,0,0,0,1,0,0,0,0,1,0,1,0,1,0,1,1,0,1,1)

fit <- glm(aki ~ age, family = binomial)
summary(fit)

exp(10 * c(OR = unname(coef(fit)["age"]), confint.default(fit)["age", ]))  # 每 10 歲 OR（Wald CI）
anova(fit, test = "Chisq")                                  # 概似比檢定
predict(fit, data.frame(age = 70), type = "response")       # 預測機率

# 複迴歸語法：glm(event ~ age + sex + drug, family = binomial, data = dat)`,
  quiz: [
    { q: '年齡的迴歸係數為 0.05（每歲），每增加 10 歲的 OR 約為？', o: ['0.5', '1.05', '1.65', '10.5'], a: 2, why: '$e^{10\\times0.05}=e^{0.5}=1.65$。不可用 $10\\times e^{0.05}$。' },
    { q: '世代研究中對照組事件率約 45%，論文以羅吉斯迴歸得到 OR = 3，並寫道「風險是 3 倍」。問題在哪？', o: ['沒有問題', '事件常見，OR 會高估 RR', '應該用 $t$ 檢定', 'OR 不能大於 2'], a: 1, why: '基礎風險 45%、OR 3 時，暴露組風險約 71%，RR 只有約 1.6。應寫「勝算為 3 倍」，或改用能估計 RR 的方法，例如修正 Poisson 迴歸。' },
    { q: '某罕見副作用只有 12 例，研究者想放入 10 個預測變數，最主要的疑慮是？', o: ['計算太慢', '事件數太少，易過度擬合且估計不穩定', '必須用線性迴歸', '沒有疑慮，因為總人數很多'], a: 1, why: '資訊量主要由事件數決定，而非總人數。應減少變數、使用懲罰迴歸，或先做樣本數規劃。' }],
  refs: ['hosmer', 'peduzzi', 'riley', 'zou']
});

const MK = '2.1, 3.4, 1.8, 4.0, 2.9, 5.1, 3.8, 2.5, 3.1, 4.4, 6.2, 5.5, 4.8, 7.1, 3.9, 6.6, 8.0, 5.0', DX = '0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1';
CHAPTERS.push({
  id: 'diagnostic', group: '關聯與模型', title: '診斷試驗與 ROC 曲線', en: 'Diagnostic accuracy and ROC curves', tags: 'sensitivity specificity PPV NPV likelihood ratio AUC Youden DeLong 敏感度 特異度 陽性預測值 陰性預測值 概似比 盛行率 貝氏定理 切點',
  intro: '評估檢驗能否正確區分有病與無病，以及結果對眼前這位病人的意義。',
  goals: ['計算敏感度、特異度、PPV、NPV 與概似比', '說明盛行率如何影響預測值', '解讀 ROC 曲線與 AUC'],
  plain: T`<p>診斷試驗要分清楚兩個方向的問題：<strong>有病的人會不會驗出陽性？</strong>以及<strong>驗出陽性的人是不是真的有病？</strong>兩者答案可以差很多。</p>
<dl class="terms">
<dt>敏感度 sensitivity</dt><dd>有病的人當中，被驗出陽性的比例。敏感度高，漏掉的病人少。</dd>
<dt>特異度 specificity</dt><dd>沒病的人當中，驗出陰性的比例。特異度高，誤判的人少。</dd>
<dt>陽性預測值 PPV</dt><dd>驗出陽性的人當中，真的有病的比例。這是病人拿到報告時最想知道的。</dd>
<dt>陰性預測值 NPV</dt><dd>驗出陰性的人當中，真的沒病的比例。</dd>
<dt>盛行率</dt><dd>這群人當中本來就有病的比例，會大幅影響 PPV。</dd>
<dt>概似比 LR</dt><dd>某個檢驗結果讓「有病」的勝算變成幾倍。LR+ 越大，陽性越有說服力。</dd>
<dt>切點 cutoff</dt><dd>檢驗數值要多高才算「陽性」的那條界線。</dd>
<dt>ROC 曲線</dt><dd>把每一個可能的切點都試一次，畫出「抓到多少病人」與「誤判多少沒病的人」的關係。曲線越靠左上角，檢驗越能區分有病與沒病；貼著對角線就和丟硬幣一樣。</dd>
<dt>AUC（曲線下面積）</dt><dd>隨機找一位病人和一位沒病的人，病人數值較高的機率。0.5 等於丟硬幣，1 為完美。它不是準確率。</dd>
</dl>
<p><strong>為什麼陽性不一定有病？</strong>假設 1000 人中 10 人有病（盛行率 1%），檢驗敏感度 90%、特異度 95%。10 位病人有 9 位陽性；990 位沒病的人也有約 50 位被誤判為陽性。陽性共約 59 人，真正有病的只有 9 人，大約 15%。</p>`,
  theory: T`<div class="tbl"><table><thead><tr><th></th><th>有病</th><th>無病</th></tr></thead><tbody><tr><td>檢驗陽性</td><td>TP 真陽性</td><td>FP 偽陽性（誤判）</td></tr><tr><td>檢驗陰性</td><td>FN 偽陰性（漏診）</td><td>TN 真陰性</td></tr></tbody></table></div>
<h3>檢驗本身的特性</h3><p>依序為敏感度（Sensitivity，簡寫 Sens）、特異度（Specificity，簡寫 Spec）、陽性概似比（$LR^+$）與陰性概似比（$LR^-$）。</p>
$$\text{Sensitivity}=\frac{TP}{TP+FN}\qquad\text{Specificity}=\frac{TN}{TN+FP}$$
$$LR^+=\frac{\text{Sens}}{1-\text{Spec}}\qquad LR^-=\frac{1-\text{Sens}}{\text{Spec}}$$
<h3>對病人的意義：貝氏定理</h3><p>陽性預測值（PPV）與陰性預測值（NPV）：</p>
$$\mathrm{PPV}=\frac{\text{Sens}\cdot P}{\text{Sens}\cdot P+(1-\text{Spec})(1-P)}\qquad \mathrm{NPV}=\frac{\text{Spec}(1-P)}{\text{Spec}(1-P)+(1-\text{Sens})P}$$
<p>$P$ 為檢驗前機率（盛行率）。等價的勝算形式更容易心算：檢驗後勝算 = 檢驗前勝算 × 概似比。</p>
<h3>ROC 曲線怎麼看</h3>
<p><strong>1. 為什麼需要它？</strong>許多檢驗給的是連續數值，不是直接寫陽性或陰性，所以要先決定切點。切點訂得低，病人幾乎都抓得到，但會誤判很多沒病的人；切點訂得高，誤判少了，卻會漏掉病人。ROC 曲線把所有切點的結果畫在同一張圖上，讓你一次看完這個取捨。</p>
<p><strong>2. 曲線怎麼畫出來？</strong>假設 8 位病人與 10 位沒病的人都驗了某個指標，數值越高越可能有病。每換一個切點，就得到圖上的一個點：</p>
<div class="tbl"><table><thead><tr><th>切點</th><th>病人驗出陽性</th><th>沒病卻驗出陽性</th><th>圖上的位置（橫, 縱）</th></tr></thead><tbody>
<tr><td>≥ 6.0（嚴格）</td><td>4/8 = 50%</td><td>0/10 = 0%</td><td>(0, 0.50)</td></tr>
<tr><td>≥ 4.8（中間）</td><td>7/8 = 87.5%</td><td>1/10 = 10%</td><td>(0.10, 0.875)</td></tr>
<tr><td>≥ 3.5（寬鬆）</td><td>8/8 = 100%</td><td>4/10 = 40%</td><td>(0.40, 1.00)</td></tr></tbody></table></div>
<p>把所有切點的點連起來就是 ROC 曲線。切點由嚴到鬆，點會由左下角往右上角移動。下方「ROC 與 AUC 計算器」預設的就是這組資料，可以對照。</p>
<dl class="terms">
<dt>縱軸：敏感度（真陽性率）</dt><dd>有病的人抓到多少。越高越好。</dd>
<dt>橫軸：1 − 特異度（偽陽性率）</dt><dd>沒病的人被誤判多少。越靠左越好。</dd>
<dt>左上角</dt><dd>病人全部抓到，而且沒有人被誤判，是理想狀態。曲線越往左上角彎，檢驗越能區分有病與沒病。</dd>
<dt>對角虛線</dt><dd>抓到病人的比例等於誤判的比例，和丟硬幣一樣，沒有區分能力。</dd>
</dl>
<p><strong>3. AUC 代表什麼？</strong>隨機找一位病人和一位沒病的人來比，病人的數值較高的機率就是 AUC。上面的資料共可配成 8 × 10 = 80 對，其中 75 對是病人較高，所以 AUC = 75/80 = 0.94。</p>
<p>粗略的慣例是 0.7 至 0.8 尚可、0.8 至 0.9 良好、0.9 以上優異，但多少才夠用仍要看臨床情境。</p>
<p><strong>4. 切點要選哪裡？</strong>ROC 曲線只列出選項，不會替你決定。漏診後果嚴重時（例如篩檢可治療的重症），選敏感度高的切點；誤判後果嚴重時（例如確診後要接受高風險治療），選特異度高的切點。Youden 指數會挑出「敏感度 + 特異度」最大的切點，前提是漏診與誤判同樣嚴重。</p>
<div class="note"><strong>容易誤會的地方</strong><ul>
<li>AUC 0.94 不代表準確率 94%，也不代表驗出陽性的人有 94% 真的有病。後者是陽性預測值，還要看盛行率。</li>
<li>移動切點只是在同一條曲線上換位置，AUC 不會改變。</li>
<li>這裡的 AUC 與藥物動力學的 AUC 都是「曲線下面積」，但曲線不同：藥動學算的是血中濃度對時間的曲線，代表藥物暴露量。</li></ul></div>
<h3>ROC 的正式定義</h3><p>對連續指標逐一改變切點，以 1 − 特異度（偽陽性率）為橫軸、敏感度（真陽性率）為縱軸作圖。AUC 等於「隨機抽一位病人與一位非病人，病人的指標較高的機率」，與 Mann–Whitney 統計量等價：0.5 為無鑑別力，1.0 為完美。Youden 指數為曲線到對角線的垂直距離，常用來挑選切點：</p>
$$\text{Youden index}=\text{Sens}+\text{Spec}-1$$`,
  when: ['每位受試者都有獨立且可靠的參考標準（gold standard）', '收案族群與將來使用的族群相似', '判讀檢驗者不知道參考標準的結果'],
  limits: ['PPV 與 NPV 隨盛行率改變，不可直接搬到其他族群', '以「重症病人對健康人」收案會高估準確度（spectrum bias）', '在同一批資料中挑選最佳切點會過度樂觀，需要外部驗證', 'Youden index 假設偽陽性與偽陰性同等重要，臨床上往往不成立'],
  example: T`<h3>同一個檢驗，兩種情境</h3><p>某檢驗敏感度 90%、特異度 95%：</p>
<div class="tbl"><table><thead><tr><th>情境</th><th>盛行率</th><th>PPV</th><th>解讀</th></tr></thead><tbody><tr><td>社區篩檢</td><td>1%</td><td>15.4%</td><td>每 100 位陽性者，約 85 位其實沒病</td></tr><tr><td>專科門診</td><td>30%</td><td>88.5%</td><td>陽性結果相當可信</td></tr></tbody></table></div>
<p>檢驗沒有變，變的是檢驗前機率。因此篩檢陽性者需要進一步確診，而非直接治療。</p>`,
  lab: [{
    title: '盛行率與預測值', desc: '藍線是陽性預測值（PPV）：驗出陽性的人真的有病的比例。橘線是陰性預測值（NPV）：驗出陰性的人真的沒病的比例。虛線標出目前的盛行率，圓點是對應的預測值。',
    inputs: [{ id: 'se', label: '敏感度', min: 0.5, max: 1, step: 0.01, value: 0.9, fmt: x => pct(x, 0) }, { id: 'sp', label: '特異度', min: 0.5, max: 1, step: 0.01, value: 0.95, fmt: x => pct(x, 0) }, { id: 'p', label: '盛行率', min: 0.001, max: 0.8, step: 0.001, value: 0.01, fmt: x => pct(x) }],
    run(v) {
      const ppv = p => v.se * p / (v.se * p + (1 - v.sp) * (1 - p)), npv = p => v.sp * (1 - p) / (v.sp * (1 - p) + (1 - v.se) * p), N = 10000, D = Math.round(N * v.p), tp = Math.round(D * v.se), tn = Math.round((N - D) * v.sp);
      return { plots: [Plot({ x: [0, .8], y: [0, 1], xlab: '盛行率', ylab: '預測值（判斷正確的比例）' }).line(curve(ppv, .001, .8), 1, '陽性預測值 PPV').line(curve(npv, .001, .8), 2, '陰性預測值 NPV').v(v.p).dots([[v.p, ppv(v.p), `陽性預測值 ${pct(ppv(v.p))}`]], 1, null, 6).dots([[v.p, npv(v.p), `陰性預測值 ${pct(npv(v.p), 2)}`]], 2, null, 6)], table: { head: ['每 10,000 人', '有病', '無病', '合計'], rows: [['檢驗陽性', tp, N - D - tn, tp + N - D - tn], ['檢驗陰性', D - tp, tn, D - tp + tn]] }, stats: [['陽性預測值 PPV', pct(ppv(v.p))], ['陰性預測值 NPV', pct(npv(v.p), 2)], ['陽性概似比 $LR^+$', f(v.se / (1 - v.sp), 1)], ['陰性概似比 $LR^-$', f((1 - v.se) / v.sp)]], say: `<strong>白話解讀：</strong>在盛行率 ${pct(v.p)} 的族群中，驗出陽性的人有 ${pct(ppv(v.p))} 真的有病，驗出陰性的人有 ${pct(npv(v.p), 2)} 真的沒病。盛行率越高，陽性結果越可信，陰性結果則越不可信。` };
    }
  }, {
    title: '切點與 ROC 曲線', desc: '假設無病者指標為 $N(0,1)$，有病者為 $N(\\Delta,1)$。切點右側都判為陽性：藍色是抓到的病人，橘色是被誤判的沒病者。拉動切點，看 ROC 曲線上的圓點如何移動；拉動兩族群差距，看曲線如何彎向左上角。',
    inputs: [{ id: 'd', label: '兩族群平均值差距 $\\Delta$', min: 0, max: 4, step: 0.1, value: 1.5 }, { id: 'c', label: '陽性切點', min: -3, max: 6, step: 0.1, value: 0.8 }],
    run(v) {
      const se = S.normSf(v.c - v.d), fp = S.normSf(v.c), roc = curve(c => c, 7, -4, 220).map(([c]) => [S.normSf(c), S.normSf(c - v.d)]), h = x => S.normPdf(x), g = x => S.normPdf(x, v.d);
      return { plots: [Plot({ x: [-3.5, 7], y: [0, .45], title: '指標分布', xlab: '指標數值', ylab: '機率密度', h: 230 }).area(curve(h, v.c, 7), 2, null, .4).area(curve(g, v.c, 7), 1, null, .25).line(curve(h, -3.5, 7), 2, '無病').line(curve(g, -3.5, 7), 1, '有病').v(v.c, `切點 ${f(v.c, 1)}`), Plot({ x: [0, 1], y: [0, 1], title: 'ROC 曲線', xlab: '1 − 特異度（沒病卻驗出陽性的比例）', ylab: '敏感度（病人驗出陽性的比例）', h: 330 }).area(roc, 1, 'AUC（曲線下面積）', .12).text(.97, .08, '曲線越靠左上角越好', 'end').line(roc, 1, '此指標', { hover: false }).line([[0, 0], [1, 1]], 'mute', '無鑑別力（丟硬幣）', { dash: true, hover: false }).dots([[fp, se, `敏感度 ${pct(se)}\n特異度 ${pct(1 - fp)}`]], 2, '目前切點', 7)], stats: [['敏感度', pct(se)], ['特異度', pct(1 - fp)], ['AUC（曲線下面積）', f(S.normCdf(v.d / Math.SQRT2), 3)], ['Youden 指數', f(se - fp)]], say: `<strong>白話解讀：</strong>用這個切點，病人有 ${pct(se)} 會被抓到，沒病的人有 ${pct(fp)} 會被誤判。隨機找一位病人和一位沒病的人，病人數值較高的機率是 ${pct(S.normCdf(v.d / Math.SQRT2))}（AUC）。<br>` + '降低切點會提高敏感度、犧牲特異度。移動切點只是沿著同一條曲線移動，AUC 不變。' };
    }
  }],
  calc: [{
    title: '診斷 2×2 表計算器', inputs: [['tp', 'TP（有病且陽性）', 90], ['fp', 'FP（無病但陽性）', 45], ['fn', 'FN（有病但陰性）', 10], ['tn', 'TN（無病且陰性）', 855]].map(([id, label, value]) => ({ id, label, value, type: 'number', min: 0, int: true })),
    run({ tp, fp, fn, tn }) { if (!(tp + fn) || !(fp + tn)) throw new Error('有病與無病人數都必須大於 0'); const w = (x, n) => { if (!n) return '—'; const r = S.wilson(x, n); return `${pct(r.p)}（${pct(r.lo)} 至 ${pct(r.hi)}）`; }, se = tp / (tp + fn), sp = tn / (tn + fp); return { stats: [['敏感度（95% CI）', w(tp, tp + fn)], ['特異度（95% CI）', w(tn, tn + fp)], ['陽性預測值 PPV（95% CI）', w(tp, tp + fp)], ['陰性預測值 NPV（95% CI）', w(tn, tn + fn)], ['陽性概似比 $LR^+$', f(sp === 1 ? Infinity : se / (1 - sp))], ['陰性概似比 $LR^-$', f(sp ? (1 - se) / sp : Infinity)], ['樣本盛行率', pct((tp + fn) / (tp + fp + fn + tn))]], say: '此處 PPV、NPV 只適用於盛行率與樣本相同的族群；病例對照式收案時沒有意義。' }; }
  }, {
    title: 'ROC 與 AUC 計算器', desc: '指標越高代表越可能有病。圖上每個圓點是一個切點，移到圓點上可看該切點的敏感度與特異度。',
    inputs: [{ id: 'x', type: 'area', label: '指標數值', value: MK }, { id: 'y', type: 'area', label: '真實狀態（1 為有病，0 為無病）', value: DX }],
    run(v) { const x = nums(v.x, '指標'), y = binary(nums(v.y, '真實狀態'), '真實狀態'); same(x, y); const r = S.roc(x, y); return { plots: [Plot({ x: [0, 1], y: [0, 1], xlab: '1 − 特異度（沒病卻驗出陽性的比例）', ylab: '敏感度（病人驗出陽性的比例）', h: 310 }).area(r.pts.map(p => [p.fpr, p.tpr]), 1, 'AUC（曲線下面積）', .12).line(r.pts.map(p => [p.fpr, p.tpr]), 1, 'ROC 曲線', { hover: false }).line([[0, 0], [1, 1]], 'mute', '無鑑別力（丟硬幣）', { dash: true, hover: false }).dots(r.pts.map(p => [p.fpr, p.tpr, `${p.c === Infinity ? '全部判為陰性' : '切點 ≥ ' + p.c}\n敏感度 ${pct(p.tpr)}\n特異度 ${pct(1 - p.fpr)}`]), 1)], stats: [['AUC（曲線下面積）', f(r.auc, 3)], ['95% CI（DeLong）', ci(r.lo, r.hi, 3)], ['Youden 最佳切點', '≥ ' + r.best.c], ['該切點敏感度', pct(r.best.tpr)], ['該切點特異度', pct(1 - r.best.fpr)]], say: `<strong>白話解讀：</strong>隨機找一位病人和一位沒病的人，病人數值較高的機率約為 ${pct(r.auc)}（同分算一半）。` + (r.lo > .5 ? '95% CI 高於 0.5，資料支持此指標有區分能力。' : r.hi < .5 ? '95% CI 低於 0.5，指標方向可能相反。' : '95% CI 包含 0.5，還不能確定比丟硬幣好。') + '<br>AUC 小於 0.5 時，可能代表指標方向相反（數值越低越可能有病）。' }; }
  }],
  r: T`tp <- 90; fp <- 45; fn <- 10; tn <- 855
prop.test(tp, tp + fn, correct = FALSE)$conf.int   # 敏感度的 Wilson CI

# 貝氏定理：盛行率 1% 時的 PPV
sens <- 0.90; spec <- 0.95; prev <- 0.01
sens * prev / (sens * prev + (1 - spec) * (1 - prev))

marker  <- c(2.1,3.4,1.8,4.0,2.9,5.1,3.8,2.5,3.1,4.4,6.2,5.5,4.8,7.1,3.9,6.6,8.0,5.0)
disease <- rep(c(0, 1), c(10, 8))

# 需先執行 install.packages("pROC")
if (requireNamespace("pROC")) {
  r <- pROC::roc(disease, marker, direction = "<")
  print(pROC::ci.auc(r))
  print(pROC::coords(r, "best", best.method = "youden"))
}`,
  quiz: [
    { q: '將敏感度與特異度固定的檢驗，從專科門診改用於一般族群篩檢，會發生什麼？', o: ['PPV 上升', 'PPV 下降', 'PPV 不變', '敏感度下降為 0'], a: 1, why: '一般族群盛行率較低，偽陽性相對增多，因此 PPV 下降、NPV 上升。' },
    { q: 'AUC = 0.80 的正確解釋是？', o: ['80% 的病人會被正確診斷', '隨機抽一位病人與一位非病人，病人指標較高的機率為 80%', '敏感度為 80%', '準確率為 80%'], a: 1, why: 'AUC 是排序的機率，不對應特定切點，也不是準確率。' },
    { q: '要用檢驗「排除」一種會致命但可治療的疾病，應優先要求？', o: ['高敏感度、低 $LR^-$', '高特異度、高 $LR^+$', '高 PPV', '高 Youden index'], a: 0, why: '漏診代價高時，希望偽陰性極少。高敏感度的檢驗若為陰性，有助於排除疾病。' }],
  refs: ['diag', 'hanley', 'delong', 'altman']
});

const FT = '6,6,6,6,7,9,10,10,11,13,16,17,19,20,22,23,25,32,32,34,35, 1,1,2,2,3,4,4,5,5,8,8,8,8,11,11,12,12,15,17,22,23', FE = '1,1,1,0,1,0,1,0,0,1,1,0,0,0,1,1,0,0,0,0,0, 1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1', FG = '1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1, 0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0';
const attempt = fn => { try { return fn(); } catch { return null; } };
const hrSay = cx => !cx ? '' : `<strong>白話解讀：</strong>尚未發生事件的人當中，治療組發生事件的速度約為對照組的 ${f(cx.hr)} 倍。` + (cx.lo > 1 || cx.hi < 1 ? `95% CI 沒有跨過 1，資料支持治療組較${cx.hr < 1 ? '慢' : '快'}發生事件。` : '95% CI 跨過 1，還不能確定兩組有差別。') + '<br>';
const hrStats = (cx, lr) => [['Log-rank p', lr ? pv(lr.p) : '無法計算'], ['估計 HR（治療／對照）', cx ? f(cx.hr) : '無法估計'], ['HR 95% CI', cx ? ci(cx.lo, cx.hi) : '—']];
const kmPlot = (t, e, g, names, xlab, xmax) => {
  const p = Plot({ x: [0, xmax], y: [0, 1], xlab, ylab: '無事件比例', h: 340 }), fit = {};
  for (const k of [1, 0]) {
    const T1 = t.filter((_, i) => g[i] === k), E1 = e.filter((_, i) => g[i] === k), r = S.km(T1, E1), end = Math.min(xmax, Math.max(...T1)); let s = 1; const pts = [[0, 1]], at = u => { let v = 1; for (const q of r.steps) if (q.t <= u) v = q.S; return v; };
    r.steps.filter(q => q.t <= end).forEach(q => { pts.push([q.t, s], [q.t, q.S]); s = q.S; }); pts.push([end, s]);
    p.line(pts, k ? 1 : 2, names[k], { hover: false });
    T1.forEach((u, i) => { if (!E1[i] && u <= xmax) p.raw(`<path d="M${p.X(u)} ${p.Y(at(u)) - 5}v10" stroke="var(--c${k ? 1 : 2})" stroke-width="1.5"/>`); });
    r.steps.filter(q => q.t <= end).forEach(q => p.raw(`<circle cx="${p.X(q.t)}" cy="${p.Y(q.S)}" r="7" fill="transparent" data-tip="${names[k]}\n時間 ${f(q.t, 1)}\n存活率 ${pct(q.S)}\n風險人數 ${q.n}"/>`));
    fit[k] = { ...r, n: T1.length, ev: S.sum(E1), at, T1 };
  }
  p.h(.5); return [p, fit];
};
CHAPTERS.push({
  id: 'survival', group: '關聯與模型', title: '存活分析', en: 'Survival analysis', tags: 'HR Kaplan-Meier log-rank Cox hazard ratio censoring 設限 風險比 中位存活 proportional hazards 比例風險 time-to-event competing risk',
  intro: '分析「多久才發生事件」，並正確處理追蹤結束時尚未發生事件的病人。',
  goals: ['說明設限（censoring）與其假設', '解讀 Kaplan–Meier 曲線與 log-rank 檢定', '正確解釋 Cox 模型的風險比'],
  plain: T`<p>存活分析關心的不只是「有沒有發生」，還有<strong>「多久才發生」</strong>。「存活」是歷史沿用的名稱，事件可以是死亡，也可以是復發、住院或停藥。</p>
<dl class="terms">
<dt>設限 censoring</dt><dd>研究結束或失聯時，這個人還沒發生事件。我們只知道「至少撐到這一天」，後面不清楚。這種資料不能丟掉，也不能當成永遠不會發生。</dd>
<dt>Kaplan–Meier 曲線</dt><dd>隨時間畫出「還沒發生事件的比例」。每次有人發生事件，曲線就往下掉一階。掉得越慢越好（事件是壞事時）。</dd>
<dt>中位存活時間</dt><dd>曲線降到 50% 的時間，也就是估計有一半的人已經發生事件的時間點。</dd>
</dl>
<h3>Log-rank 檢定：兩條曲線真的不同嗎？</h3>
<p>每當有人發生事件，log-rank 就問一次：「如果兩組其實一樣，這次事件<strong>照人數比例</strong>應該各分到幾個？」把整段期間加總，得到每組的<strong>期望事件數</strong>，再和<strong>實際事件數</strong>比較。差得越多，$\chi^2$ 越大、p 值越小。</p>
<p>以 6-MP 試驗為例：若兩組沒有差別，6-MP 組預期約有 19.3 人復發，實際只有 9 人；安慰劑組預期約 10.7 人，實際卻有 21 人。落差很大，所以 p 值小於 0.001。</p>
<p>它是「<strong>有沒有差</strong>」的檢定，不會告訴你「<strong>差多少</strong>」。差多少要看 HR。</p>
<h3>風險比 HR：差多少？</h3>
<p>先認識<strong>瞬時風險（hazard）</strong>：到目前為止還沒發生事件的人，接下來很短的時間內發生事件的速度。可以想成汽車儀表板上的時速，HR 就是<strong>兩組時速的比值</strong>。</p>
<div class="tbl"><table><thead><tr><th>HR</th><th>白話意思（事件為壞事時）</th></tr></thead><tbody>
<tr><td>HR = 1</td><td>兩組發生事件的速度一樣</td></tr>
<tr><td>HR = 0.7</td><td>治療組發生事件的速度是對照組的 70%，也就是慢了 30%，治療有利</td></tr>
<tr><td>HR = 2</td><td>治療組發生事件的速度是對照組的 2 倍，治療不利</td></tr>
<tr><td>95% CI 跨過 1</td><td>可能較快也可能較慢，無法確定有差別</td></tr></tbody></table></div>
<p><strong>HR = 0.7 不代表</strong>「少 30% 的人死亡」，也不代表「多活 30% 的時間」。它比較的是速度，不是最後的人數或時間長短。</p>
<h3>HR、RR、OR 有什麼不同？</h3>
<div class="tbl"><table><thead><tr><th>指標</th><th>比較什麼</th><th>考慮發生時間？</th><th>常見於</th></tr></thead><tbody>
<tr><td>RR</td><td>一段期間內，發生事件的<strong>比例</strong></td><td>否</td><td>隨機試驗、世代研究</td></tr>
<tr><td>OR</td><td>發生與未發生的<strong>勝算</strong></td><td>否</td><td>病例對照研究、羅吉斯迴歸</td></tr>
<tr><td>HR</td><td>尚未發生者，發生事件的<strong>速度</strong></td><td>是，也能處理設限</td><td>存活分析、Cox 模型</td></tr></tbody></table></div>
<p>RR 與 OR 的計算例子請見<a href="#/categorical/plain">類別資料與風險指標</a>。</p>`,
  theory: T`<h3>為什麼需要專門的方法？</h3><p>研究結束或失聯時，部分病人尚未發生事件。我們只知道其事件時間<strong>超過</strong>某個時點，稱為右設限（right censoring）。直接刪除或當作無事件，都會造成偏差。</p>
<h3>Kaplan–Meier 估計</h3>
$$\hat{S}(t)=\prod_{t_i\le t}\left(1-\frac{d_i}{n_i}\right)$$
<p>$d_i$ 為 $t_i$ 時的事件數，$n_i$ 為該時點前仍在追蹤的人數（number at risk）。變異數以 Greenwood 公式估計：</p>
$$\widehat{\mathrm{Var}}[\hat{S}(t)]=\hat{S}(t)^2\sum_{t_i\le t}\frac{d_i}{n_i(n_i-d_i)}$$
<h3>Log-rank 檢定</h3><p>在每個事件時點，比較實際事件數 $O$ 與兩組風險相同時的期望事件數 $E$：</p>
$$\chi^2=\frac{(O_1-E_1)^2}{V_1}\qquad \mathrm{df}=1$$
<h3>Cox 比例風險模型</h3>
$$h(t\mid x)=h_0(t)\,e^{\beta_1x_1+\dots+\beta_kx_k}\qquad \mathrm{HR}=e^{\beta_1}$$
<p>HR 是<strong>瞬時事件率</strong>的比值：HR = 0.7 代表在任一時點，尚未發生事件者中，治療組的瞬時事件率為對照組的 0.7 倍。基準風險 $h_0(t)$ 不需指定，因此稱為半參數模型。</p>`,
  when: ['結果為到事件發生的時間，且起始時間定義明確', '設限與預後無關（non-informative censoring）', 'Cox 模型：比例風險假設，即 HR 不隨時間改變'],
  limits: ['HR 不是風險比 RR，也不是存活時間的倍數', '曲線交叉時，log-rank 檢定力低，單一 HR 難以解釋；可考慮限制平均存活時間（RMST）', '曲線尾端風險人數少，波動大，不宜過度解讀', '有競爭風險（例如研究復發時病人先死亡）時，$1-\\mathrm{KM}$ 會高估累積發生率', '把「治療期間有反應者」與「無反應者」比較，會產生 immortal time bias'],
  example: T`<h3>6-MP 維持急性白血病緩解（Freireich 等，1963）</h3>
<p>經典資料：6-mercaptopurine 組 21 人中 9 人復發、12 人設限；安慰劑組 21 人全部復發。時間單位為週。</p>
<ul><li>中位緩解時間：6-MP 組 23 週，安慰劑組 8 週。</li><li>Log-rank $\chi^2=16.8$，$p<0.001$：若兩組復發情形其實相同，幾乎不會看到這麼大的落差。這回答了「<strong>有沒有差</strong>」。</li><li>Cox 模型 HR = 0.21（95% CI 0.09 至 0.47）：6-MP 組復發的速度約為安慰劑組的 21%，也就是慢了約 79%。這回答了「<strong>差多少</strong>」。</li><li>95% CI 整段都小於 1，表示資料支持 6-MP 有利；真實效果可能強到 0.09，也可能弱到 0.47。</li></ul>
<p><strong>解讀：</strong>在任一時點，尚未復發的病人中，6-MP 組的瞬時復發率約為安慰劑組的五分之一。這不是說「79% 的人不會復發」，也不是說「緩解時間變成 5 倍」。若只計算復發比例，會完全忽略追蹤時間長短的資訊。原試驗採配對設計，此處依教學慣例當作獨立兩組分析。</p>`,
  lab: {
    title: '模擬一個存活試驗', desc: '存活時間來自指數分布，設限由失聯與試驗結束造成。短直線代表設限。',
    inputs: [{ id: 'hr', label: '真實 HR', min: 0.3, max: 1.5, step: 0.05, value: 0.6 }, { id: 'm', label: '對照組中位存活（月）', min: 3, max: 30, step: 1, value: 12 }, { id: 'n', label: '每組人數', min: 10, max: 300, step: 10, value: 80 }, { id: 'f', label: '追蹤時間（月）', min: 6, max: 60, step: 3, value: 24 }, { id: 'c', label: '每年失聯率', min: 0, max: 0.4, step: 0.05, value: 0.1, fmt: x => pct(x, 0) }, { id: 'seed', type: 'button', label: '重做試驗' }],
    run(v) {
      const u = S.rng(v.seed * 4801), t = [], e = [], g = [], lam = Math.LN2 / v.m, mu = -Math.log(1 - v.c) / 12;
      for (const k of [1, 0]) for (let i = 0; i < v.n; i++) { const a = u.exp(lam * (k ? v.hr : 1)), w = u(), l = mu ? -Math.log(1 - w) / mu : Infinity, c = Math.min(v.f, l); t.push(Math.min(a, c)); e.push(+(a <= c)); g.push(k); }
      const [p, r] = kmPlot(t, e, g, { 1: '治療組', 0: '對照組' }, '時間（月）', v.f), lr = attempt(() => S.logrank(t, e, g)), cx = attempt(() => S.cox(t, e, g)), at = [0, .25, .5, .75, 1].map(q => q * v.f);
      return { plots: [p], table: { head: ['風險人數', ...at.map(a => f(a, a % 1 ? 1 : 0) + ' 月')], rows: [[1, '治療組'], [0, '對照組']].map(([k, n]) => [n, ...at.map(a => r[k].T1.filter(x => x >= a).length)]) }, stats: [...hrStats(cx, lr), ['中位存活（治療；對照）', `${r[1].median ? f(r[1].median, 1) : '未達到'}；${r[0].median ? f(r[0].median, 1) : '未達到'}`], ['事件數（治療；對照）', `${r[1].ev}；${r[0].ev}`]], say: hrSay(cx) + '縮短追蹤時間會減少<strong>事件數</strong>，使信賴區間變寬。存活試驗的檢定力主要取決於事件數，而不是收案人數。' };
    }
  },
  calc: {
    title: '兩組存活分析計算器', desc: '預設為 Freireich 白血病資料。三欄須依相同順序排列。',
    inputs: [{ id: 't', type: 'area', label: '時間', value: FT }, { id: 'e', type: 'area', label: '事件（1 為發生，0 為設限）', value: FE }, { id: 'g', type: 'area', label: '組別（1 為治療組，0 為對照組）', value: FG }],
    run(v) {
      const t = nums(v.t, '時間'), e = binary(nums(v.e, '事件'), '事件'), g = binary(nums(v.g, '組別'), '組別'); same(t, e, g); if (t.some(a => a < 0)) throw new Error('時間不可為負值'); if (!g.includes(1) || !g.includes(0)) throw new Error('兩組都必須有資料');
      const [p, r] = kmPlot(t, e, g, { 1: '治療組', 0: '對照組' }, '時間', Math.max(...t) * 1.03), lr = S.logrank(t, e, g), cx = attempt(() => S.cox(t, e, g));
      return { plots: [p], table: { head: ['組別', '人數', '事件數', '中位存活時間'], rows: [[1, '治療組'], [0, '對照組']].map(([k, n]) => [n, r[k].n, r[k].ev, r[k].median ?? '未達到']) }, stats: [['Log-rank $\\chi^2$', f(lr.x2)], ...hrStats(cx, lr), ['Cox Wald p', cx ? pv(cx.p) : '—']], say: hrSay(cx) + 'Cox 模型以 Efron 法處理同時間事件（R 的預設）。本工具不檢查比例風險假設，請用下方 R 程式的 <code>cox.zph</code>。' };
    }
  },
  r: T`library(survival)   # R 內附套件

time  <- c(6,6,6,6,7,9,10,10,11,13,16,17,19,20,22,23,25,32,32,34,35,
           1,1,2,2,3,4,4,5,5,8,8,8,8,11,11,12,12,15,17,22,23)
event <- c(1,1,1,0,1,0,1,0,0,1,1,0,0,0,1,1,0,0,0,0,0, rep(1, 21))
group <- factor(rep(c("6-MP", "placebo"), each = 21), levels = c("placebo", "6-MP"))

km <- survfit(Surv(time, event) ~ group)
km                                    # 中位存活時間
plot(km, col = 1:2, xlab = "週", ylab = "緩解比例", mark.time = TRUE)

survdiff(Surv(time, event) ~ group)   # log-rank 檢定
fit <- coxph(Surv(time, event) ~ group)
summary(fit)                          # HR 與 95% CI
cox.zph(fit)                          # 檢查比例風險假設`,
  quiz: [
    { q: '病人在第 8 個月搬家失聯，當時尚未復發。分析時應如何處理？', o: ['刪除該病人', '當作在第 8 個月復發', '在第 8 個月設限', '當作從未復發並追蹤到研究結束'], a: 2, why: '設限保留「至少 8 個月未復發」的資訊。前提是失聯與復發風險無關；若因病情惡化而失聯，結果會有偏差。' },
    { q: 'HR = 0.70（95% CI 0.55 至 0.89）的正確解釋是？', o: ['治療組存活時間延長 30%', '治療組死亡人數少 30%', '在比例風險假設下，治療組任一時點的瞬時事件率約為對照組的 70%', '治療組有 70% 的人存活'], a: 2, why: 'HR 比較的是瞬時事件率，不能直接換算成存活時間或累積風險，應同時報告中位存活或特定時點的存活率。' },
    { q: '兩條 Kaplan–Meier 曲線在第 6 個月明顯交叉，最應注意什麼？', o: ['沒有影響，直接報告 HR', '比例風險假設可能不成立，單一 HR 會誤導', '樣本數一定不夠', '必須刪除第 6 個月以後的資料'], a: 1, why: '交叉代表效果隨時間改變。可考慮分段 HR、RMST 差異或特定時點的存活率，且最好在分析計畫中事先規定。' }],
  refs: ['km', 'mantel', 'cox', 'freireich', 'grambsch', 'hernan']
});

const TRUTH = { lin: ['直線', x => 4 + 6 * x], quad: ['拋物線', x => 3 + 14 * x - 11 * x * x], emax: ['Emax 曲線（先升後平）', x => 2 + 9 * x / (.15 + x)] };
CHAPTERS.push({
  id: 'model-selection', group: '關聯與模型', title: '模型選擇：AIC 與 BIC', en: 'Model selection with AIC and BIC', tags: '赤池資訊準則 赤池訊息量 Akaike information criterion 貝氏資訊準則 Bayesian information criterion AICc OFV 目標函數值 概似比檢定 likelihood ratio test 過度配適 overfitting NONMEM PopPK deviance',
  intro: '在「貼近資料」與「保持簡單」之間取得平衡，從幾個候選模型中選出較合適的一個。',
  goals: ['說明過度配適與懲罰項的意義', '計算並比較 AIC、AICc 與 BIC', '判斷何時用概似比檢定，何時用資訊準則'],
  plain: T`<p>模型放進越多變數，一定越貼近手上的資料，但可能只是把<strong>雜訊也背了下來</strong>。就像學生把考古題答案全背熟，換一份考卷就不會了。AIC 與 BIC 的做法是：<strong>貼近資料就加分，每多用一個參數就扣分。</strong></p>
<dl class="terms">
<dt>過度配適 overfitting</dt><dd>模型在原本的資料上表現很好，遇到新病人卻預測不準。</dd>
<dt>概似 likelihood</dt><dd>在這個模型下，看到手上這批資料有多合理。越大代表越貼近資料。</dd>
<dt>−2LL</dt><dd>把概似取對數再乘以 −2，方向因此相反：<strong>越小代表越貼近資料</strong>。NONMEM 的目標函數值 OFV 就是 −2LL 加減一個常數。</dd>
<dt>AIC 赤池資訊準則</dt><dd>−2LL 加上「2 × 參數個數」。數值越小越好，著重於預測新資料。</dd>
<dt>BIC 貝氏資訊準則</dt><dd>和 AIC 類似，但樣本越大，每個參數扣分越重，因此偏好較簡單的模型。</dd>
<dt>ΔAIC</dt><dd>和最佳模型的 AIC 差距。小於約 2 代表幾乎一樣好；大於約 10 代表明顯較差。</dd>
</dl>
<p><strong>為什麼不用 R² 選模型？</strong>多放一個變數，R² 只會上升或不變，永遠會選到最複雜的模型。</p>
<p><strong>一句話記住：</strong>AIC 單一數值大小沒有意義，只能在同一批資料的模型之間互相比較。最小的只是「候選中較好的」，不保證是好模型。</p>`,
  theory: T`<h3>資訊準則</h3>
$$\mathrm{AIC}=-2\ln\hat L+2k\qquad \mathrm{BIC}=-2\ln\hat L+k\ln n$$
$$\mathrm{AIC_c}=\mathrm{AIC}+\frac{2k(k+1)}{n-k-1}$$
<p>$\hat L$ 為最大概似，$k$ 為估計的參數個數（含截距；線性迴歸還要算入殘差變異 $\sigma^2$），$n$ 為樣本數。$n/k$ 小於約 40 時建議用 $\mathrm{AIC_c}$。$n\ge8$ 時 $\ln n>2$，BIC 的懲罰就比 AIC 重。</p>
<h3>差距與權重</h3>
$$\Delta_i=\mathrm{AIC}_i-\mathrm{AIC}_{\min}\qquad w_i=\frac{e^{-\Delta_i/2}}{\sum_j e^{-\Delta_j/2}}$$
<p>Akaike 權重 $w_i$ 表示在這組候選模型中，各模型獲得的相對支持程度，總和為 1。</p>
<div class="tbl"><table><thead><tr><th></th><th>AIC</th><th>BIC</th></tr></thead><tbody><tr><td>目標</td><td>預測新資料的誤差最小</td><td>找出候選中最可能的模型</td></tr><tr><td>每個參數的懲罰</td><td>2</td><td>$\ln n$</td></tr><tr><td>傾向</td><td>可能稍微偏複雜</td><td>較精簡，小樣本時可能太簡單</td></tr></tbody></table></div>
<h3>概似比檢定 Likelihood ratio test</h3>
<p>若模型 A 是模型 B 的簡化版（巢狀，nested），可以直接檢定多出來的參數是否值得：</p>
$$\Delta(-2LL)=-2\ln\hat L_A-(-2\ln\hat L_B)\;\sim\;\chi^2_{\,k_B-k_A}$$
<p>增加 1 個參數時，$-2LL$（或 OFV）下降超過 3.84 相當於 $p<0.05$，超過 6.63 相當於 $p<0.01$，超過 10.83 相當於 $p<0.001$。非巢狀的模型不能用這個檢定，但可以比較 AIC 或 BIC。</p>`,
  when: ['所有模型使用<strong>完全相同</strong>的資料與結果變數', '候選模型事先依專業知識提出', '以最大概似法估計，且概似的計算方式一致'],
  limits: ['有缺漏值時，各模型實際分析的人數可能不同，AIC 就不能比較', '一個模型用 $y$、另一個用 $\\ln y$ 作為結果時，不能直接比較 AIC', '混合模型若固定效應不同，應以 ML 而非 REML 的概似比較', '選完模型後直接報告 p 值與 CI，會低估不確定性', '檢定變異參數是否為 0 時位在邊界，一般的 $\\chi^2$ 臨界值偏保守', '仍須檢查殘差、參數合理性與外部預測能力'],
  example: T`<h3>哪些因素有助於預測新生兒低體重？</h3><p>R 內建的 <code>birthwt</code> 資料（189 位產婦，59 位新生兒體重低於 2.5 kg），以羅吉斯迴歸逐步加入變數：</p>
<div class="tbl"><table><thead><tr><th>模型</th><th>$k$</th><th>−2LL</th><th>AIC</th><th>BIC</th></tr></thead><tbody>
<tr><td>只有截距</td><td>1</td><td>234.7</td><td>236.7</td><td>239.9</td></tr>
<tr><td>母親體重</td><td>2</td><td>228.7</td><td>232.7</td><td><strong>239.2</strong></td></tr>
<tr><td>＋抽菸</td><td>3</td><td>224.3</td><td>230.3</td><td>240.1</td></tr>
<tr><td>＋種族</td><td>5</td><td>215.0</td><td>225.0</td><td>241.2</td></tr>
<tr><td>＋高血壓病史</td><td>6</td><td>208.2</td><td><strong>220.2</strong></td><td>239.7</td></tr>
<tr><td>＋年齡</td><td>7</td><td>207.9</td><td>221.9</td><td>244.6</td></tr></tbody></table></div>
<ul><li>−2LL 一路下降，但加入年齡只下降 0.4，不足以抵銷懲罰，AIC 因此變大。</li><li>AIC 選擇含高血壓病史的模型。BIC 懲罰較重，選擇只有母親體重的模型，但與前者只差 0.5，幾乎不分高下。</li><li>概似比檢定：加入高血壓病史，−2LL 下降 6.77，自由度 1，$p=0.009$。</li></ul>
<p>兩個準則結論不同很常見。應回到研究目的：重視預測可參考 AIC，希望模型精簡可參考 BIC，已知重要的干擾因子則不論數值都應保留。</p>
<h3>PopPK 的應用</h3><p>比較一室與二室模式、是否納入共變量時，常同時看 OFV 下降量、AIC/BIC、參數精確度與診斷圖，不會只憑一個數字決定。</p>`,
  lab: {
    title: '模型越複雜越好嗎', desc: '資料由你選的真實關係加上隨機誤差產生，再以 1 至 6 次多項式配適。提高次數，看曲線何時開始追著雜訊跑。',
    inputs: [{ id: 't', type: 'select', label: '真實關係', value: 'quad', options: Object.entries(TRUTH).map(([k, q]) => [k, q[0]]) }, { id: 'd', label: '多項式次數', min: 1, max: 6, step: 1, value: 2 }, { id: 'n', label: '樣本數', min: 15, max: 200, step: 5, value: 60 }, { id: 's', label: '隨機誤差 SD', min: .5, max: 4, step: .5, value: 1.5 }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const u = S.rng(v.seed * 6841), g = TRUTH[v.t][1], x = [...Array(v.n)].map(() => u()), y = x.map(a => g(a) + u.norm(0, v.s)), row = (a, d) => [...Array(d + 1)].map((_, j) => (2 * a - 1) ** j), grid = curve(g, 0, 1, 100);
      const ms = [1, 2, 3, 4, 5, 6].map(d => { const m = S.ols(x.map(a => row(a, d)), y), sse = S.sum(m.res.map(e => e * e)), at = a => row(a, d).reduce((s, q, j) => s + q * m.b[j], 0); return { d, at, r2: m.r2, err: Math.sqrt(S.mean(grid.map(([a, b]) => (at(a) - b) ** 2)) + v.s ** 2), ...S.ic(v.n * (Math.log(2 * Math.PI * sse / v.n) + 1), d + 2, v.n) }; });
      const low = k => ms.reduce((a, b) => b[k] < a[k] ? b : a), best = { aic: low('aic'), bic: low('bic'), err: low('err') }, del = k => ms.map(m => [m.d, m[k] - best[k][k]]), now = ms[v.d - 1], top = Math.max(6, Math.min(40, Math.max(...del('aic').concat(del('bic')).map(p => p[1])) * 1.1)), yr = range([...y, ...grid.map(p => p[1])], .1);
      return { plots: [Plot({ x: [0, 1], y: yr, title: '資料與配適曲線', xlab: 'X', ylab: 'Y', h: 280 }).line(grid, 2, '真實關係', { dash: true, hover: false }).line(curve(now.at, Math.min(...x), Math.max(...x), 150), 1, `${v.d} 次多項式`, { hover: false }).dots(x.map((a, i) => [a, y[i], `X ${f(a)}\nY ${f(y[i])}`]), 3, null, 3.5), Plot({ x: [.7, 6.3], y: [-.04 * top, top], xt: [1, 2, 3, 4, 5, 6], title: '與最佳模型的差距（0 為最佳）', xlab: '多項式次數', ylab: 'ΔAIC 或 ΔBIC', h: 230 }).line(del('aic'), 1, 'ΔAIC').line(del('bic'), 2, 'ΔBIC').v(v.d)],
        stats: [['AIC 選擇', best.aic.d + ' 次'], ['BIC 選擇', best.bic.d + ' 次'], ['$R^2$ 最高', '6 次'], ['預測新資料最準', best.err.d + ' 次'], [`${v.d} 次的 $R^2$`, f(now.r2, 3)], [`${v.d} 次的 AIC`, f(now.aic, 1)], [`${v.d} 次的預測誤差`, f(now.err)]],
        say: `<strong>白話解讀：</strong>$R^2$ 一定是最複雜的 6 次最高，但預測新資料最準的是 ${best.err.d} 次。AIC 選 ${best.aic.d} 次、BIC 選 ${best.bic.d} 次。多按幾次「重新抽樣」，會發現 AIC 與 BIC 偶爾也會選錯，它們是參考，不是標準答案。` };
    }
  },
  calc: [{
    title: 'AIC 與 BIC 比較工具', desc: '每行一個模型，格式為「名稱: −2LL, 參數個數」。−2LL 可直接填 NONMEM 的 OFV，但所有模型必須使用同一批資料。',
    inputs: [{ id: 'm', type: 'area', rows: 4, label: '候選模型', value: '一室模式: 1250.4, 5\n二室模式: 1231.9, 7\n三室模式: 1229.8, 9' }, { id: 'n', type: 'number', label: '樣本數 $n$', value: 180, min: 2, int: true }],
    run(v) {
      const ms = groups(v.m).map(g => { if (g.x.length !== 2 || !Number.isInteger(g.x[1]) || g.x[1] < 1) throw new Error(`「${g.name}」需要兩個數字：−2LL 與參數個數（正整數）`); return { name: g.name, m2: g.x[0], k: g.x[1], ...S.ic(g.x[0], g.x[1], v.n) }; }), min = Math.min(...ms.map(m => m.aic)), w = ms.map(m => Math.exp(-(m.aic - min) / 2)), W = S.sum(w), a = ms.find(m => m.aic === min), b = ms.reduce((p, q) => q.bic < p.bic ? q : p), near = ms.filter(m => m !== a && m.aic - min < 2).map(m => m.name);
      return { table: { head: ['模型', '−2LL', '$k$', 'AIC', 'AICc', 'BIC', 'ΔAIC', 'Akaike 權重'], rows: ms.map((m, i) => [m.name, f(m.m2, 1), m.k, f(m.aic, 1), f(m.aicc, 1), f(m.bic, 1), f(m.aic - min, 1), pct(w[i] / W)]) },
        say: `<strong>白話解讀：</strong>AIC 最小的是「${esc(a.name)}」，BIC 最小的是「${esc(b.name)}」${a === b ? '，兩者一致。' : '，兩者不同，請依研究目的與臨床合理性判斷。'}${near.length ? `「${esc(near.join('、'))}」與最佳模型的 ΔAIC 小於 2，幾乎一樣好。` : ''}<br>族群模型的 BIC 該用觀察值數或病人數當 $n$，不同軟體做法不一，請註明。` };
    }
  }, {
    title: '概似比檢定計算器', desc: '只適用於巢狀模型：簡單模型必須是複雜模型的特例。',
    inputs: [{ id: 'a', type: 'number', label: '簡單模型的 −2LL 或 OFV', value: 1250.4 }, { id: 'b', type: 'number', label: '複雜模型的 −2LL 或 OFV', value: 1231.9 }, { id: 'k', type: 'number', label: '多出的參數個數', value: 2, min: 1, max: 100, int: true }],
    run(v) { const d = v.a - v.b; if (d < 0) throw new Error('複雜模型的 −2LL 不應高於簡單模型；請確認兩者是否填反，或複雜模型是否未收斂'); const p = S.chiSf(d, v.k); return { stats: [['−2LL 下降量', f(d)], ['自由度', v.k], ['p 值', pv(p)], ['p < 0.05 所需下降量', f(S.chiUp(.05, v.k))]], say: `<strong>白話解讀：</strong>${p < .05 ? '多出的參數讓模型明顯更貼近資料。' : '多出的參數帶來的改善不明顯，較簡單的模型可能就足夠。'}` }; }
  }],
  r: T`library(MASS)   # R 內建的推薦套件，含 birthwt 資料
d <- within(birthwt, { race <- factor(race); smoke <- factor(smoke); ht <- factor(ht) })

m1 <- glm(low ~ lwt, binomial, d)
m2 <- glm(low ~ lwt + smoke + race, binomial, d)
m3 <- glm(low ~ lwt + smoke + race + ht, binomial, d)
m4 <- glm(low ~ lwt + smoke + race + ht + age, binomial, d)

AIC(m1, m2, m3, m4)
BIC(m1, m2, m3, m4)

# Akaike 權重
a <- AIC(m1, m2, m3, m4)$AIC
round(exp(-(a - min(a)) / 2) / sum(exp(-(a - min(a)) / 2)), 3)

# 巢狀模型的概似比檢定
anova(m2, m3, test = "Chisq")

# 自己計算
ll <- logLik(m3); k <- attr(ll, "df"); n <- nobs(m3)
c(AIC = -2 * c(ll) + 2 * k, BIC = -2 * c(ll) + k * log(n))`,
  quiz: [
    { q: '模型 A 的 AIC 為 210，模型 B 為 225（同一批資料）。正確的解讀是？', o: ['B 較好，因為數值較大', 'A 獲得明顯較多支持', 'A 一定是正確的模型', '兩者差不多'], a: 1, why: 'AIC 越小越好，差距 15 相當大。但這只代表 A 比 B 好，不保證 A 就是正確的模型。' },
    { q: '在模型中加入一個完全無關的隨機變數，通常會發生什麼？', o: ['$R^2$ 下降', '−2LL 上升', '−2LL 略降，AIC 通常上升', 'AIC 一定下降'], a: 2, why: '多一個參數總會更貼近資料一點，但改善量通常小於懲罰 2，因此 AIC 多半上升。' },
    { q: 'PopPK 模型加入一個共變量（多 1 個參數），OFV 由 1500.0 降為 1498.0。應如何判斷？', o: ['下降未達 3.84，改善未達 p < 0.05', '只要下降就該納入', '下降 2 等於 p = 0.02', '無法比較'], a: 0, why: '1 個自由度的 5% 臨界值為 3.84。下降 2.0 對應的 p 約為 0.16。' }],
  refs: ['akaike', 'schwarz', 'burnham', 'bauer', 'hosmer']
});
})();
