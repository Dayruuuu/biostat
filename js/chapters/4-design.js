/* 第四篇：研究設計與判讀 */
(() => {
const { f, pv, pct, ci, nums, same, Plot, curve, forest } = UI, S = Stats, T = String.raw;
const num = (id, label, value, o = {}) => ({ id, label, value, type: 'number', ...o });
const ALPHA = num('a', '雙尾 $\\alpha$', 0.05, { min: 0.0001, max: 0.5 }), POW = num('p', '目標檢定力（%）', 80, { min: 50, max: 99.9 }), LOSS = num('l', '預期流失率（%）', 10, { min: 0, max: 90 });
const inflate = (n, l) => Math.ceil(n / (1 - l / 100) - 1e-9);

CHAPTERS.push({
  id: 'power', group: '研究設計與判讀', title: '檢定力與樣本數估計', en: 'Statistical power and sample size estimation', tags: 'power sample size effect size beta 效果量 流失率 MCID Schoenfeld G*Power 樣本數計算 事件數',
  intro: '在收案之前就決定要收多少人，避免研究太小而沒有結論，或太大而浪費資源。',
  goals: ['說明決定樣本數的四個要素', '計算常見設計所需的樣本數', '寫出完整的樣本數估計段落'],
  plain: T`<p>樣本數估計在回答：<strong>要收多少人，才有足夠機會看見真正存在的效果？</strong>像在找遠處的東西，東西越小（效果小）或霧越濃（變異大），就需要越好的望遠鏡（更多人）。</p>
<dl class="terms">
<dt>檢定力 power</dt><dd>效果真的存在時，研究能得到顯著結果的機率。80% 表示同樣的研究做 100 次，約 80 次會發現，另外約 20 次會錯過。</dd>
<dt>顯著水準 α</dt><dd>其實沒有效果，卻誤判為有效的機率上限，通常設為 0.05。「雙尾」表示變好和變壞都列入考慮。</dd>
<dt>效果量</dt><dd>你想要偵測的差距。應該選「臨床上值得在意的最小差距」，而不是最樂觀的猜測。</dd>
<dt>事件率</dt><dd>追蹤期間內，發生事件的人數除以總人數。例如追蹤一年，100 人中有 30 人復發，一年事件率就是 30%。「事件」由研究定義，可以是復發、死亡，也可以是治療成功。</dd>
<dt>對照組與治療組事件率</dt><dd>對照組事件率通常查類似病人的文獻；治療組事件率則是你認為有意義的目標，例如希望由 30% 降到 20%。這時 RR = 20/30 = 0.67，絕對差異是 10 個百分點，NNT 為 10。</dd>
<dt>流失率</dt><dd>預期中途退出或失聯的比例。需要 588 人、預期流失 10%，就要多收一些，才能確保最後人數足夠。</dd>
<dt>HR 與事件數</dt><dd>存活研究看的是發生事件的速度比（HR）。這類研究的檢定力主要來自「發生了幾個事件」，不是「收了幾個人」，所以先算事件數再換算人數。HR 的說明見<a href="#/survival/plain">存活分析</a>。</dd>
</dl>
<p><strong>什麼會讓人數增加？</strong>想偵測的差距變小、資料變異變大、檢定力要求變高，或 α 訂得更嚴格。</p>`,
  theory: T`<h3>四個互相牽動的要素</h3><p>顯著水準 $\alpha$、檢定力 $1-\beta$、效果量、樣本數。固定其中三個，就能求出第四個。</p>
<h3>兩獨立組平均值（每組人數，常態近似）</h3>
$$n=\frac{2\,(z_{1-\alpha/2}+z_{1-\beta})^2\,\sigma^2}{\Delta^2}=\frac{2\,(z_{1-\alpha/2}+z_{1-\beta})^2}{d^2}$$
<p>雙尾 $\alpha=0.05$、檢定力 80% 時，$(1.96+0.84)^2\approx7.85$，因此可用 $n\approx16/d^2$ 快速估算。本站工具以非中央 $t$ 分布計算，結果與 R 的 <code>power.t.test</code> 一致，會比常態近似多 1 人左右。</p>
<h3>兩獨立組比例</h3>
$$n=\frac{\left[z_{1-\alpha/2}\sqrt{2\bar{p}(1-\bar{p})}+z_{1-\beta}\sqrt{p_1(1-p_1)+p_2(1-p_2)}\right]^2}{(p_1-p_2)^2}\qquad \bar{p}=\frac{p_1+p_2}{2}$$
<h3>存活分析：先算事件數（Schoenfeld）</h3>
$$D=\frac{(z_{1-\alpha/2}+z_{1-\beta})^2}{\pi_1\pi_2\,(\ln\mathrm{HR})^2}\qquad N=\frac{D}{\text{整體事件機率}}$$
<p>$\pi_1$、$\pi_2$ 為兩組分派比例；1:1 分派時 $\pi_1\pi_2=0.25$。</p>
<h3>納入流失</h3>$$n_{\text{收案}}=\frac{n}{1-\text{流失率}}$$`,
  when: ['效果量應取自最小臨床重要差異（MCID）或可靠的先前證據', 'SD 或對照組事件率應取自相似族群，並考慮其不確定性', '樣本數計算的方法必須與主要分析方法一致'],
  limits: ['用小型前導研究觀察到的效果量估算，通常過度樂觀', '事後檢定力（以觀察效果計算的 post hoc power）只是 p 值的另一種寫法，沒有額外資訊；應改看信賴區間', '「中等效果 $d=0.5$」不能取代臨床理由', '群集隨機、重複測量、多個主要終點都需要額外調整'],
  example: T`<h3>降壓藥試驗的樣本數段落</h3>
<p>設定：臨床上重要的差異為 5 mmHg，文獻中的 SD 為 12 mmHg，因此 $d=5/12=0.42$。</p>
$$n=\frac{2(1.960+0.842)^2\times12^2}{5^2}=90.4$$
<p>以 $t$ 分布計算為每組 92 人；若考慮 15% 流失，$92/0.85=108.2$，每組需收案 109 人，共 218 人。</p>
<p><strong>計畫書寫法：</strong>「假設兩組收縮壓變化的平均差異為 5 mmHg、標準差 12 mmHg，以雙尾顯著水準 0.05、檢定力 80% 的雙樣本 <em>t</em> 檢定計算，每組需 92 人；考慮 15% 流失率，每組收案 109 人，共 218 人。」</p>`,
  lab: {
    title: '檢定力曲線', desc: '兩獨立組平均值比較。橘色虛線顯示：若真實效果只有假設的 80%，檢定力會掉多少。',
    inputs: [{ id: 'd', label: '平均差異 $\\Delta$', min: 1, max: 20, step: 0.5, value: 5 }, { id: 's', label: '標準差 $\\sigma$', min: 2, max: 30, step: 1, value: 12 }, { id: 'a', label: '顯著水準 $\\alpha$', min: 0.001, max: 0.1, step: 0.001, value: 0.05 }, { id: 'p', label: '目標檢定力', min: 0.6, max: 0.95, step: 0.01, value: 0.8, fmt: x => pct(x, 0) }, { id: 'n', label: '目前每組人數', min: 5, max: 400, step: 1, value: 50 }],
    run(v) {
      const d = v.d / v.s, need = S.solveN(n => S.powerT(d, n, n, v.a), v.p), M = Math.max(20, Math.min(2000, Math.ceil(Math.max(need, v.n) * 1.6))), ns = [...new Set([...Array(70)].map((_, i) => Math.round(2 + (M - 2) * i / 69)))], pw = S.powerT(d, v.n, v.n, v.a);
      const p = Plot({ x: [0, M], y: [0, 1], xlab: '每組樣本數', ylab: '檢定力', h: 330 }).line(ns.map(n => [n, S.powerT(d, n, n, v.a)]), 1, '假設效果').line(ns.map(n => [n, S.powerT(.8 * d, n, n, v.a)]), 2, '真實效果為假設的 80%', { dash: true }).h(v.p); if (need <= M) p.v(need, `需要 ${need} 人`); p.dots([[v.n, pw, `目前每組 ${v.n} 人\n檢定力 ${pct(pw)}`]], 1, null, 7);
      return { plots: [p], stats: [['效果量 $d$', f(d)], ['每組所需人數', need], ['總人數', 2 * need], ['目前人數的檢定力', pct(pw)], ['效果打八折時需要', S.solveN(n => S.powerT(.8 * d, n, n, v.a), v.p)]], say: '效果量減半，樣本數約需 4 倍。這就是為什麼高估效果量，是試驗失敗最常見的原因之一。' };
    }
  },
  calc: [{
    title: '兩組平均值', inputs: [num('d', '要偵測的平均差異', 5), num('s', '標準差', 12, { min: 0.000001 }), ALPHA, POW, num('k', '分派比例（第 2 組／第 1 組）', 1, { min: 0.1, max: 10 }), LOSS, { id: 't', type: 'select', label: '設計', value: 'i', options: [['i', '兩獨立組'], ['p', '配對（SD 為差值的 SD）']] }],
    run(v) {
      if (!v.d) throw new Error('平均差異不可為 0'); const d = v.d / v.s;
      if (v.t === 'p') { const n = S.solveN(m => S.powerPaired(d, m, v.a), v.p / 100); return { stats: [['$d_z$', f(Math.abs(d), 3)], ['所需對數', n], ['考慮流失後', inflate(n, v.l)], ['實際檢定力', pct(S.powerPaired(d, n, v.a))]], say: '配對設計不使用分派比例。' }; }
      const n = S.solveN(m => S.powerT(d, m, Math.ceil(m * v.k - 1e-9) < 2 ? 2 : Math.ceil(m * v.k - 1e-9), v.a), v.p / 100), n2 = Math.max(2, Math.ceil(n * v.k - 1e-9)); return { stats: [['$d$', f(Math.abs(d), 3)], ['第 1 組', n], ['第 2 組', n2], ['總人數', n + n2], ['考慮流失後總收案', inflate(n, v.l) + inflate(n2, v.l)], ['實際檢定力', pct(S.powerT(d, n, n2, v.a))]] };
    }
  }, {
    title: '兩組比例', desc: '事件率是追蹤期間內，發生事件（例如復發）的人數除以總人數。對照組填文獻中類似病人的數值，治療組填你希望達到的數值。', inputs: [num('x', '治療組事件率（%）', 20, { min: 0.01, max: 99.99 }), num('y', '對照組事件率（%）', 30, { min: 0.01, max: 99.99 }), ALPHA, POW, LOSS],
    run(v) { if (v.x === v.y) throw new Error('兩組事件率不可相同'); const n = S.solveN(m => S.powerProp(v.x / 100, v.y / 100, m, v.a), v.p / 100); return { stats: [['每組人數', n], ['總人數', 2 * n], ['考慮流失後總收案', 2 * inflate(n, v.l)], ['實際檢定力', pct(S.powerProp(v.x / 100, v.y / 100, n, v.a))]], say: `<strong>白話解讀：</strong>每 100 人中，對照組約 ${f(v.y, 1)} 人、治療組約 ${f(v.x, 1)} 人發生事件。RR = ${f(v.x / v.y)}，絕對差異 ${f(Math.abs(v.y - v.x), 1)} 個百分點，約每治療 ${Math.ceil(100 / Math.abs(v.y - v.x) - 1e-9)} 人就${v.x < v.y ? '少' : '多'} 1 人發生事件。<br>` + '採未校正的常態近似（同 R 的 <code>power.prop.test</code>）。預期事件數很少時，應改用精確方法或模擬。' }; }
  }, {
    title: '存活分析（log-rank／Cox）', desc: 'HR 是兩組發生事件的速度比：0.7 表示治療組的速度是對照組的 70%。整體事件機率是兩組合計，追蹤期間內會發生事件的人數比例。', inputs: [num('h', '假設的 HR', 0.7, { min: 0.01, max: 100 }), num('e', '追蹤期間整體事件機率（%）', 60, { min: 0.1, max: 100 }), num('k', '治療組分派比例（%）', 50, { min: 5, max: 95 }), ALPHA, POW, LOSS],
    run(v) { if (v.h === 1) throw new Error('HR 不可為 1'); const D = Math.ceil(S.nEvents(v.h, v.a, v.p / 100, v.k / 100)), N = Math.ceil(D / (v.e / 100) - 1e-9); return { stats: [['所需事件數', D], ['所需總人數', N], ['考慮流失後總收案', inflate(N, v.l)]], say: '整體事件機率為兩組依分派比例加權的平均，取決於收案期、追蹤期與基礎風險。' }; }
  }, {
    title: '其他設計', desc: '相關係數採 Fisher $z$ 近似。ANOVA 的 Cohen’s $f$ 為各組平均值的標準差除以組內 SD。不劣性以反應率計算，單側 $\\alpha$ 為雙尾 $\\alpha$ 的一半，並假設兩組真實反應率相同。',
    inputs: [{ id: 't', type: 'select', label: '設計', value: 'anova', options: [['anova', '單因子 ANOVA'], ['corr', '相關係數'], ['ni', '不劣性（兩組反應率）']] }, num('e', '效果量：$f$、$r$，或反應率（0 至 1）', 0.25, { min: 0.001, max: 0.999 }), num('g', '組數（ANOVA）', 3, { min: 2, max: 50, int: true }), num('m', '不劣性界值（0 至 1）', 0.1, { min: 0.001, max: 0.9 }), ALPHA, POW],
    run(v) { const P = v.p / 100; if (v.t === 'anova') { const n = S.solveN(m => S.powerAnova(v.e, v.g, m, v.a), P); return { stats: [['每組人數', n], ['總人數', n * v.g], ['實際檢定力', pct(S.powerAnova(v.e, v.g, n, v.a))]] }; } if (v.t === 'corr') return { stats: [['總人數', Math.ceil(S.nCorr(v.e, v.a, P))]] }; const n = Math.ceil(S.nNIProp(v.e, v.e, v.m, v.a / 2, P)); return { stats: [['每組人數', n], ['總人數', 2 * n]] }; }
  }],
  r: T`# 兩獨立組平均值
power.t.test(delta = 5, sd = 12, sig.level = 0.05, power = 0.80)

# 固定人數，反求檢定力
power.t.test(n = 50, delta = 5, sd = 12)$power

# 兩組比例
power.prop.test(p1 = 0.20, p2 = 0.30, power = 0.80)

# 存活分析所需事件數（Schoenfeld，1:1 分派）
(qnorm(0.975) + qnorm(0.80))^2 / (0.25 * log(0.7)^2)

# 複雜設計可用模擬：偏態資料的 Mann-Whitney 檢定力
set.seed(1)
mean(replicate(1000, wilcox.test(rlnorm(40), rlnorm(40, 0.6))$p.value < 0.05))`,
  quiz: [
    { q: '其他條件不變，要偵測的差異由 10 縮小為 5，樣本數約變為？', o: ['2 倍', '4 倍', '一半', '不變'], a: 1, why: '$n$ 與 $1/\\Delta^2$ 成正比，差異減半，樣本數約為 4 倍。' },
    { q: '試驗結果 $p=0.30$，審查者要求補算「事後檢定力」。最好的回應是？', o: ['以觀察到的差異計算檢定力並報告', '說明事後檢定力由 p 值決定、沒有新資訊，並報告效果的信賴區間', '增加樣本直到顯著', '改用單尾檢定'], a: 1, why: '以觀察效果計算的檢定力與 p 值一一對應。信賴區間能直接說明哪些效果大小仍與資料相容。' },
    { q: '存活試驗的檢定力主要由什麼決定？', o: ['收案總人數', '事件數', '研究中心數', '中位年齡'], a: 1, why: 'Log-rank 與 Cox 檢定的資訊量來自事件。收很多低風險病人但事件很少，檢定力仍然不足。' }],
  refs: ['gpower', 'schoenfeld', 'cohen', 'altman']
});

const judge = (lo, hi, M) => lo > 0 ? ['優越性成立', '95% CI 完全高於 0，試驗組顯著較佳，不劣性也同時成立。'] : lo > -M ? hi < 0 ? ['不劣性成立，但顯著較差', 'CI 高於 −M，但完全低於 0：差距在可接受範圍內，統計上仍較差。界值的合理性需要仔細檢視。'] : ['不劣性成立', '95% CI 下限高於 −M，可排除「差到無法接受」；但 CI 包含 0，不能宣稱優越。'] : hi < -M ? ['劣性', '95% CI 完全低於 −M，試驗組差距超過可接受範圍。'] : ['尚無定論', '95% CI 跨越 −M，無法排除不可接受的劣勢。這不等於證明試驗組較差。'];
const niPlot = (d, M) => { const L = Math.max(.15, Math.abs(d.lo), Math.abs(d.hi), M) * 1.2; return forest([{ name: '差異', est: d.d, lo: d.lo, hi: d.hi }], { x: [-L, L], xlab: '反應率差異（試驗組 − 對照組）', left: 55, extra: p => { p.v(-M, '−M').v(0); } }); };
CHAPTERS.push({
  id: 'trials', group: '研究設計與判讀', title: '臨床試驗統計方法', en: 'Statistical methods in clinical trials', tags: 'RCT randomization non-inferiority equivalence bioequivalence TOST interim analysis O\'Brien-Fleming Pocock intention-to-treat per-protocol estimand missing data 隨機分派 不劣性 等效性 生體相等性 期中分析 意向治療 多重性 交叉試驗 crossover CONSORT',
  intro: '從隨機分派、分析族群到期中分析，掌握臨床試驗特有的統計議題。',
  goals: ['比較優越性、不劣性與等效性試驗的假設', '說明 ITT、per-protocol 與 estimand', '理解期中分析為何需要調整 $\\alpha$'],
  plain: T`<p>臨床試驗的統計方法，大多是為了守住兩件事：<strong>比較要公平</strong>，以及<strong>規則要在看到結果之前訂好</strong>。</p>
<dl class="terms">
<dt>隨機分派</dt><dd>像丟硬幣決定誰用哪種治療，讓兩組在年齡、嚴重度，甚至沒有測量到的因素上，平均而言都相近。</dd>
<dt>優越性試驗</dt><dd>想證明新藥<strong>比較好</strong>。</dd>
<dt>不劣性試驗</dt><dd>想證明新藥<strong>沒有差到不能接受</strong>。適合新藥有其他優點時，例如較安全、較方便或較便宜。</dd>
<dt>不劣性界值 M</dt><dd>事先約定「最多可以差多少」。例如治癒率最多容許低 10 個百分點；信賴區間最差的一端沒有超過這條線，才算不劣。</dd>
<dt>生體相等性</dt><dd>學名藥與原廠藥進入血液的量和速度是否夠接近，常以 AUC 與 C<sub>max</sub> 判斷。</dd>
<dt>意向治療 ITT</dt><dd>分到哪一組，就算哪一組，即使病人後來沒有乖乖吃藥。這樣才能保住隨機分派帶來的公平。</dd>
<dt>依計畫書分析 PP</dt><dd>只看有照規定完成治療的人。問題是「願意照做的人」可能本來就不同。</dd>
<dt>期中分析</dt><dd>試驗還沒結束就先看結果。看越多次，越容易碰巧看到顯著，所以每次的標準要訂得更嚴。</dd>
</dl>`,
  theory: T`<h3>三種試驗目的</h3><p>令 $\delta=\mu_T-\mu_C$，數值越大代表越好，$M>0$ 為事先決定的界值：</p>
<div class="tbl"><table><thead><tr><th>設計</th><th>$H_0$</th><th>以信賴區間判斷</th></tr></thead><tbody>
<tr><td>優越性 superiority</td><td>$\delta=0$</td><td>95% CI 不包含 0</td></tr>
<tr><td>不劣性 non-inferiority</td><td>$\delta\le-M$</td><td>95% CI 下限 &gt; $-M$（單側 $\alpha=0.025$）</td></tr>
<tr><td>等效性 equivalence</td><td>$|\delta|\ge M$</td><td>CI 完全落在 $(-M,M)$</td></tr></tbody></table></div>
<h3>生體相等性：雙單尾檢定 TOST</h3><p>AUC 與 $C_{max}$ 取對數後分析，幾何平均值比（GMR）的 <strong>90% CI</strong> 必須完全落在 80.00% 至 125.00%。這等同於兩個單尾檢定各用 $\alpha=0.05$：</p>
$$\exp\!\left[\ln(\mathrm{GMR})\pm t_{0.95,\,n-2}\sqrt{\frac{2\,s_w^2}{n}}\right]\qquad s_w^2=\ln(1+CV_w^2)$$
<p>此式適用於兩序列人數相同的 2×2 交叉設計，$n$ 為總人數。</p>
<h3>分析族群與 estimand</h3>
<ul><li><strong>意向治療 ITT</strong>：依隨機分派的組別分析所有人，保留隨機化的可比性，是優越性試驗的主要分析。</li><li><strong>依計畫書 per-protocol（PP）</strong>：只納入遵從計畫者，可能破壞可比性。</li><li><strong>Estimand</strong>（ICH E9(R1)）：先明確定義要估計的治療效果，包含族群、治療、變數、族群層次摘要，以及如何處理中途事件（intercurrent events，例如停藥或使用救援藥物）。</li></ul>
<p>不劣性試驗中，不遵從治療會使兩組看起來相似，ITT 可能偏向得出不劣性，因此傳統上會同時要求 ITT 與 PP 結論一致。</p>
<h3>期中分析與 α 消耗</h3>
<p>每次偷看資料都以 0.05 判斷，型一錯誤會累積：看 2 次約 8.3%，5 次約 14.2%。群集逐次設計（group sequential design）以較嚴格的界限控制整體 $\alpha$：</p>
$$\text{Pocock: }|Z_k|\ge c_P\qquad \text{O'Brien–Fleming: }|Z_k|\ge c_{OF}\sqrt{K/k}$$
<h3>隨機分派方法</h3><p>簡單隨機、區組隨機（block，維持人數平衡）、分層隨機（stratified，平衡重要預後因子）。分層因子通常也應放入分析模型。</p>`,
  when: ['不劣性界值需在試驗前決定，並有臨床與統計依據，確保仍保留對照藥相對安慰劑的部分效果', '期中分析次數、時點與停止界限要寫入計畫書', '交叉試驗適用於穩定的慢性狀況，且有足夠洗脫期（washout）'],
  limits: ['不劣性結論依賴「對照藥在本試驗中確實有效」（assay sensitivity），資料本身無法證明', '優越性試驗不顯著，不能轉而宣稱不劣或等效', '隨機試驗的基線特徵不應以 p 值檢定；分派若正確，差異必然來自機會', '次族群分析應檢定交互作用，而不是比較各族群是否顯著', '因療效提早停止的試驗，往往高估效果'],
  example: T`<h3>新抗生素的不劣性試驗（模擬資料）</h3>
<p>每組 200 人，新藥治癒 172 人（86%），標準治療 170 人（85%），事先設定界值為 10 個百分點。</p>
<ul><li>差異為 +1.0 個百分點，95% CI 為 −6.0 至 +8.0。</li><li>下限 −6.0 高於 −10，<strong>不劣性成立</strong>；CI 包含 0，未證明優越。</li></ul>
<p>若當初把界值設為 5 個百分點，同樣的資料便無法得到不劣性結論。界值必須在看到資料之前決定。</p>
<h3>學名藥生體相等性（模擬資料）</h3><p>24 人的 2×2 交叉試驗，AUC 的 GMR 為 96%、個體內 CV 為 22%，90% CI 為 86.2% 至 106.9%，落在 80 至 125% 之內，符合標準。</p>`,
  lab: [{
    title: '以信賴區間判斷優越性與不劣性', desc: '結果為反應率，越高越好。CI 採 Newcombe 法。',
    inputs: [{ id: 't', label: '試驗組反應率', min: 0.4, max: 0.99, step: 0.01, value: 0.86, fmt: x => pct(x, 0) }, { id: 'c', label: '對照組反應率', min: 0.4, max: 0.99, step: 0.01, value: 0.85, fmt: x => pct(x, 0) }, { id: 'n', label: '每組人數', min: 20, max: 1000, step: 10, value: 200 }, { id: 'm', label: '不劣性界值 $M$', min: 0.02, max: 0.2, step: 0.01, value: 0.1, fmt: x => pct(x, 0) }],
    run(v) { const d = S.propDiff(Math.round(v.t * v.n), v.n, Math.round(v.c * v.n), v.n), [h, w] = judge(d.lo, d.hi, v.m); return { plots: [niPlot(d, v.m)], stats: [['結論', h], ['差異', pct(d.d)], ['95% CI', `${pct(d.lo)} 至 ${pct(d.hi)}`]], say: w }; }
  }, {
    title: '期中分析：偷看幾次，α 會膨脹多少？', desc: '假設各次分析間隔的資訊量相等。上圖為停止界限，下表為累積停止機率。',
    inputs: [{ id: 'k', label: '分析總次數 $K$（含最終）', min: 1, max: 6, step: 1, value: 3 }, { id: 't', type: 'select', label: '界限', value: 'obf', options: [['obf', "O'Brien–Fleming"], ['pocock', 'Pocock'], ['none', '不調整（每次都用 0.05）']] }, { id: 'd', label: '療效強度（最終 $Z$ 的期望值）', min: 0, max: 5, step: 0.1, value: 2.8 }],
    run(v) {
      const z = S.normUp(.025), b = v.t === 'none' ? Array(v.k).fill(z) : S.seqBounds(v.k, .05, v.t), a0 = S.seqCross(b), a1 = S.seqCross(b, v.d), xs = b.map((_, i) => (i + 1) / v.k), Y = Math.max(5, b[0] + .5);
      const p = Plot({ x: [0, 1.05], y: [-Y, Y], xlab: '資訊比例', ylab: 'Z 統計量', h: 310 }).line(xs.map((x, i) => [x, b[i]]), 2, '拒絕 H₀ 的界限').line(xs.map((x, i) => [x, -b[i]]), 2, null).h(z, '1.96').h(-z).dots(xs.flatMap((x, i) => [[x, b[i], `第 ${i + 1} 次：± ${f(b[i], 3)}`], [x, -b[i], `第 ${i + 1} 次：± ${f(b[i], 3)}`]]), 2, null, 5).line([[0, 0], [1, v.d]], 1, '期望的 Z 路徑', { hover: false, dash: true });
      return { plots: [p], table: { head: ['分析', '界限 $|Z|$', '名目雙尾 p', '累積型一錯誤', '累積停止機率（有效時）'], rows: b.map((c, i) => [`第 ${i + 1} 次`, f(c, 3), f(2 * S.normSf(c), 4), pct(a0[i], 2), v.d ? pct(a1[i]) : '—']) }, stats: [['整體型一錯誤', pct(a0.at(-1), 2)], ['整體檢定力', v.d ? pct(a1.at(-1)) : '不適用']], say: v.t === 'none' ? '未調整界限時，分析越多次，整體型一錯誤越高於 5%。' : v.t === 'obf' ? "O'Brien–Fleming 早期非常嚴格，最後一次接近 1.96，因此最常用。" : 'Pocock 每次界限相同，較容易提早停止，但最終分析的門檻也較嚴格。' };
    }
  }],
  calc: [{
    title: '不劣性判定（兩組反應率）', inputs: [num('a', '試驗組反應人數', 172, { min: 0, int: true }), num('n', '試驗組總人數', 200, { min: 1, int: true }), num('c', '對照組反應人數', 170, { min: 0, int: true }), num('k', '對照組總人數', 200, { min: 1, int: true }), num('m', '不劣性界值（百分點）', 10, { min: 0.1, max: 90 })],
    run(v) { const d = S.propDiff(v.a, v.n, v.c, v.k), M = v.m / 100, [h, w] = judge(d.lo, d.hi, M); return { plots: [niPlot(d, M)], stats: [['結論', h], ['反應率', `${pct(v.a / v.n)}；${pct(v.c / v.k)}`], ['差異', pct(d.d)], ['95% CI（Newcombe）', `${pct(d.lo)} 至 ${pct(d.hi)}`]], say: w }; }
  }, {
    title: '生體相等性（2×2 交叉）', desc: '由論文報告的 GMR 與個體內 CV 還原 90% CI，並進行 TOST。',
    inputs: [num('g', 'GMR（%）', 96, { min: 10, max: 1000 }), num('c', '個體內 CV（%）', 22, { min: 0.1, max: 300 }), num('n', '總人數（兩序列平衡）', 24, { min: 4, int: true })],
    run(v) { const r = S.be(v.g / 100, v.c / 100, v.n), ok = r.lo >= .8 && r.hi <= 1.25; return { plots: [forest([{ name: 'GMR', est: v.g / 100, ...r, col: ok ? 1 : 2 }], { x: [Math.min(.65, r.lo * .95), Math.max(1.55, r.hi * 1.05)], logx: true, xt: [[.5, '50%'], [.65, '65%'], [.8, '80%'], [1, '100%'], [1.25, '125%'], [1.55, '155%'], [2, '200%']].filter(t => t[0] >= Math.min(.65, r.lo * .95) && t[0] <= Math.max(1.55, r.hi * 1.05)), xlab: '試驗／對照（對數尺度）', left: 55, extra: p => { p.v(.8).v(1.25); } })], stats: [['90% CI', `${pct(r.lo, 2)} 至 ${pct(r.hi, 2)}`], ['TOST p 值', pv(r.p)], ['結論', ok ? '符合 80.00 至 125.00%' : '未符合']], say: ok ? '' : '未符合不代表兩製劑不相等；也可能是個體內變異大而人數不足。' }; }
  }],
  r: T`# 不劣性：Newcombe（Wilson）區間
x <- c(172, 170); n <- c(200, 200); M <- 0.10
w <- sapply(1:2, function(i) prop.test(x[i], n[i], correct = FALSE)$conf.int)
p <- x / n; d <- p[1] - p[2]
lower <- d - sqrt((p[1] - w[1, 1])^2 + (w[2, 2] - p[2])^2)
upper <- d + sqrt((w[2, 1] - p[1])^2 + (p[2] - w[1, 2])^2)
c(diff = d, lower = lower, upper = upper); lower > -M

# 生體相等性：由 GMR 與個體內 CV 求 90% CI
gmr <- 0.96; cv <- 0.22; N <- 24
exp(log(gmr) + c(-1, 1) * qt(0.95, N - 2) * sqrt(2 * log(1 + cv^2) / N))

# 模擬：做 5 次未調整的期中分析，型一錯誤約 14%
set.seed(1)
mean(replicate(5000, { z <- cumsum(rnorm(5)) / sqrt(1:5); any(abs(z) > 1.96) }))

# 區組隨機分派，區組大小 4
unlist(replicate(5, sample(rep(c("A", "B"), 2)), simplify = FALSE))`,
  quiz: [
    { q: '不劣性界值為 −10 個百分點，差異的 95% CI 為 −12 至 +3。結論是？', o: ['不劣性成立', '證明新藥較差', '尚無定論，無法宣稱不劣性', '等效性成立'], a: 2, why: '下限 −12 低於 −10，無法排除不可接受的劣勢；但 CI 也包含 0，不能證明較差。' },
    { q: '優越性試驗中，部分病人未依分派服藥。主要分析通常應如何處理？', o: ['依隨機分派組別納入所有人（ITT）', '只分析服藥達 80% 者', '依實際服用的藥物重新分組', '刪除未服藥者'], a: 0, why: '服藥與否可能與預後有關，排除或重新分組會破壞隨機分派帶來的可比性。較完整的作法是事先定義 estimand 與中途事件的處理策略。' },
    { q: '生體相等性試驗為何使用 90% CI，而不是 95% CI？', o: ['因為要求較寬鬆', '因為 TOST 是兩個各 $\\alpha=0.05$ 的單尾檢定，等同於 90% CI', '因為樣本數少', '因為資料取了對數'], a: 1, why: '兩個單尾檢定都必須拒絕，整體型一錯誤仍控制在 5% 以內，並不是放寬標準。' }],
  refs: ['consort', 'e9', 'piaggio', 'schuirmann', 'obf', 'jt']
});

const metaPlot = (names, y, s, m, isLog, xlab) => {
  const g = isLog ? Math.exp : a => a, rows = y.map((a, i) => ({ name: names[i], est: g(a), lo: g(a - 1.959964 * s[i]), hi: g(a + 1.959964 * s[i]), r: 3 + 9 * Math.sqrt(m.random.w[i]) })), add = (name, r, col) => ({ name, est: g(r.est), lo: g(r.lo), hi: g(r.hi), col, w: 5, r: 6 });
  rows.push(add('固定效應合併', m.fixed, 3), add('隨機效應合併', m.random, 2));
  const lo = Math.min(...rows.map(r => r.lo), isLog ? .5 : 0), hi = Math.max(...rows.map(r => r.hi), isLog ? 2 : 0), pad = (hi - lo) * .05, x = isLog ? [lo * .9, hi * 1.1] : [lo - pad, hi + pad];
  return forest(rows, { x, logx: isLog, xt: isLog ? [.05, .1, .25, .5, 1, 2, 4, 10, 20].filter(t => t >= x[0] && t <= x[1]) : undefined, ref: isLog ? 1 : 0, xlab, left: 105 });
};
const metaStats = (m, isLog) => { const g = isLog ? Math.exp : a => a, s = r => `${f(g(r.est))}（${ci(g(r.lo), g(r.hi))}）`; return [['固定效應（95% CI）', s(m.fixed)], ['隨機效應（95% CI）', s(m.random)], ['隨機效應 p 值', pv(m.random.p)], ['$Q$', `${f(m.Q)}（df ${m.df}，p ${m.pQ < .001 ? '' : '= '}${pv(m.pQ)}）`], ['$I^2$', pct(m.I2, 0)], ['$\\tau^2$', f(m.tau2, 3)]]; };
CHAPTERS.push({
  id: 'meta', group: '研究設計與判讀', title: '統合分析', en: 'Meta-analysis', tags: 'forest plot fixed effect random effects heterogeneity I2 funnel plot publication bias 森林圖 異質性 固定效應 隨機效應 發表偏差 系統性回顧 DerSimonian-Laird',
  intro: '以加權平均整合多個研究的效果，並量化研究之間的差異。',
  goals: ['讀懂森林圖', '區分固定效應與隨機效應模型的問題意識', '解讀 $Q$、$I^2$ 與 $\\tau^2$'],
  plain: T`<p>統合分析是<strong>把多個研究的結果做加權平均</strong>。越精確的研究，說話越有份量。</p>
<dl class="terms">
<dt>森林圖</dt><dd>每一列是一個研究：點是效果估計，橫線是 95% CI，最下方是合併結果。比值類指標（OR、RR、HR）的「沒有差別」線在 1。</dd>
<dt>權重</dt><dd>每個研究佔多少份量。通常人數或事件越多，橫線越短，權重越大。</dd>
<dt>固定效應</dt><dd>假設所有研究都在測同一個真正的效果，結果不同只是運氣。</dd>
<dt>隨機效應</dt><dd>承認各研究的真正效果本來就會不同，例如劑量或病人不同，合併後得到的是平均效果。</dd>
<dt>異質性 I²</dt><dd>研究之間的差異中，大約有多少比例不能只用運氣解釋。I² = 65% 表示約三分之二來自研究間真正的不同。</dd>
<dt>發表偏差</dt><dd>結果漂亮的研究比較容易被刊登，只蒐集已發表的論文，可能會高估效果。</dd>
</dl>
<p><strong>注意：</strong>把蘋果和橘子平均起來沒有意義；先確認研究夠相似，再談合併。</p>`,
  theory: T`<h3>反變異數加權</h3><p>第 $i$ 個研究的效果估計為 $y_i$（比值類指標先取自然對數）、標準誤為 $s_i$：</p>
$$\hat\theta=\frac{\sum w_iy_i}{\sum w_i}\qquad \mathrm{SE}(\hat\theta)=\frac{1}{\sqrt{\sum w_i}}$$
$$\text{固定效應: }w_i=\frac{1}{s_i^2}\qquad\text{隨機效應: }w_i^*=\frac{1}{s_i^2+\tau^2}$$
<ul><li><strong>固定（共同）效應</strong>：假設所有研究估計同一個真實效果。</li><li><strong>隨機效應</strong>：假設各研究的真實效果來自一個分布，合併值為該分布的平均。</li></ul>
<h3>異質性</h3>
$$Q=\sum w_i(y_i-\hat\theta)^2\qquad I^2=\max\!\left(0,\frac{Q-(k-1)}{Q}\right)\times100\%$$
$$\hat\tau^2_{DL}=\max\!\left(0,\frac{Q-(k-1)}{\sum w_i-\sum w_i^2/\sum w_i}\right)$$
<p>$\tau^2$ 是真實效果在研究間的變異數（絕對大小）；$I^2$ 是總變異中，來自研究間異質性而非抽樣誤差的比例（相對大小）。</p>`,
  when: ['研究的族群、介入、對照與結果足夠相似，合併才有臨床意義', '效果量與標準誤以相同尺度表達（OR、RR、HR 使用自然對數）', '各研究彼此獨立；多臂試驗的共同對照組不可重複計算'],
  limits: ['垃圾進、垃圾出：合併有偏差的研究，只會得到更精確的錯誤答案', '$I^2$ 會隨研究精確度上升，不能單獨用來選擇模型或決定能否合併', '研究少時，$\\tau^2$ 估計很不穩定，DerSimonian–Laird 的 CI 可能過窄，可考慮 REML 與 Hartung–Knapp 法', '漏斗圖不對稱不一定是發表偏差；研究少於 10 個時不建議檢定不對稱'],
  example: T`<h3>六個降血壓藥試驗的死亡率（模擬資料）</h3>
<p>六個研究的 ln(HR) 與標準誤如計算工具的預設值。</p><ul><li>固定效應：HR 0.79（95% CI 0.70 至 0.88）。</li><li>隨機效應：HR 0.75（95% CI 0.61 至 0.93）。</li><li>$Q=14.2$（df = 5，$p=0.015$），$I^2=65\%$，$\tau^2=0.042$。</li></ul>
<p>研究間差異不小，因此隨機效應的信賴區間較寬，小研究的權重也相對提高。下一步應探討異質性的來源，例如劑量、族群或偏差風險，而不是只報告合併值。</p>`,
  lab: {
    title: '異質性如何影響合併結果', desc: '模擬多個研究的 ln(OR)。圓點大小反映隨機效應權重。',
    inputs: [{ id: 'k', label: '研究數', min: 3, max: 15, step: 1, value: 7 }, { id: 'o', label: '真實平均 OR', min: 0.4, max: 1.5, step: 0.05, value: 0.75 }, { id: 't', label: '研究間標準差 $\\tau$', min: 0, max: 0.8, step: 0.05, value: 0.2 }, { id: 'n', label: '平均每研究人數', min: 50, max: 1000, step: 50, value: 300 }, { id: 'seed', type: 'button', label: '重新模擬' }],
    run(v) { const u = S.rng(v.seed * 6007), s = [], y = []; for (let i = 0; i < v.k; i++) { const n = v.n * (.4 + 1.8 * u()), se = 4 / Math.sqrt(n); s.push(se); y.push(u.norm(Math.log(v.o), Math.sqrt(se * se + v.t * v.t))); } const m = S.meta(y, s); return { plots: [metaPlot(y.map((_, i) => `研究 ${i + 1}`), y, s, m, true, 'OR（對數尺度）')], stats: metaStats(m, true), say: '把 $\\tau$ 設為 0，兩個模型通常幾乎相同；提高 $\\tau$，隨機效應的 CI 變寬、各研究權重趨於平均。標準誤以 $4/\\sqrt{n}$ 近似（事件率約 50%）。' }; }
  },
  calc: {
    title: '統合分析計算器', desc: '若輸入比值類指標，請先取自然對數。由 95% CI 還原標準誤：$\\mathrm{SE}=[\\ln(\\text{上限})-\\ln(\\text{下限})]/3.92$。',
    inputs: [{ id: 'y', type: 'area', label: '各研究效果估計', value: '-0.62, -0.10, -0.45, 0.08, -0.70, -0.25' }, { id: 's', type: 'area', label: '各研究標準誤', value: '0.18, 0.12, 0.20, 0.15, 0.28, 0.10' }, { id: 't', type: 'select', label: '效果尺度', value: 'log', options: [['log', 'ln(OR／RR／HR)'], ['id', '平均差異或風險差']] }],
    run(v) { const y = nums(v.y, '效果估計'), s = nums(v.s, '標準誤'); same(y, s); const m = S.meta(y, s), L = v.t === 'log'; return { plots: [metaPlot(y.map((_, i) => `研究 ${i + 1}`), y, s, m, L, L ? '比值（對數尺度）' : '差異')], stats: metaStats(m, L), table: { head: ['研究', '固定效應權重', '隨機效應權重'], rows: y.map((_, i) => [`研究 ${i + 1}`, pct(m.fixed.w[i]), pct(m.random.w[i])]) } }; }
  },
  r: T`yi <- c(-0.62, -0.10, -0.45, 0.08, -0.70, -0.25)   # ln(HR)
se <- c(0.18, 0.12, 0.20, 0.15, 0.28, 0.10)

# 以基本 R 計算 DerSimonian-Laird
w <- 1 / se^2; fixed <- sum(w * yi) / sum(w)
Q <- sum(w * (yi - fixed)^2); k <- length(yi)
tau2 <- max(0, (Q - (k - 1)) / (sum(w) - sum(w^2) / sum(w)))
ws <- 1 / (se^2 + tau2); random <- sum(ws * yi) / sum(ws)
exp(random + c(0, -1.96, 1.96) / sqrt(sum(ws)))    # HR 與 95% CI
c(Q = Q, I2 = max(0, (Q - (k - 1)) / Q), tau2 = tau2)

# 實務建議使用 metafor：install.packages("metafor")
if (requireNamespace("metafor")) {
  m <- metafor::rma(yi, sei = se, method = "REML", test = "knha")
  metafor::forest(m, atransf = exp)
}`,
  quiz: [
    { q: '森林圖中，某研究的信賴區間非常窄，通常代表？', o: ['研究品質最好', '估計較精確，在固定效應模型中權重較大', '效果最大', '沒有偏差'], a: 1, why: '窄的 CI 代表標準誤小、權重大，但精確不等於正確，偏差風險需另外評估。' },
    { q: '$I^2=80\\%$ 的意思是？', o: ['80% 的研究結果顯著', '約 80% 的觀察變異來自研究間異質性，而非抽樣誤差', '合併效果有 80% 機率為真', '必須排除 80% 的研究'], a: 1, why: '$I^2$ 是比例而非絕對大小。大型研究的抽樣誤差很小，即使臨床上差異輕微，$I^2$ 也可能很高，應搭配 $\\tau^2$ 判斷。' },
    { q: '以 OR 進行統合分析時，為何先取自然對數？', o: ['讓數值變小', '讓抽樣分布較接近常態，並使 OR 2 與 0.5 對稱', '避免出現負值', '軟體規定'], a: 1, why: '在對數尺度上，$\\ln2$ 與 $\\ln0.5$ 絕對值相同、方向相反，抽樣分布也較對稱，合併後再取指數還原。' }],
  refs: ['cochrane', 'dl']
});

/* 方法選擇表：[首選, 替代或補充, R 函式, 章節 id] */
const PICK = {
  norm: { one: ['單一樣本 t 檢定', 'Wilcoxon signed-rank', 't.test(x, mu = )', 't-test'], two: ['Welch t 檢定', 'Mann–Whitney U', 't.test(y ~ g)', 't-test'], pair: ['配對 t 檢定', 'Wilcoxon signed-rank', 't.test(x, y, paired = TRUE)', 't-test'], many: ['單因子 ANOVA 與 Tukey HSD', '變異數不等：Welch ANOVA 與 Games–Howell', 'aov(); TukeyHSD()', 'anova'], rep: ['線性混合效應模型', '重複測量 ANOVA', 'lme4::lmer(y ~ time + (1 | id))', 'anova'], cor: ['Pearson 相關；簡單線性迴歸', 'Spearman 相關', 'cor.test(); lm()', 'correlation'], adj: ['複線性迴歸／ANCOVA', '穩健迴歸', 'lm(y ~ g + x1 + x2)', 'linear'] },
  skew: { one: ['Wilcoxon signed-rank', '符號檢定；取對數後 t 檢定', 'wilcox.test(x, mu = )', 'nonparametric'], two: ['Mann–Whitney U', '取對數後 Welch t 檢定；比較平均值可用 bootstrap', 'wilcox.test(y ~ g)', 'nonparametric'], pair: ['Wilcoxon signed-rank', '符號檢定', 'wilcox.test(x, y, paired = TRUE)', 'nonparametric'], many: ['Kruskal–Wallis 與 Dunn 檢定', '取對數後 ANOVA', 'kruskal.test(); rstatix::dunn_test()', 'nonparametric'], rep: ['Friedman 檢定', '轉換後混合模型；次序資料用累積連結混合模型', 'friedman.test()', 'nonparametric'], cor: ['Spearman 相關', "Kendall's tau", 'cor.test(method = "spearman")', 'correlation'], adj: ['轉換後線性迴歸，或次序羅吉斯迴歸', 'Gamma 廣義線性模型', 'lm(log(y) ~ ...); MASS::polr()', 'linear'] },
  bin: { one: ['二項精確檢定與 Wilson 區間', '單一比例 z 檢定', 'binom.test(); prop.test()', 'ci'], two: ['卡方檢定，並報告 RR、OR 與風險差', '期望次數小：Fisher 精確檢定', 'chisq.test(); fisher.test()', 'categorical'], pair: ['McNemar 檢定', '精確 McNemar；條件式羅吉斯迴歸', 'mcnemar.test()', 'categorical'], many: ['卡方檢定（r × c）', '有序分組：Cochran–Armitage 趨勢檢定', 'chisq.test(); prop.trend.test()', 'categorical'], rep: ['GEE 或混合效應羅吉斯迴歸', "Cochran's Q 檢定", 'lme4::glmer(family = binomial)', 'logistic'], cor: ['羅吉斯迴歸', '診斷能力：ROC 曲線與 AUC', 'glm(family = binomial)', 'logistic'], adj: ['多變數羅吉斯迴歸', '直接估計 RR：修正 Poisson 迴歸', 'glm(family = binomial)', 'logistic'] },
  surv: { one: ['Kaplan–Meier 估計與特定時點存活率', '單一樣本 log-rank', 'survfit(Surv(t, e) ~ 1)', 'survival'], two: ['Kaplan–Meier 與 log-rank 檢定', '曲線交叉：RMST 差異', 'survfit(); survdiff()', 'survival'], pair: ['分層 log-rank 或分層 Cox', 'Frailty 模型', 'coxph(... + strata(pair))', 'survival'], many: ['Log-rank 檢定並校正兩兩比較', '有序分組：趨勢檢定', 'survdiff()', 'survival'], rep: ['復發事件模型（Andersen–Gill、frailty）', '只分析首次事件', 'coxph(... + cluster(id))', 'survival'], cor: ['Cox 比例風險模型', '以 spline 處理非線性', 'coxph(Surv(t, e) ~ x)', 'survival'], adj: ['多變數 Cox 模型', '競爭風險：Fine–Gray 模型', 'coxph(Surv(t, e) ~ g + x1)', 'survival'] },
  count: { one: ['Poisson 精確檢定', '—', 'poisson.test(x, T)', 'distributions'], two: ['Poisson 迴歸（以追蹤時間為 offset）', '過度離散：負二項迴歸', 'glm(family = poisson, offset = log(t))', 'distributions'], pair: ['混合效應 Poisson 模型', '條件式 Poisson', 'lme4::glmer(family = poisson)', 'distributions'], many: ['Poisson 或負二項迴歸', '—', 'glm(); MASS::glm.nb()', 'distributions'], rep: ['混合效應 Poisson／負二項模型', 'GEE', 'lme4::glmer(); lme4::glmer.nb()', 'distributions'], cor: ['Poisson 或負二項迴歸', '零膨脹模型', 'glm(); MASS::glm.nb()', 'distributions'], adj: ['多變數 Poisson 或負二項迴歸', '零膨脹模型', 'glm(); MASS::glm.nb()', 'distributions'] }
};
const NOTE = { norm: '檢查殘差或差值的 Q–Q 圖。樣本數夠大時，對平均值的推論相當穩健。', skew: '先確認研究問題要比較的是平均值還是整體分布；成本與總量問題仍應比較平均值。', bin: '除了 p 值，務必報告絕對風險差與信賴區間。', surv: '定義起始時間、事件與設限原因，並檢查比例風險假設。', count: '檢查變異數是否遠大於平均數（overdispersion）。' };
CHAPTERS.push({
  id: 'choose', group: '研究設計與判讀', title: '統計方法選擇與結果判讀', en: 'Choosing a method and interpreting results', tags: 'flowchart decision tree 選擇檢定 用什麼檢定 決策 判讀 臨床意義 MCID 報告 SAP 統計分析計畫 critical appraisal',
  intro: '從研究問題出發選擇方法，再以效果量、信賴區間與臨床意義解讀結果。',
  goals: ['依結果變數、設計與分布選擇分析方法', '以信賴區間與 MCID 判讀結果', '辨認論文中常見的統計問題'],
  plain: T`<p>選統計方法不必背一大張表，先看<strong>結果長什麼樣子</strong>，再看<strong>怎麼比較</strong>。</p>
<dl class="terms">
<dt>結果是數值</dt><dd>例如血壓。兩組用 t 檢定，三組以上用 ANOVA；資料很偏斜且人數少時，考慮無母數方法。</dd>
<dt>結果是有或沒有</dt><dd>例如是否感染。比較比例用卡方或 Fisher 檢定，效果用 RR、OR 或風險差表示；要調整其他因素時用羅吉斯迴歸。</dd>
<dt>結果是多久才發生</dt><dd>例如復發時間。畫 Kaplan–Meier 曲線，用 log-rank 檢定看有沒有差，用 Cox 模型的 HR 看差多少。</dd>
<dt>同一個人量兩次</dt><dd>要用配對的方法，因為前後兩個數值並不獨立。</dd>
<dt>最小臨床重要差異 MCID</dt><dd>病人能感受到，或足以改變治療決定的最小差距。</dd>
</dl>
<p><strong>讀論文時問三句話：</strong>差多少？這個數字有多確定？對病人重要嗎？p 值只能幫忙回答其中一小部分。</p>`,
  theory: T`<h3>選方法前先回答五個問題</h3>
<ol><li><strong>研究問題</strong>是什麼：比較、關聯、預測，還是描述？</li><li><strong>結果變數</strong>是哪一型：連續、次序、二元、計數，還是事件時間？</li><li><strong>有幾組</strong>？觀察值獨立、配對，還是重複測量？</li><li><strong>分布與假設</strong>是否合理？</li><li>是否需要<strong>調整</strong>其他變數？</li></ol>
<h3>判讀的順序</h3>
<ol><li>研究設計與偏差：再漂亮的 p 值也救不了有偏差的設計。</li><li>效果量：差多少？單位是什麼？</li><li>精確度：信賴區間多寬？</li><li>臨床意義：與最小臨床重要差異（MCID）相比如何？</li><li>最後才是 p 值，並考慮做了幾次檢定。</li></ol>
<h3>以 CI 與 MCID 判讀</h3>
<div class="tbl"><table><thead><tr><th>95% CI 的位置</th><th>解讀</th></tr></thead><tbody>
<tr><td>完全超過 MCID</td><td>統計顯著，且臨床上重要</td></tr><tr><td>排除 0，但跨越 MCID</td><td>有效果，大小是否重要尚不確定</td></tr>
<tr><td>排除 0，但完全小於 MCID</td><td>統計顯著，臨床上不重要</td></tr><tr><td>包含 0，且跨越 MCID</td><td>尚無定論，可能是樣本數不足</td></tr>
<tr><td>包含 0，且在 ±MCID 之內</td><td>可排除重要差異</td></tr></tbody></table></div>`,
  when: ['分析方法應在統計分析計畫（SAP）中事先決定', '主要終點只有一個，或已規劃多重性控制', '方法必須反映設計：配對、群集與分層都要進入分析'],
  limits: ['選擇工具只能提供起點，無法取代對研究設計的理解', '先看資料再挑方法，會使 p 值失去原本的意義', '「邊緣顯著」、「有顯著趨勢」常是對不顯著結果的美化', '甲組前後顯著、乙組前後不顯著，不代表兩組不同；必須直接比較兩組的變化'],
  example: T`<h3>一段摘要的批判性閱讀（假設情境）</h3>
<div class="note">「120 位病人隨機分派至新藥或安慰劑。新藥組疼痛分數顯著下降（<em>p</em> = 0.01），安慰劑組未顯著下降（<em>p</em> = 0.09），因此新藥優於安慰劑。」</div>
<ul><li><strong>錯誤的比較：</strong>兩組各自做前後檢定，沒有直接比較組間差異。兩個 p 值分別為 0.01 與 0.09，組間差異很可能並不顯著。</li><li><strong>缺少效果量與信賴區間：</strong>不知道下降多少，也無從與 MCID 比較。</li><li><strong>建議作法：</strong>以 ANCOVA 比較兩組治療後分數，並調整基線值，報告調整後平均差異與 95% CI。</li></ul>`,
  lab: {
    title: '統計方法選擇助手', desc: '依照你的研究回答兩個問題，立即得到建議方法。',
    inputs: [{ id: 'o', type: 'select', label: '結果變數的類型', value: 'norm', options: [['norm', '連續，近似常態或樣本數大'], ['skew', '連續但明顯偏態，或次序變數'], ['bin', '二元（有／無）'], ['surv', '事件發生時間'], ['count', '事件次數或發生率']] }, { id: 'd', type: 'select', label: '研究設計或問題', value: 'two', options: [['one', '一組，與已知數值比較或描述'], ['two', '兩組獨立'], ['pair', '兩次測量，配對'], ['many', '三組以上獨立'], ['rep', '同一人三次以上重複測量'], ['cor', '與一個連續變數的關聯'], ['adj', '需調整多個變數']] }],
    run(v) { const [a, b, r, id] = PICK[v.o][v.d], c = CHAPTERS.find(x => x.id === id); return { stats: [['建議方法', a], ['替代或補充', b], ['R 函式', r]], say: `${NOTE[v.o]} 相關章節：<a href="#/${id}">${c.title}</a>。` }; }
  },
  calc: {
    title: '信賴區間判讀工具', desc: '輸入差異的估計結果與 MCID，正值代表對試驗組有利。',
    inputs: [num('e', '差異估計值', 5.4), num('l', '95% CI 下限', 2.7), num('h', '95% CI 上限', 8.1), num('m', 'MCID（正值）', 5, { min: 0.000001 })],
    run(v) {
      if (!(v.l <= v.e && v.e <= v.h)) throw new Error('估計值必須介於信賴區間的下限與上限之間');
      const [t, s] = v.l >= v.m ? ['顯著且臨床上重要', '整個區間都達到或超過 MCID，證據支持具臨床意義的效益。'] : v.l > 0 ? v.h < v.m ? ['顯著但臨床上不重要', '效果存在，但整個區間都小於 MCID。'] : ['有效果，重要性未定', '資料排除「無效果」，但同時與低於及高於 MCID 的效果相容。'] : v.h < 0 ? v.h <= -v.m ? ['顯著有害', '整個區間都顯示對試驗組不利，且幅度達到 MCID。'] : ['顯著不利', '結果對試驗組不利；是否達到臨床重要的程度，需看區間與 −MCID 的關係。'] : v.l > -v.m && v.h < v.m ? ['可排除重要差異', '區間包含 0，且完全落在 ±MCID 之內。'] : ['尚無定論', '區間同時包含「無效果」與「可能重要的效果」，不應寫成「沒有差異」。'];
      const L = Math.max(Math.abs(v.l), Math.abs(v.h), v.m) * 1.25; return { plots: [forest([{ name: '差異', est: v.e, lo: v.l, hi: v.h }], { x: [-L, L], left: 55, xlab: '差異（正值對試驗組有利）', extra: p => { p.v(-v.m, '−MCID').v(0).v(v.m, 'MCID'); } })], stats: [['判讀', t]], say: s };
    }
  },
  r: T`# 判讀前後變化：直接比較兩組，並調整基線（ANCOVA）
set.seed(10)
n <- 60
dat <- data.frame(group = factor(rep(c("placebo", "drug"), each = n),
                                 levels = c("placebo", "drug")),
                  base = rnorm(2 * n, 60, 12))
dat$post <- 15 + 0.6 * dat$base - 6 * (dat$group == "drug") + rnorm(2 * n, 0, 10)

fit <- lm(post ~ group + base, data = dat)
summary(fit)$coefficients["groupdrug", ]
confint(fit)["groupdrug", ]       # 與 MCID 比較的是這個區間`,
  quiz: [
    { q: '比較三家醫院（獨立病人）的術後感染率，並調整年齡與 ASA 分級，應使用？', o: ['單因子 ANOVA', '卡方檢定', '多變數羅吉斯迴歸', 'Kaplan–Meier'], a: 2, why: '結果為二元變數，且需調整多個變數。卡方檢定只能做未調整的比較。' },
    { q: 'MCID 為 10 分，試驗結果差異 3 分（95% CI 1 至 5，$p=0.004$）。最佳結論是？', o: ['新藥有重要的臨床效益', '效果在統計上顯著，但小於臨床重要差異', '新藥無效', '樣本數不足'], a: 1, why: '整個信賴區間都低於 MCID，可以相當有把握地說效果太小；$p$ 值小並不改變這一點。' },
    { q: '男性次族群 $p=0.03$、女性次族群 $p=0.20$，作者主張「新藥只對男性有效」。應先檢查什麼？', o: ['治療與性別的交互作用檢定', '男性的檢定力', '女性是否應排除', '是否使用雙尾檢定'], a: 0, why: '一個顯著、一個不顯著，不等於兩者效果不同。需檢定交互作用，並考慮次族群是否事先規劃，以及檢定次數。' }],
  refs: ['greenland', 'glantz', 'asa', 'consort']
});
})();
