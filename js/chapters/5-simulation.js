/* 第五篇：模擬與貝氏方法 */
(() => {
const { f, pct, ci, nums, Plot, curve, hist, forest } = UI, S = Stats, T = String.raw;
const LOS = '2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 8, 9, 10, 12, 14, 15, 18, 22, 30, 45', TEN = [2, 3, 4, 4, 5, 7, 8, 12, 15, 30];
const STAT = { mean: ['平均值', S.mean], med: ['中位數', S.median], sd: ['標準差', S.sd], gm: ['幾何平均值', a => Math.exp(S.mean(a.map(Math.log)))] };
const repHist = (r, xlab, title) => { const lo = Math.min(...r.reps), hi = Math.max(...r.reps), pad = (hi - lo) * .03 || 1, b = hist(r.reps, lo - pad, hi + pad, 36); return Plot({ x: [lo - pad, hi + pad], y: [0, Math.max(...b.map(c => c.y)) * 1.25], title, xlab, ylab: '密度' }).bars(b, 1).v(r.lo).v(r.hi).v(r.est, `原始估計 ${f(r.est)}`); };

CHAPTERS.push({
  id: 'bootstrap', group: '模擬與貝氏方法', title: 'Bootstrap 重抽法', en: 'Bootstrap resampling', tags: '拔靴法 自助法 自助重抽 resampling with replacement percentile BCa 信賴區間 標準誤 jackknife PopPK NONMEM PsN',
  intro: '從手上的樣本反覆重抽，估計任何統計量會有多大的浮動，不必先假設資料是常態。',
  goals: ['說明「抽後放回」的重抽如何估計標準誤', '解讀百分位法與 BCa 信賴區間', '判斷 bootstrap 不適用的情況'],
  plain: T`<p>理想上，想知道結果穩不穩，應該把研究重做很多次。現實中只有一次資料，bootstrap 的想法是：<strong>把手上的樣本當成母體的縮影，從裡面反覆抽樣，假裝重做很多次研究。</strong></p>
<dl class="terms">
<dt>抽後放回</dt><dd>抽到一位病人後把他放回去，下次還可能再抽到。因此每次重抽時，有些人出現兩三次，有些人沒出現。</dd>
<dt>一次重抽樣本</dt><dd>原本有 20 位病人，就抽滿 20 次，組成一份「新」資料，再算一次平均值或中位數。</dd>
<dt>重抽次數 B</dt><dd>重複上面步驟的次數，常用 1000 至 10000 次。它只讓計算更穩定，不會增加病人數。</dd>
<dt>Bootstrap 標準誤</dt><dd>所有重抽結果的標準差，代表估計值大約會浮動多少。</dd>
<dt>百分位信賴區間</dt><dd>把所有重抽結果由小到大排好，去掉頭尾各 2.5%，剩下的範圍就是 95% CI。</dd>
</dl>
<p><strong>一句話記住：</strong>bootstrap 可以算出結果有多不確定，但不能讓少少的資料變多，也不能修正收錯人的問題。</p>`,
  theory: T`<h3>步驟</h3>
<ol><li>由原始樣本 $x_1,\dots,x_n$ 算出估計值 $\hat\theta$。</li><li>抽後放回抽出 $n$ 筆，計算 $\hat\theta^*_b$。</li><li>重複 $B$ 次，得到 $\hat\theta^*_1,\dots,\hat\theta^*_B$。</li></ol>
<h3>標準誤與偏差</h3>
$$\widehat{\mathrm{SE}}=\sqrt{\frac{1}{B-1}\sum_{b=1}^{B}\left(\hat\theta^*_b-\bar\theta^*\right)^2}\qquad \widehat{\text{bias}}=\bar\theta^*-\hat\theta$$
<p>某位病人在一次重抽中完全沒被抽到的機率為 $(1-1/n)^n$，$n$ 夠大時約為 $e^{-1}=36.8\%$。</p>
<h3>信賴區間</h3>
<ul><li><strong>百分位法 percentile</strong>：取重抽結果的第 2.5 與 97.5 百分位數。直觀易懂，但小樣本或偏態時涵蓋率常低於 95%。</li>
<li><strong>BCa 法（偏差校正與加速）</strong>：依重抽分布的偏差 $z_0$ 與偏斜程度 $a$，調整要取的百分位數，通常比百分位法準確。</li></ul>
$$\alpha_{\text{下}}=\Phi\!\left(z_0+\frac{z_0+z_{0.025}}{1-a\,(z_0+z_{0.025})}\right)$$
<p>其中 $z_{0.025}=-1.96$，上界改用 $+1.96$。$z_0$ 由「重抽結果小於 $\hat\theta$ 的比例」換算，$a$ 由每次刪去一筆資料的 jackknife 估計。兩者都為 0 時，BCa 就等於百分位法。</p>
<div class="note"><strong>重抽的單位要和研究設計一致</strong><ul><li>兩組比較：各組分開重抽。</li><li>配對資料：以「對」為單位重抽。</li><li>同一人測量多次（例如血中濃度）：以「病人」為單位，抽到的人整組資料一起帶走。</li></ul></div>`,
  when: ['觀察值（或重抽單位）彼此獨立', '樣本能代表目標族群', '統計量沒有簡單的標準誤公式，例如中位數、比值、模型參數', '不確定常態近似是否合適，想要對照'],
  limits: ['樣本很小時，重抽也只是在少數幾個值之間打轉，區間往往太窄', '不適合估計最大值、最小值等極端統計量', '增加 $B$ 只能減少模擬誤差，不能取代增加樣本數', '小樣本的中位數，重抽結果只有少數幾種可能值，區間較粗略', '無法修正選樣偏差、測量誤差或干擾因子'],
  example: T`<h3>偏態的住院天數（模擬資料）</h3><p>20 位病人的住院天數呈明顯右偏，多數人在 10 天內出院，少數人住到 30 天以上。平均 11.4 天，中位數 7.5 天。</p>
<div class="tbl"><table><thead><tr><th>方法</th><th>平均值的 95% CI（天）</th></tr></thead><tbody><tr><td>t 分布</td><td>6.4 至 16.4</td></tr><tr><td>Bootstrap 百分位法</td><td>7.4 至 16.4</td></tr><tr><td>Bootstrap BCa</td><td>7.9 至 17.8</td></tr></tbody></table></div>
<p>t 區間一定左右對稱；bootstrap 區間會反映資料的右偏，向較大的一側延伸。中位數沒有簡單的標準誤公式，用百分位法可得 95% CI 為 5 至 13 天。</p>
<h3>族群藥動學模型</h3><p>PopPK 研究常以病人為單位重抽，將模型重新配適數百至上千次，再比較原始參數估計值是否接近重抽結果的中位數，以及 95% 區間是否夠窄。區間很寬，表示資料不足以精確估計該參數。報告時也應說明有多少次重抽未能成功收斂。</p>`,
  lab: {
    title: '看 bootstrap 怎麼重抽', desc: '10 位病人的住院天數（模擬資料）。按「再抽一次」看誰被重複抽到、誰沒被抽到；再增加重抽次數，看分布如何成形。',
    inputs: [{ id: 'B', label: '重抽次數 $B$', min: 50, max: 5000, step: 50, value: 1000 }, { id: 'seed', type: 'button', label: '再抽一次' }],
    run(v) {
      const u = S.rng(v.seed * 7919), n = TEN.length, times = Array(n).fill(0); for (let i = 0; i < n; i++) times[Math.floor(u() * n)]++;
      const m = S.sum(times.map((k, i) => k * TEN[i])) / n, r = S.bootstrap([TEN], g => S.mean(g[0]), v.B, u);
      return { plots: [Plot({ x: [0, n], y: [0, Math.max(4, ...times)], yt: [0, 1, 2, 3, 4, 5, 6].filter(k => k <= Math.max(4, ...times)), xt: TEN.map((d, i) => [i + .5, d]), title: '這一次重抽：每位病人被抽到幾次', xlab: '10 位病人各自的住院天數', ylab: '次數', h: 210 }).bars(times.map((k, i) => ({ x0: i, x1: i + 1, y: k, thin: true, tip: `住院 ${TEN[i]} 天\n被抽到 ${k} 次` })), 2), repHist(r, '重抽樣本的平均住院天數', `${v.B} 次重抽的平均值`)],
        stats: [['原始平均值', f(r.est)], ['這次重抽的平均值', f(m)], ['這次沒被抽到', times.filter(k => !k).length + ' 人'], ['Bootstrap SE', f(r.se)], ['95% CI（百分位法）', ci(r.lo, r.hi)]],
        say: `<strong>白話解讀：</strong>原始平均值是 ${f(r.est)} 天。假裝重做 ${v.B} 次研究，中間 95% 的平均值落在 ${ci(r.lo, r.hi)} 天，也就是圖中左右兩條虛線之間。增加重抽次數會讓圖形更平滑，但區間不會一直變窄。` };
    }
  },
  calc: {
    title: 'Bootstrap 信賴區間計算器', desc: '只填第一組，估計該組的統計量；兩組都填，則比較兩組。幾何平均值以比值比較，其餘以差值比較。',
    inputs: [{ id: 'x', type: 'area', label: '第一組資料', value: LOS }, { id: 'y', type: 'area', label: '第二組資料（選填）', value: '' }, { id: 's', type: 'select', label: '統計量', value: 'mean', options: Object.entries(STAT).map(([k, q]) => [k, q[0]]) }, { id: 'B', type: 'select', label: '重抽次數 $B$', value: '5000', options: [['1000', '1000'], ['5000', '5000'], ['10000', '10000']] }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const x = nums(v.x, '第一組'), y = nums(v.y, '第二組'), gm = v.s === 'gm', two = y.length > 0, [name, fn] = STAT[v.s], g = two ? [x, y] : [x];
      if (x.length + y.length > 1000) throw new Error('資料合計最多 1000 筆');
      if (gm && g.flat().some(k => k <= 0)) throw new Error('幾何平均值只適用於大於 0 的資料');
      const lab = name + (two ? gm ? '比（第一組／第二組）' : '差（第一組 − 第二組）' : ''), r = S.bootstrap(g, two ? q => gm ? fn(q[0]) / fn(q[1]) : fn(q[0]) - fn(q[1]) : q => fn(q[0]), +v.B, S.rng(v.seed * 15485863)), b = v.s === 'med' ? null : S.bca(r.reps, r.est, r.infl);
      const t = v.s === 'mean' ? two ? S.tTwo(S.summ(x), S.summ(y)) : S.tOne(S.summ(x)) : null, nul = gm ? 1 : 0, best = b ?? r;
      return { plots: [repHist(r, lab, `${v.B} 次重抽的結果`)], stats: [[lab, f(r.est)], ['Bootstrap SE', f(r.se)], ['偏差', f(r.bias, 3)], ['95% CI（百分位法）', ci(r.lo, r.hi)], ['95% CI（BCa）', b ? ci(b.lo, b.hi) : '中位數不適用'], ...(t ? [['95% CI（t 分布，供對照）', ci(t.lo, t.hi)]] : [])],
        say: (two ? best.lo > nul || best.hi < nul ? `<strong>白話解讀：</strong>95% CI 沒有包含 ${nul}，資料支持兩組的${name}不同。` : `<strong>白話解讀：</strong>95% CI 包含 ${nul}，還不能確定兩組的${name}有差別。` : `<strong>白話解讀：</strong>${name}的估計值為 ${f(r.est)}，合理範圍大約是 ${ci(best.lo, best.hi)}。`) + (Math.min(...g.map(q => q.length)) < 10 ? '<br>有一組不到 10 筆資料，區間可能太窄，請保守解讀。' : '') + '<br>每次重新抽樣的結果會略有不同；差異明顯時，請增加重抽次數。' };
    }
  },
  r: T`library(boot)   # R 內建的推薦套件
los <- c(2,3,3,4,4,5,5,6,6,7,8,9,10,12,14,15,18,22,30,45)

set.seed(2026)                       # 固定種子，結果才能重現
b <- boot(los, function(d, i) mean(d[i]), R = 5000)
b                                    # 估計值、偏差、標準誤
boot.ci(b, type = c("perc", "bca"))

# 中位數
bm <- boot(los, function(d, i) median(d[i]), R = 5000)
boot.ci(bm, type = "perc")

# 不用套件，自己寫
quantile(replicate(5000, mean(sample(los, replace = TRUE))), c(0.025, 0.975))

# 重複測量：以病人為單位重抽（Theoph 為 R 內建的 theophylline 資料）
ids <- unique(as.character(Theoph$Subject))
one <- function() {
  pick <- sample(ids, replace = TRUE)
  d <- do.call(rbind, lapply(pick, function(k) Theoph[Theoph$Subject == k, ]))
  mean(d$conc)
}
quantile(replicate(1000, one()), c(0.025, 0.975))`,
  quiz: [
    { q: '有 20 位病人，每次 bootstrap 重抽應該怎麼抽？', o: ['抽出 10 位，不放回', '抽滿 20 次，每次抽完放回', '抽滿 20 次，不放回', '抽 1000 位新病人'], a: 1, why: '抽後放回才會產生不同的樣本。若不放回又抽滿 20 位，每次都會得到同一份資料。' },
    { q: '將重抽次數由 1000 增加到 100000，主要效果是？', o: ['信賴區間變成約十分之一寬', '等於多收了病人', '減少每次執行之間的隨機差異', '消除選樣偏差'], a: 2, why: '區間寬度主要由原始樣本決定。增加 $B$ 只讓計算結果更穩定。' },
    { q: '30 位病人各抽血 8 次，要對 PopPK 參數做 bootstrap，重抽單位應為？', o: ['每一筆血中濃度', '每一位病人', '每一個時間點', '每一個參數'], a: 1, why: '同一位病人的濃度彼此相關，應整組一起重抽，否則會低估不確定性。' }],
  refs: ['efron', 'efrontib', 'carpenter']
});

/* 模擬用母體：[名稱, 抽樣, 真正平均值] */
const SHAPE = { norm: ['常態', u => u.norm(10, 3), 10], exp: ['右偏（指數）', u => u.exp(.1), 10], ln: ['嚴重右偏（對數常態）', u => Math.exp(u.norm(0, 1.2)), Math.exp(.72)] };
const omega = cv => Math.sqrt(Math.log(1 + cv * cv)), MICS = [.25, .5, 1, 2, 4, 8, 16, 32, 64];
CHAPTERS.push({
  id: 'montecarlo', group: '模擬與貝氏方法', title: '蒙地卡羅模擬', en: 'Monte Carlo simulation', tags: 'Monte Carlo 蒙特卡羅 模擬研究 simulation study PTA probability of target attainment MIC 抗生素 PK/PD 虛擬病人 MCSE 隨機種子 coverage 涵蓋率',
  intro: '用電腦大量產生隨機情境，再數一數結果，回答難以直接用公式計算的問題。',
  goals: ['說明蒙地卡羅模擬的基本步驟', '計算模擬誤差並決定模擬次數', '解讀抗生素的目標達成機率（PTA）', '分辨蒙地卡羅模擬與 bootstrap'],
  plain: T`<p>想知道擲兩顆骰子總和超過 9 的機率，可以用公式算，也可以<strong>真的擲一萬次再數有幾次</strong>。蒙地卡羅模擬就是讓電腦代替你擲骰子，用在公式很難算的問題上。</p>
<dl class="terms">
<dt>輸入分布</dt><dd>先說明每個不確定的因素可能是多少，例如「清除率平均 10 L/h，病人之間差異約 40%」。</dd>
<dt>虛擬病人</dt><dd>電腦依照這些設定，隨機產生的一位病人。產生一萬位，就能看到各種可能的情況。</dd>
<dt>目標達成機率 PTA</dt><dd>某個給藥方式下，有多少比例的虛擬病人達到療效目標。</dd>
<dt>模擬誤差 MCSE</dt><dd>因為只模擬了有限次數而產生的誤差。次數越多，誤差越小。</dd>
<dt>隨機種子 seed</dt><dd>亂數的起點。設定相同的種子，別人才能重現一模一樣的結果。</dd>
</dl>
<div class="tbl"><table><thead><tr><th></th><th>蒙地卡羅模擬</th><th>Bootstrap</th></tr></thead><tbody>
<tr><td>從哪裡抽</td><td>你設定的模型或分布</td><td>手上的真實資料</td></tr>
<tr><td>主要用途</td><td>預測「如果這樣設定，會發生什麼」</td><td>估計「這個結果有多不確定」</td></tr>
<tr><td>最怕什麼</td><td>模型或參數設錯</td><td>樣本太小或沒有代表性</td></tr></tbody></table></div>
<p>兩者都靠大量隨機抽樣，bootstrap 可看成從資料本身抽樣的蒙地卡羅方法。</p>
<p><strong>一句話記住：</strong>模擬一百萬次只代表算得很精確，不代表假設是對的。</p>`,
  theory: T`<h3>步驟</h3>
<ol><li>定義問題與要估計的量，例如達標的機率。</li><li>設定模型與輸入分布，並說明依據。</li><li>隨機產生一組輸入，計算一次結果。</li><li>重複 $N$ 次，摘要所有結果。</li></ol>
<h3>為什麼可行：大數法則</h3>
$$\hat\theta=\frac{1}{N}\sum_{i=1}^{N}g(X_i)\;\longrightarrow\;E[g(X)]\quad\text{當 }N\to\infty$$
<h3>模擬誤差 Monte Carlo standard error</h3>
$$\mathrm{MCSE}(\hat\theta)=\frac{s}{\sqrt N}\qquad\text{估計比例時：}\ \mathrm{MCSE}(\hat p)=\sqrt{\frac{\hat p(1-\hat p)}{N}}$$
<p>$s$ 為 $N$ 次結果的標準差。誤差與 $\sqrt N$ 成反比，要讓誤差減半，模擬次數必須變成 4 倍。</p>
<h3>應用一：抗生素目標達成機率</h3>
<p>$\beta$-內醯胺類抗生素的療效，主要與游離濃度高於最低抑菌濃度（MIC）的時間比例 $fT_{>\mathrm{MIC}}$ 有關。為每位虛擬病人抽出清除率與分布體積，算出 $fT_{>\mathrm{MIC}}$，再計算達標的比例：</p>
$$\mathrm{PTA}(\mathrm{MIC})=\frac{\#\{\,fT_{>\mathrm{MIC}}\ge\text{目標}\,\}}{N}$$
<p>參數常設為對數常態：$CL_i=CL_{\text{典型}}\,e^{\eta_i}$，$\eta_i\sim N(0,\omega^2)$，$\omega^2=\ln(1+CV^2)$。PTA 達到 90% 常被視為可接受的門檻。</p>
<h3>應用二：檢驗統計方法</h3>
<p>先設定真正的答案，再反覆產生資料並分析，就能知道 95% CI 是否真有 95% 的機會包含真值，或某個檢定的型一誤差是否為 5%。</p>`,
  when: ['問題含有多個不確定因素，難以直接用公式求解', '輸入分布與參數有文獻或資料支持', '模型的假設能清楚說明並接受檢驗'],
  limits: ['輸入錯，結果就錯；增加模擬次數無法補救', '忽略參數之間的相關（例如 $CL$ 與 $V$），可能錯估極端病人的比例', '病人間差異與參數估計本身的不確定性是兩回事，只模擬前者會顯得過度有把握', '超出原始研究的族群或劑量範圍時，結果屬於外推', '應報告模擬次數、隨機種子、軟體版本與模擬誤差'],
  example: T`<h3>延長輸注能提高達標率嗎？（假想抗生素）</h3><p>假設某 $\beta$-內醯胺抗生素的 $CL$ 為 10 L/h（CV 40%）、$V$ 為 20 L（CV 25%），蛋白結合可忽略。給藥 1000 mg 每 8 小時一次，目標為 40% $fT_{>\mathrm{MIC}}$，模擬一百萬位虛擬病人：</p>
<div class="tbl"><table><thead><tr><th>MIC（mg/L）</th><th>輸注 0.5 小時</th><th>輸注 3 小時</th></tr></thead><tbody><tr><td>2</td><td>96.7%</td><td>100.0%</td></tr><tr><td>4</td><td>89.8%</td><td>99.9%</td></tr><tr><td>8</td><td>68.2%</td><td>94.1%</td></tr><tr><td>16</td><td>24.2%</td><td>38.7%</td></tr></tbody></table></div>
<p>以 PTA 至少 90% 為標準，輸注 0.5 小時可涵蓋到 MIC 2 mg/L，延長為 3 小時則可涵蓋到 8 mg/L，每日總劑量不變。這說明的是模型的預測；是否真能改善病人預後，仍需要臨床研究。</p>`,
  lab: [{
    title: '模擬次數與誤差', desc: '每位病人發生不良反應的機率固定，問「一群病人中至少 k 人發生」的機率。這題可用二項分布算出正確答案，正好用來檢查模擬準不準。',
    inputs: [{ id: 'n', label: '病人數', min: 5, max: 50, step: 1, value: 20 }, { id: 'p', label: '每人發生機率', min: .01, max: .5, step: .01, value: .1, fmt: x => pct(x, 0) }, { id: 'k', label: '至少幾人（k）', min: 1, max: 10, step: 1, value: 2 }, { id: 'N', type: 'select', label: '模擬次數 $N$', value: '1000', options: ['100', '1000', '10000', '50000'].map(x => [x, x]) }, { id: 'seed', type: 'button', label: '重新模擬' }],
    run(v) {
      const k = v.k, N = +v.N, u = S.rng(v.seed * 32452843), q = k > v.n ? 0 : 1 - S.binomCdf(k - 1, v.n, v.p), pts = [], every = Math.max(1, N / 400); let hit = 0;
      for (let i = 1; i <= N; i++) { let c = 0; for (let j = 0; j < v.n; j++) c += u() < v.p; hit += c >= k; if (i >= 10 && (i <= 200 || i % every < 1)) pts.push([i, hit / i]); }
      const h = i => 1.96 * Math.sqrt(q * (1 - q) / i), est = hit / N, lo = Math.max(0, q - h(30)), hi = Math.min(1, q + h(30)), pad = Math.max(.02, (hi - lo) * .15), band = []; for (let i = 0; i <= 80; i++) { const t = 10 * (N / 10) ** (i / 80); band.push([t, q - h(t), q + h(t)]); }
      const y = [Math.max(0, lo - pad), Math.min(1, hi + pad)], cut = t => Math.max(y[0], Math.min(y[1], t));
      return { plots: [Plot({ x: [10, N], y, logx: true, xt: [10, 100, 1000, 10000, 50000].filter(t => t <= N), xlab: '已模擬次數（對數刻度）', ylab: '估計機率' }).band(band.map(([a, b, c]) => [a, cut(b), cut(c)]), 1, '95% 模擬誤差範圍').line(pts, 1, '模擬估計').line([[10, q], [N, q]], 2, '正確答案', { dash: true, hover: false })],
        stats: [['模擬估計', pct(est, 2)], ['正確答案（二項分布）', pct(q, 2)], ['模擬誤差 MCSE', pct(Math.sqrt(est * (1 - est) / N), 2)]], say: `<strong>白話解讀：</strong>模擬 ${N} 次，得到 ${pct(est)}，正確答案是 ${pct(q)}。剛開始線會大幅跳動，次數越多越貼近正確答案。次數變成 100 倍，誤差才縮小為十分之一。` };
    }
  }, {
    title: '抗生素目標達成機率（PTA）', desc: '假想的 β-內醯胺抗生素，一室模式、穩定狀態、忽略蛋白結合，$V$ 為 20 L（CV 25%）。每次產生 10,000 位虛擬病人。',
    inputs: [{ id: 'd', label: '每次劑量（mg）', min: 250, max: 3000, step: 250, value: 1000 }, { id: 'tau', type: 'select', label: '給藥間隔', value: '8', options: [['6', '每 6 小時'], ['8', '每 8 小時'], ['12', '每 12 小時']] }, { id: 'ti', type: 'select', label: '輸注時間', value: '0.5', options: [['0.5', '0.5 小時'], ['1', '1 小時'], ['3', '3 小時']] }, { id: 'cl', label: '典型清除率（L/h）', min: 2, max: 25, step: 1, value: 10 }, { id: 'cv', label: '病人間差異 CV', min: .1, max: .8, step: .05, value: .4, fmt: x => pct(x, 0) }, { id: 'tg', label: '目標 $fT_{>\\mathrm{MIC}}$', min: .2, max: 1, step: .05, value: .4, fmt: x => pct(x, 0) }],
    run(v) {
      const tau = +v.tau, ti = +v.ti, u = S.rng(20261227), pop = [...Array(10000)].map(() => [v.cl * Math.exp(u.norm(0, omega(v.cv))), 20 * Math.exp(u.norm(0, omega(.25)))]);
      const conc = (t, [cl, V]) => { const k = cl / V, c = v.d / ti / cl, mx = c * (1 - Math.exp(-k * ti)) / (1 - Math.exp(-k * tau)), mn = mx * Math.exp(-k * (tau - ti)); return t <= ti ? c - (c - mn) * Math.exp(-k * t) : mx * Math.exp(-k * (t - ti)); };
      const ts = [...new Set([...Array(41)].map((_, i) => tau * i / 40).concat(ti))].sort((a, b) => a - b), qs = ts.map(t => { const c = pop.slice(0, 1000).map(q => conc(t, q)); return [t, S.quantile(c, .05), S.quantile(c, .95), S.median(c)]; });
      const pta = MICS.map(m => [m, S.mean(pop.map(q => S.fTmic(v.d, tau, ti, q[0], q[1], m) >= v.tg - 1e-9 ? 1 : 0))]), ok = pta.filter(q => q[1] >= .9).at(-1);
      return { plots: [Plot({ x: [0, tau], y: [0, Math.max(...qs.map(q => q[2])) * 1.08], title: '穩定狀態的濃度變化', xlab: '給藥後時間（小時）', ylab: '濃度（mg/L）', h: 250 }).band(qs, 1, '中間 90% 的病人').line(qs.map(q => [q[0], q[3]]), 1, '中位數'), Plot({ x: [.2, 80], y: [0, 1], logx: true, xt: MICS, title: '各 MIC 下的達標機率', xlab: 'MIC（mg/L，對數刻度）', ylab: 'PTA' }).line(pta, 1, 'PTA', { hover: false }).dots(pta.map(([m, p]) => [m, p, `MIC ${m} mg/L\nPTA ${pct(p)}`]), 1).h(.9, '90% 門檻')],
        stats: [2, 4, 8, 16].map(m => [`MIC ${m} 的 PTA`, pct(pta.find(q => q[0] === m)[1])]), say: `<strong>白話解讀：</strong>${ok ? `圖中的 MIC 當中，這個給藥方式最高可讓 MIC ${ok[0]} mg/L 的細菌仍有至少 90% 的虛擬病人達標。` : '即使是圖中最低的 MIC，達標的虛擬病人也不到 90%。'}試著延長輸注時間、縮短給藥間隔或提高清除率，看曲線如何左右移動。PTA 很接近 90% 時，零點幾個百分點的差異可能只是模擬誤差。<br>此模型為教學用途，不可用於決定實際病人的劑量。` };
    }
  }, {
    title: '95% CI 真的有 95% 嗎', desc: '先設定母體的真正平均值，再重複做 500 次研究，計算兩種方法的 95% CI 包含真值的比例。',
    inputs: [{ id: 's', type: 'select', label: '母體形狀', value: 'exp', options: Object.entries(SHAPE).map(([k, q]) => [k, q[0]]) }, { id: 'n', label: '每次研究的人數', min: 5, max: 50, step: 5, value: 10 }, { id: 'seed', type: 'button', label: '重新模擬' }],
    run(v) {
      const [, draw, mu] = SHAPE[v.s], u = S.rng(v.seed * 49979687), N = 500, B = 400, n = v.n, tc = S.tUp(.025, n - 1), reps = new Float64Array(B); let a = 0, b = 0;
      for (let i = 0; i < N; i++) {
        const x = [...Array(n)].map(() => draw(u)), m = S.mean(x), h = tc * S.sd(x) / Math.sqrt(n); a += Math.abs(m - mu) <= h;
        for (let j = 0; j < B; j++) { let s = 0; for (let k = 0; k < n; k++) s += x[Math.floor(u() * n)]; reps[j] = s / n; }
        reps.sort(); b += reps[9] <= mu && mu <= reps[B - 10];   // 第 2.5 與 97.5 百分位
      }
      const rows = [['t 分布', a, 1], ['Bootstrap 百分位', b, 2]].map(([name, k, col]) => { const w = S.wilson(k, N); return { name, est: w.p, lo: w.lo, hi: w.hi, col }; });
      return { plots: [forest(rows, { x: [.6, 1], ref: .95, xlab: '涵蓋率（虛線為 95%）' })], stats: rows.map(r => [r.name + '涵蓋率', pct(r.est)]), say: `<strong>白話解讀：</strong>${rows.map(r => `${r.name}的涵蓋率為 ${pct(r.est)}${r.hi < .95 ? '，低於宣稱的 95%' : r.lo > .95 ? '，高於 95%，偏保守' : '，與 95% 相符'}`).join('；')}。人數少又偏態時，兩種方法都可能不足 95%，bootstrap 也不是萬靈丹。` };
    }
  }],
  calc: {
    title: '模擬次數計算器', desc: '估計比例（例如 PTA、檢定力、涵蓋率）時，需要模擬多少次才夠精確。',
    inputs: [{ id: 'p', type: 'number', label: '預期比例（%）', value: 90, min: 0.1, max: 99.9 }, { id: 'e', type: 'number', label: '可接受的誤差（± 百分點，95%）', value: 1, min: 0.01, max: 20 }, { id: 'N', type: 'number', label: '打算模擬的次數', value: 1000, min: 1, int: true }],
    run(v) { const p = v.p / 100, z = S.normUp(.025), se = Math.sqrt(p * (1 - p) / v.N), need = Math.ceil(z * z * p * (1 - p) / (v.e / 100) ** 2 - 1e-9); return { stats: [['需要的模擬次數', need.toLocaleString('en-US')], [`模擬 ${v.N} 次的 MCSE`, pct(se, 2)], [`模擬 ${v.N} 次的 95% 誤差`, '± ' + pct(z * se, 2)]], say: `<strong>白話解讀：</strong>若真正的比例約為 ${f(v.p, 1)}%，至少要模擬 ${need.toLocaleString('en-US')} 次，結果才大約有 95% 的機會落在真值的 ± ${v.e} 個百分點內。` }; }
  },
  r: T`set.seed(2026)                        # 固定種子，結果才能重現

# 1. 20 位病人、每人 10% 機率，至少 2 人發生不良反應
N <- 1e5
hit <- rbinom(N, 20, 0.10) >= 2
mean(hit)                             # 模擬估計
sqrt(mean(hit) * (1 - mean(hit)) / N) # 模擬誤差 MCSE
1 - pbinom(1, 20, 0.10)               # 正確答案

# 2. 抗生素 PTA：一室模式、間歇輸注、穩定狀態
ft_mic <- function(dose, tau, tinf, cl, v, mic) {
  k    <- cl / v
  css  <- dose / tinf / cl
  cmax <- css * (1 - exp(-k * tinf)) / (1 - exp(-k * tau))
  cmin <- cmax * exp(-k * (tau - tinf))
  up   <- ifelse(cmin >= mic, 0, log(pmax(css - cmin, 1e-12) / pmax(css - mic, 1e-12)) / k)
  down <- pmin(tau - tinf, log(cmax / mic) / k)
  ifelse(cmax <= mic, 0, (tinf - up + down) / tau)
}
omega <- function(cv) sqrt(log(1 + cv^2))
cl <- 10 * exp(rnorm(N, 0, omega(0.40)))
v  <- 20 * exp(rnorm(N, 0, omega(0.25)))
mic <- c(1, 2, 4, 8, 16)
pta <- sapply(c(0.5, 3), function(tinf)
  sapply(mic, function(m) mean(ft_mic(1000, 8, tinf, cl, v, m) >= 0.40)))
dimnames(pta) <- list(MIC = mic, infusion_h = c(0.5, 3))
round(pta, 3)

# 3. 檢查 95% CI 的涵蓋率：指數分布，n = 10，真正平均值為 1
mean(replicate(5000, { ci <- t.test(rexp(10))$conf.int; ci[1] <= 1 && 1 <= ci[2] }))`,
  quiz: [
    { q: '要讓模擬誤差縮小為原來的十分之一，模擬次數應變成幾倍？', o: ['10 倍', '20 倍', '100 倍', '1000 倍'], a: 2, why: '誤差與 $1/\\sqrt N$ 成正比，因此次數需變為 $10^2=100$ 倍。' },
    { q: '某給藥方式在 MIC 4 mg/L 時 PTA 為 92%，正確的解讀是？', o: ['92% 的病人會痊癒', '92% 的虛擬病人達到設定的 PK/PD 目標', '92% 的細菌會被殺死', '模型有 92% 的機率正確'], a: 1, why: 'PTA 只表示達到設定的藥動／藥效目標，不等於臨床治癒率。' },
    { q: '模擬用的清除率取自健康志願者，但要預測重症病人。把模擬次數由 1 千增加到 100 萬，可以解決問題嗎？', o: ['可以，次數夠多就會正確', '可以，因為誤差變小了', '不行，輸入分布不適合目標族群', '不行，因為一定要用 bootstrap'], a: 2, why: '增加次數只會得到更精確的錯誤答案。應改用重症病人的藥動學參數。' }],
  refs: ['metropolis', 'morris', 'roberts']
});

const lnPdf = (x, m, s) => S.normPdf(Math.log(x), m, s) / x;
CHAPTERS.push({
  id: 'bayes', group: '模擬與貝氏方法', title: '貝氏估計', en: 'Bayesian estimation', tags: '貝葉斯 Bayes Bayesian prior posterior likelihood 先驗 後驗 概似 可信區間 credible interval MAP empirical Bayes EBE shrinkage 收縮 TDM 治療藥物監測 MCMC beta-binomial',
  intro: '把已知的資訊與新資料合在一起，更新我們對未知數的看法。',
  goals: ['說明先驗、概似與後驗的關係', '分辨可信區間與信賴區間', '說明治療藥物監測如何用貝氏估計推算個人參數'],
  plain: T`<p>看到病人發燒，在流感季節你會先想到流感，等快篩結果出來再修正判斷。貝氏估計就是把這個過程寫成計算：<strong>原本的看法 + 新證據 = 更新後的看法</strong>。</p>
<dl class="terms">
<dt>先驗 prior</dt><dd>看到這次資料之前，根據過去研究或知識，認為答案大概在哪裡。</dd>
<dt>概似 likelihood</dt><dd>這次收到的資料支持哪些答案。</dd>
<dt>後驗 posterior</dt><dd>把兩者合併後的新看法，會落在先驗與資料之間。</dd>
<dt>95% 可信區間 credible interval</dt><dd>在模型與先驗的前提下，真正的數值有 95% 的機率落在這個範圍。這正是許多人對信賴區間的直覺，但只有貝氏區間才能這樣說。</dd>
<dt>收縮 shrinkage</dt><dd>資料越少，結果越被拉向先驗；資料越多，先驗的影響越小。</dd>
<dt>MAP</dt><dd>後驗分布最高點的數值，也就是「綜合來看最可能的答案」。TDM 軟體常用它估計個別病人的清除率。</dd>
</dl>
<p><strong>生活中的例子：</strong>新餐廳只有 2 則評論，都是 5 星，你不會真的相信它是完美的 5 星，而會猜「大概比平均好一點」。這就是貝氏思考：資料少時，不要離平均太遠。</p>
<p><strong>一句話記住：</strong>先驗要講清楚理由，並檢查換一個先驗後，結論會不會改變。</p>`,
  theory: T`<h3>貝氏定理</h3>
$$p(\theta\mid y)=\frac{p(y\mid\theta)\,p(\theta)}{p(y)}\;\propto\;\underbrace{p(y\mid\theta)}_{\text{概似}}\times\underbrace{p(\theta)}_{\text{先驗}}$$
<h3>比例：Beta 與二項分布</h3>
<p>先驗為 $\mathrm{Beta}(a,b)$，在 $n$ 人中觀察到 $x$ 人有反應：</p>
$$\theta\mid x\sim\mathrm{Beta}(a+x,\;b+n-x)\qquad E(\theta\mid x)=\frac{a+x}{a+b+n}$$
<p>$a+b$ 可以理解為先驗相當於多少位病人的資訊。$\mathrm{Beta}(1,1)$ 代表所有比例一樣可能。</p>
<h3>平均值：以精確度加權</h3>
<p>先驗為 $N(\mu_0,\tau^2)$，資料的估計值為 $\hat\theta$、標準誤為 $s$：</p>
$$\hat\theta_{\text{後驗}}=w\,\hat\theta+(1-w)\,\mu_0\qquad w=\frac{1/s^2}{1/s^2+1/\tau^2}\qquad \mathrm{SD}_{\text{後驗}}=\frac{1}{\sqrt{1/s^2+1/\tau^2}}$$
<p>資料越精確（$s$ 越小），$w$ 越接近 1。</p>
<h3>個人藥動學參數：MAP 估計</h3>
<p>群體模型提供先驗，病人的血中濃度提供資料。MAP 估計找出使下式最小的 $\eta$：</p>
$$\sum_j\frac{\left(\ln C_j-\ln\hat C_j(\eta)\right)^2}{\sigma^2}+\frac{\eta^2}{\omega^2}$$
<p>前一項要求貼近實測濃度，後一項避免偏離群體太遠。NONMEM 的 empirical Bayes estimate（EBE）就是這種估計。採血點太少時，EBE 會往群體平均收縮，此時用 EBE 對共變量作圖可能誤導。</p>
<h3>沒有公式解時：MCMC</h3><p>多數模型無法直接算出後驗，會用馬可夫鏈蒙地卡羅（MCMC）從後驗分布產生大量樣本，再摘要結果。使用時須檢查多條鏈是否收斂（例如 $\hat R$ 接近 1）與有效樣本數。</p>
<div class="tbl"><table><thead><tr><th></th><th>頻率學派</th><th>貝氏</th></tr></thead><tbody><tr><td>未知參數</td><td>固定但未知的數</td><td>用機率分布描述不確定性</td></tr><tr><td>過去資訊</td><td>通常不直接放入</td><td>以先驗放入</td></tr><tr><td>95% 區間</td><td>重複研究時，95% 的區間會包含真值</td><td>真值有 95% 機率落在此區間</td></tr><tr><td>可直接回答</td><td>虛無假設成立時，資料有多罕見</td><td>療效大於某數的機率</td></tr></tbody></table></div>`,
  when: ['有可靠且相關的過去資料，例如群體藥動學模型', '樣本小或每人資料少，需要借用外部資訊', '希望直接回答「效果大於某數的機率」', '需要隨資料累積逐步更新判斷'],
  limits: ['先驗會影響結果，小樣本時影響更大；應事先寫明並做敏感度分析', '「無資訊先驗」並非真的毫無影響，換一種尺度可能就不同', '先驗來自不同族群時（例如以成人推估兒童），結果可能偏差', '可信區間的機率解讀，以模型與先驗合理為前提', 'MCMC 未收斂時，結果不可使用'],
  example: T`<h3>早期試驗的反應率（模擬資料）</h3><p>20 位病人中有 8 位有反應（40%）。過去類似藥物的反應率約 30%，以 $\mathrm{Beta}(6,14)$ 表示，相當於 20 位病人的資訊。</p>
<div class="tbl"><table><thead><tr><th>先驗</th><th>後驗平均</th><th>95% 可信區間</th><th>反應率超過 30% 的機率</th></tr></thead><tbody><tr><td>Beta(1, 1)，不偏好任何比例</td><td>40.9%</td><td>21.8% 至 61.6%</td><td>85%</td></tr><tr><td>Beta(6, 14)，納入過去經驗</td><td>35.0%</td><td>21.2% 至 50.2%</td><td>74%</td></tr></tbody></table></div>
<p>納入過去經驗後，估計值被拉向 30%，區間也變窄。兩種先驗下結論的方向相同，但把握程度不同，應一併報告。</p>
<h3>治療藥物監測（假想藥物）</h3><p>某藥以 100 mg/h 連續輸注，群體清除率為 4 L/h（CV 30%），預期穩定濃度 25 mg/L。病人實測為 40 mg/L，殘餘誤差 CV 15%。</p>
<ul><li>只看群體：清除率 4 L/h，忽略了這位病人的資料。</li><li>只看這一次濃度：100/40 = 2.5 L/h，把測量誤差也當真。</li><li>貝氏估計：約 2.75 L/h（95% 可信區間 2.1 至 3.6），資料占 79% 的權重。</li></ul>`,
  lab: [{
    title: '先驗遇上資料', desc: '估計某藥的反應率。調整先驗的強度與新資料的人數，看後驗曲線往哪邊靠。',
    inputs: [{ id: 'm', label: '先驗：預期反應率', min: .05, max: .95, step: .05, value: .3, fmt: x => pct(x, 0) }, { id: 'k', label: '先驗相當於幾位病人', min: 2, max: 100, step: 1, value: 20 }, { id: 'n', label: '新資料人數', min: 0, max: 200, step: 5, value: 20 }, { id: 'p', label: '新資料的反應率', min: 0, max: 1, step: .05, value: .6, fmt: x => pct(x, 0) }],
    run(v) {
      const x = Math.round(v.n * v.p), a = v.m * v.k, b = v.k - a, A = a + x, B = b + v.n - x, d = (s, t) => curve(q => S.betaPdf(q, s, t), .002, .998, 300), post = d(A, B), like = v.n ? d(x + 1, v.n - x + 1) : null, pr = d(a, b), inner = c => c ? c.filter(q => q[0] > .02 && q[0] < .98).map(q => q[1]) : [], est = A / (A + B), w = v.n / (v.n + v.k);
      const p = Plot({ x: [0, 1], y: [0, Math.max(...inner(post), ...inner(like), ...inner(pr)) * 1.1], xlab: '反應率', ylab: '相對可能性（密度）', h: 320 }).line(pr, 3, '先驗', { dash: true }); if (like) p.line(like, 2, '只看新資料'); p.area(post, 1, null, .15).line(post, 1, '後驗', { w: 3 });
      return { plots: [p], stats: [['新資料', `${x} / ${v.n}`], ['後驗平均', pct(est)], ['95% 可信區間', `${pct(S.betaUp(.975, A, B))} 至 ${pct(S.betaUp(.025, A, B))}`], ['新資料的權重', pct(w, 0)]], say: `<strong>白話解讀：</strong>原本預期 ${pct(v.m, 0)}，${v.n ? `新資料顯示 ${pct(x / v.n, 0)}，合併後估計為 ${pct(est)}。新資料占 ${pct(w, 0)} 的權重。` : '目前沒有新資料，所以看法不變。'}增加新資料人數，後驗會越來越靠近新資料。` };
    }
  }, {
    title: '用一次血中濃度估計清除率', desc: '假想藥物以 100 mg/h 連續輸注，群體典型清除率為 4 L/h，預期穩定濃度 25 mg/L。調整實測濃度與誤差，看個人估計值如何移動。',
    inputs: [{ id: 'c', label: '實測穩定濃度（mg/L）', min: 8, max: 80, step: 1, value: 40 }, { id: 'om', label: '病人間差異 CV', min: .1, max: .8, step: .05, value: .3, fmt: x => pct(x, 0) }, { id: 'sg', label: '殘餘誤差 CV', min: .05, max: .6, step: .05, value: .15, fmt: x => pct(x, 0) }, { id: 'k', label: '測量次數（結果相同）', min: 1, max: 10, step: 1, value: 1 }],
    run(v) {
      const se = omega(v.sg) / Math.sqrt(v.k), raw = 100 / v.c, r = S.bayesNorm(Math.log(4), omega(v.om), Math.log(raw), se), e = Math.exp, dens = (m, s) => curve(x => lnPdf(x, m, s), .2, 15, 400), c = [dens(Math.log(4), omega(v.om)), dens(Math.log(raw), se), dens(r.m, r.s)];
      return { plots: [Plot({ x: [0, 15], y: [0, Math.max(...c.flat().map(q => q[1])) * 1.1], xlab: '這位病人的清除率（L/h）', ylab: '相對可能性（密度）', h: 320 }).line(c[0], 3, '群體先驗', { dash: true }).line(c[1], 2, '只看實測濃度').area(c[2], 1, null, .15).line(c[2], 1, '後驗', { w: 3 })],
        stats: [['群體典型值', '4.00 L/h'], ['只看濃度', f(raw) + ' L/h'], ['貝氏估計', f(e(r.m)) + ' L/h'], ['95% 可信區間', ci(e(r.m - 1.959964 * r.s), e(r.m + 1.959964 * r.s))], ['資料的權重', pct(r.w, 0)]], say: `<strong>白話解讀：</strong>貝氏估計落在群體值與「只看濃度」之間。測量誤差越大，越相信群體；測量次數越多，越相信這位病人自己的資料。<br>此為教學模型，不可用於決定實際病人的劑量。估計值為對數尺度的後驗最高點，也就是後驗中位數。` };
    }
  }],
  calc: [{
    title: '比例的貝氏計算器', desc: '先驗為 $\\mathrm{Beta}(a,b)$。沒有明確的過去資訊時，可用 $a=b=1$。',
    inputs: [['x', '有反應人數', 8, { min: 0, int: true }], ['n', '總人數', 20, { min: 1, int: true }], ['a', '先驗 $a$', 1, { min: .01 }], ['b', '先驗 $b$', 1, { min: .01 }], ['t', '關心的門檻（%）', 30, { min: 0, max: 100 }]].map(([id, label, value, o]) => ({ id, label, value, type: 'number', ...o })),
    run(v) { if (v.x > v.n) throw new Error('有反應人數不可大於總人數'); const A = v.a + v.x, B = v.b + v.n - v.x, p = 1 - S.betaCdf(v.t / 100, A, B), w = S.wilson(v.x, v.n); return { stats: [['後驗分布', `Beta(${+A.toFixed(2)}, ${+B.toFixed(2)})`], ['後驗平均', pct(A / (A + B))], ['95% 可信區間', `${pct(S.betaUp(.975, A, B))} 至 ${pct(S.betaUp(.025, A, B))}`], ['大於門檻的機率', pct(p)], ['觀察比例', pct(v.x / v.n)], ['95% 信賴區間（Wilson，供對照）', `${pct(w.lo)} 至 ${pct(w.hi)}`]], say: `<strong>白話解讀：</strong>在這個先驗下，真正的比例大於 ${v.t}% 的機率約為 ${pct(p)}。請換一組先驗再算一次，看結論是否改變。` }; }
  }, {
    title: '合併先驗與估計值', desc: '適用於平均值差、$\\ln(\\mathrm{HR})$、$\\ln(\\mathrm{OR})$ 等近似常態的估計值。比值請先取對數；預設值為 $\\ln(0.70)$。',
    inputs: [['m0', '先驗平均', 0], ['s0', '先驗 SD', .35, { min: 1e-6 }], ['x', '新資料的估計值', -.357], ['s', '新資料的標準誤', .15, { min: 1e-6 }]].map(([id, label, value, o]) => ({ id, label, value, type: 'number', ...o })),
    run(v) { const r = S.bayesNorm(v.m0, v.s0, v.x, v.s), lo = r.m - 1.959964 * r.s, hi = r.m + 1.959964 * r.s, p = S.normCdf(-r.m / r.s); return { stats: [['後驗平均', f(r.m, 3)], ['後驗 SD', f(r.s, 3)], ['95% 可信區間', ci(lo, hi, 3)], ['小於 0 的機率', pct(p)], ['資料的權重', pct(r.w, 0)], ['取指數後（HR 或 OR）', `${f(Math.exp(r.m))}（${ci(Math.exp(lo), Math.exp(hi))}）`]], say: `<strong>白話解讀：</strong>合併後，真正的效果小於 0（比值小於 1）的機率為 ${pct(p)}。新資料占 ${pct(r.w, 0)} 的權重。` }; }
  }],
  r: T`# 1. 反應率：Beta 先驗 + 二項資料
x <- 8; n <- 20; a <- 6; b <- 14
A <- a + x; B <- b + n - x
A / (A + B)                               # 後驗平均
qbeta(c(0.025, 0.975), A, B)              # 95% 可信區間
1 - pbeta(0.30, A, B)                     # 反應率超過 30% 的機率

# 2. TDM：MAP 估計清除率（連續輸注，Css = rate / CL）
rate <- 100; css <- 40; tvcl <- 4
om2 <- log(1 + 0.30^2); sg2 <- log(1 + 0.15^2)
obj <- function(eta) (log(css) - log(rate / (tvcl * exp(eta))))^2 / sg2 + eta^2 / om2
eta <- optimize(obj, c(-3, 3), tol = 1e-8)$minimum
tvcl * exp(eta)                           # 個人清除率
tvcl * exp(eta + c(-1.96, 1.96) / sqrt(1 / sg2 + 1 / om2))

# 3. 簡單的 MCMC（Metropolis），應接近第 1 部分的答案
set.seed(2026)
logpost <- function(p) if (p <= 0 || p >= 1) -Inf else dbinom(x, n, p, log = TRUE) + dbeta(p, a, b, log = TRUE)
p <- numeric(20000); p[1] <- 0.5
for (i in 2:length(p)) {
  new  <- p[i - 1] + rnorm(1, 0, 0.12)
  p[i] <- if (log(runif(1)) < logpost(new) - logpost(p[i - 1])) new else p[i - 1]
}
p <- p[-(1:2000)]                         # 捨棄初期未穩定的部分
mean(p); quantile(p, c(0.025, 0.975))`,
  quiz: [
    { q: '95% 可信區間為 0.21 至 0.50，正確的解讀是？', o: ['重複研究 100 次，有 95 次得到這個區間', '在模型與先驗的前提下，真值有 95% 機率在此區間', '95% 的病人落在此區間', '虛無假設有 5% 機率為真'], a: 1, why: '貝氏方法以機率分布描述參數，因此可以直接這樣說。頻率學派的信賴區間則不行。' },
    { q: '維持同樣的先驗，收案人數由 20 人增加到 2000 人，會發生什麼？', o: ['先驗的影響變大', '後驗幾乎由資料決定', '後驗等於先驗', '無法計算'], a: 1, why: '資料越多，概似的權重越大，不同的合理先驗會得到相近的結論。' },
    { q: '某病人只抽一次血，且測量誤差很大。其清除率的貝氏估計最可能如何？', o: ['接近群體典型值', '完全等於由濃度直接換算的值', '等於 0', '與群體模型無關'], a: 0, why: '資料的資訊少，估計值會往群體平均收縮，這就是 shrinkage。' }],
  refs: ['bda', 'spiegel', 'savic', 'bauer']
});
})();
