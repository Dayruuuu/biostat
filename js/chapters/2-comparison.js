/* 第二篇：組間比較 */
(() => {
const { f, pv, pct, ci, nums, groups, same, Plot, curve, hist, forest } = UI, S = Stats, T = String.raw;

const tCalc = (title, kind, a, b) => ({
    title, desc: '貼上原始資料。配對檢定的兩欄須依相同順序排列；單一樣本只使用第一欄。',
    inputs: [{ id: 'k', type: 'select', label: '檢定類型', value: kind, options: [['welch', '獨立樣本（Welch）'], ['student', '獨立樣本（Student，等變異）'], ['paired', '配對'], ['one', '單一樣本']] }, { id: 'mu', type: 'number', label: '單一樣本的比較值 $\\mu_0$', value: 0 }, { id: 'x', type: 'area', label: '第 1 組（或治療前）', value: a }, { id: 'y', type: 'area', label: '第 2 組（或治療後）', value: b }],
    run(v) {
      const x = nums(v.x, '第 1 組'), y = v.k === 'one' ? [] : nums(v.y, '第 2 組'); let r;
      if (v.k === 'paired') { same(x, y); r = S.tOne(S.summ(x.map((a, i) => a - y[i]))); } else if (v.k === 'one') r = S.tOne(S.summ(x), v.mu); else r = S.tTwo(S.summ(x), S.summ(y), .95, v.k === 'student');
      const s = a => `${f(S.mean(a))} ± ${f(S.sd(a))}（n = ${a.length}）`;
      return { stats: [['第 1 組平均 ± SD', s(x)], ...(y.length ? [['第 2 組平均 ± SD', s(y)]] : []), ['平均差異', f(r.est)], ['95% CI', ci(r.lo, r.hi)], ['$t$', f(r.t, 3)], ['df', f(r.df, 2)], ['雙尾 p 值', pv(r.p)], [v.k === 'paired' ? '效果量 $d_z$' : "Cohen's $d$", f(r.d)]], say: v.k === 'paired' ? '$d_z$ 以差值的 SD 標準化，不可與獨立樣本的 $d$ 直接比較。' : '' };
    }
  });
CHAPTERS.push({
  id: 't-test', group: '組間比較', title: 't 檢定', en: 't tests', tags: 'Student Welch paired independent one-sample 配對 獨立樣本 單一樣本 平均值比較 Cohen d',
  intro: '比較一組或兩組連續變數平均值，最常用的有母數（parametric）方法。',
  goals: ['分辨單一樣本、獨立樣本與配對 $t$ 檢定', '說明為何預設使用 Welch 檢定', '同時報告平均差異、信賴區間與效果量'],
  plain: T`<p>t 檢定回答的問題是：<strong>兩組平均值的差距，是真的有差，還是剛好抽到這些人？</strong></p>
<dl class="terms">
<dt>t 值</dt><dd>訊號除以雜訊，也就是「平均差異」是「標準誤」的幾倍。離 0 越遠，越難用運氣解釋。</dd>
<dt>獨立樣本</dt><dd>兩組是不同的人，例如新藥組與安慰劑組。</dd>
<dt>配對樣本</dt><dd>同一個人量兩次，例如治療前後。每個人跟自己比，可以排除「每個人本來就不同」的干擾。</dd>
<dt>Welch t 檢定</dt><dd>不要求兩組分散程度相同的版本，一般直接用它就好。</dd>
<dt>效果量 Cohen's d</dt><dd>差距等於幾個標準差。d = 0.5 表示兩組平均相差半個標準差。</dd>
</dl>
<p><strong>差距容易被看見的三個條件：</strong>兩組差得多、每組內部差異小、收的人多。</p>`,
  theory: T`<h3>單一樣本與配對 t 檢定</h3>
<p>配對設計先算出每人的差值 $d_i$，再對差值做單一樣本檢定，藉此消除個體間差異：</p>
$$t=\frac{\bar{d}-0}{s_d/\sqrt{n}}\qquad \mathrm{df}=n-1$$
<h3>獨立樣本：Welch t 檢定</h3>
$$t=\frac{\bar{x}_1-\bar{x}_2}{\sqrt{\dfrac{s_1^2}{n_1}+\dfrac{s_2^2}{n_2}}}\qquad \mathrm{df}=\frac{\left(\dfrac{s_1^2}{n_1}+\dfrac{s_2^2}{n_2}\right)^2}{\dfrac{(s_1^2/n_1)^2}{n_1-1}+\dfrac{(s_2^2/n_2)^2}{n_2-1}}$$
<h3>獨立樣本：Student t 檢定（假設變異數相等）</h3>
$$t=\frac{\bar{x}_1-\bar{x}_2}{s_p\sqrt{\dfrac1{n_1}+\dfrac1{n_2}}}\qquad s_p=\sqrt{\frac{(n_1-1)s_1^2+(n_2-1)s_2^2}{n_1+n_2-2}}$$
<p>Welch 檢定不需要變異數相等，變異數真的相等時檢定力也只略降，因此適合作為預設（R 的 <code>t.test</code> 即如此）。不建議先做變異數檢定再決定用哪一種。</p>
<h3>效果量 Cohen's d</h3>
$$d=\frac{\bar{x}_1-\bar{x}_2}{s_p}$$
<p>慣例以 0.2、0.5、0.8 代表小、中、大，但臨床上仍應優先以原始單位和最小臨床重要差異（MCID）判斷。</p>`,
  when: ['結果為連續變數', '組內觀察值獨立；配對資料則是各對之間獨立', '各組（或差值）近似常態，或樣本數夠大', 'Student 版本另需兩組變異數相等'],
  limits: ['把配對資料當成獨立樣本分析，通常會損失檢定力', '小樣本加上嚴重偏態或離群值時，結果不可靠', '三組以上不要重複做多次 $t$ 檢定，應使用 ANOVA 與多重比較', '小樣本的常態性檢定幾乎沒有檢定力，宜以 Q–Q 圖與領域知識判斷'],
  example: T`<h3>獨立樣本：降壓效果（模擬資料）</h3>
<p>新藥組 10 人的收縮壓平均下降 13.5 mmHg（SD 3.0），對照組 10 人下降 8.1 mmHg（SD 2.6）。Welch 檢定得 $t=4.28$、df = 17.6、$p<0.001$，平均差異 5.4 mmHg（95% CI 2.7 至 8.1）。</p>
<p><strong>結果寫法：</strong>「新藥組收縮壓較對照組多下降 5.4 mmHg（95% CI 2.7–8.1；Welch <em>t</em> 檢定，<em>p</em> &lt; 0.001）。」</p>
<h3>配對的威力</h3><p>8 位病人治療前後的收縮壓（見計算工具的第二個範例）：配對檢定 $p<0.001$；若誤當成獨立樣本，$p=0.012$。把檢定類型改為獨立樣本即可親自比較。差異相同，但未消除個體間變異，證據強度就減弱了。</p>`,
  lab: {
    title: '平均差異、變異與樣本數', desc: '以摘要統計量直接計算 Welch 檢定。上圖為兩組的母體分布，下圖為差異的 95% CI。',
    inputs: [{ id: 'm1', label: '新藥組平均值', min: 0, max: 30, step: 0.5, value: 13.5 }, { id: 'm2', label: '對照組平均值', min: 0, max: 30, step: 0.5, value: 10 }, { id: 's1', label: '新藥組 SD', min: 1, max: 12, step: 0.5, value: 6 }, { id: 's2', label: '對照組 SD', min: 1, max: 12, step: 0.5, value: 6 }, { id: 'n1', label: '新藥組人數', min: 3, max: 200, step: 1, value: 20 }, { id: 'n2', label: '對照組人數', min: 3, max: 200, step: 1, value: 20 }, { id: 'a', label: '顯著水準 $\\alpha$', min: 0.01, max: 0.2, step: 0.01, value: 0.05 }],
    run(v) {
      const r = S.tTwo({ n: v.n1, m: v.m1, s: v.s1 }, { n: v.n2, m: v.m2, s: v.s2 }, 1 - v.a), top = S.normPdf(0, 0, Math.min(v.s1, v.s2)) * 1.12, L = Math.max(12, Math.ceil(Math.max(Math.abs(r.lo), Math.abs(r.hi))));
      return { plots: [Plot({ x: [-15, 45], y: [0, top], title: '個體數值的分布', xlab: '收縮壓下降（mmHg）', ylab: '機率密度', h: 240 }).area(curve(x => S.normPdf(x, v.m1, v.s1), -15, 45), 1, null, .12).area(curve(x => S.normPdf(x, v.m2, v.s2), -15, 45), 2, null, .12).line(curve(x => S.normPdf(x, v.m1, v.s1), -15, 45), 1, '新藥組').line(curve(x => S.normPdf(x, v.m2, v.s2), -15, 45), 2, '對照組'), forest([{ name: '差異', ...r }], { x: [-L, L], ref: 0, xlab: `平均差異（mmHg）與 ${f(100 * (1 - v.a), 0)}% CI`, left: 60 })],
        stats: [['平均差異', f(r.est)], [`${f(100 * (1 - v.a), 0)}% CI`, ci(r.lo, r.hi)], ['$t$', f(r.t)], ['df', f(r.df, 1)], ['p 值', pv(r.p)], ["Cohen's $d$", f(r.d)]], say: r.p < v.a ? `p 值小於 ${v.a}，信賴區間不包含 0。接著要問：差異 ${f(Math.abs(r.est), 1)} mmHg 在臨床上重要嗎？` : `p 值未小於 ${v.a}，信賴區間包含 0。注意區間有多寬：是「確實沒差」，還是「資料不足」？` };
    }
  },
  calc: [tCalc('t 檢定計算器', 'welch', '12, 15, 9, 18, 14, 11, 16, 13, 10, 17', '8, 6, 11, 9, 5, 10, 7, 12, 4, 9'), tCalc('配對範例：同一批病人治療前後', 'paired', '152, 148, 160, 155, 149, 163, 158, 151', '145, 143, 150, 151, 146, 152, 149, 147')],
  r: T`new  <- c(12, 15, 9, 18, 14, 11, 16, 13, 10, 17)
ctrl <- c(8, 6, 11, 9, 5, 10, 7, 12, 4, 9)

t.test(new, ctrl)                    # Welch（預設）
t.test(new, ctrl, var.equal = TRUE)  # Student

before <- c(152, 148, 160, 155, 149, 163, 158, 151)
after  <- c(145, 143, 150, 151, 146, 152, 149, 147)
t.test(before, after, paired = TRUE) # 配對

qqnorm(before - after); qqline(before - after)  # 檢查差值是否近似常態

# Cohen's d
sp <- sqrt(((length(new) - 1) * var(new) + (length(ctrl) - 1) * var(ctrl)) /
           (length(new) + length(ctrl) - 2))
(mean(new) - mean(ctrl)) / sp`,
  quiz: [
    { q: '同一批 12 位受試者先後服用兩種劑型並測量 $C_{max}$，最合適的檢定是？', o: ['獨立樣本 $t$ 檢定', '配對 $t$ 檢定（通常先取對數）', '單因子 ANOVA', '卡方檢定'], a: 1, why: '每人都有兩個測量值，屬配對資料。$C_{max}$ 常近似對數常態，因此通常先取對數。正式的生體相等性試驗還需在模型中納入期別與順序效應。' },
    { q: '兩組人數與 SD 差距都很大時，應選哪一種檢定？', o: ['Student $t$ 檢定', 'Welch $t$ 檢定', '配對 $t$ 檢定', '先刪除資料使兩組人數相同'], a: 1, why: '人數不等且變異數不等時，Student $t$ 檢定的型一錯誤可能明顯偏離 $\\alpha$；Welch 檢定不需等變異假設。' },
    { q: '配對 $t$ 檢定的常態假設是針對什麼？', o: ['治療前數值', '治療後數值', '每一對的差值', '全部數值合併'], a: 2, why: '配對檢定實際上是對差值做單一樣本 $t$ 檢定，因此只需檢查差值的分布。' }],
  refs: ['welch', 'altman', 'rosner', 'cohen']
});

const skewed = (u, k) => { const z = u.norm(); return k ? Math.exp(k * z) : 3 + z; };
CHAPTERS.push({
  id: 'nonparametric', group: '組間比較', title: '無母數檢定', en: 'Nonparametric tests', tags: 'Mann-Whitney U Wilcoxon rank-sum signed-rank Kruskal-Wallis Friedman Dunn 等級 排序 中位數 nonparametric parametric 有母數',
  intro: '以排序取代原始數值，降低對分布形狀與離群值的敏感度。',
  goals: ['為每一種有母數檢定找到對應的無母數方法', '正確說明 Mann–Whitney 檢定在比較什麼', '了解無母數方法並非沒有假設'],
  plain: T`<p>無母數檢定的想法像<strong>賽跑只看名次、不看秒數</strong>。最後一名慢 1 秒或慢 1 小時，名次都一樣，所以極端值的影響不會太大。</p>
<dl class="terms">
<dt>等級 rank</dt><dd>把所有數值排隊後的名次。</dd>
<dt>Mann–Whitney U</dt><dd>比較兩組<strong>不同的人</strong>。把兩組混在一起排名，看其中一組是不是常常排在前面。</dd>
<dt>Wilcoxon signed-rank</dt><dd>比較<strong>同一批人</strong>的前後變化，看上升與下降哪一邊比較強。</dd>
<dt>Kruskal–Wallis</dt><dd>三組以上的版本。顯著只代表「不是每組都一樣」，還要再做兩兩比較。</dd>
<dt>P(X &gt; Y)</dt><dd>從兩組各隨機抽一人，第一組數值較大的機率。50% 代表不分高下。</dd>
</dl>
<p><strong>何時考慮：</strong>人數少又明顯偏斜、有合理但極端的數值，或結果本來就是分級（例如疼痛程度）。</p>`,
  theory: T`<h3>有母數與無母數的對應</h3>
<div class="tbl"><table><thead><tr><th>設計</th><th>有母數</th><th>無母數</th></tr></thead><tbody>
<tr><td>兩獨立組</td><td>Welch <em>t</em> 檢定</td><td>Mann–Whitney U（Wilcoxon rank-sum）</td></tr>
<tr><td>配對</td><td>配對 <em>t</em> 檢定</td><td>Wilcoxon signed-rank</td></tr>
<tr><td>三組以上獨立</td><td>單因子 ANOVA</td><td>Kruskal–Wallis</td></tr>
<tr><td>重複測量</td><td>重複測量 ANOVA、混合模型</td><td>Friedman</td></tr>
<tr><td>兩變數相關</td><td>Pearson $r$</td><td>Spearman $\rho$</td></tr></tbody></table></div>
<h3>Mann–Whitney U</h3>
<p>兩組合併排序，$R_1$ 為第一組的等級和：</p>
$$U_1=R_1-\frac{n_1(n_1+1)}{2}\qquad \hat{P}(X>Y)+\tfrac12\hat{P}(X=Y)=\frac{U_1}{n_1n_2}$$
<p>$U_1/(n_1n_2)$ 有直觀意義：隨機各抽一人，第一組數值較高的機率（同分算一半）。0.5 代表沒有差別。</p>
<h3>Wilcoxon signed-rank</h3>
<p>將差值依絕對值排序，$V$ 為正差值的等級和。虛無假設為差值分布以 0 為中心對稱。</p>
<h3>Kruskal–Wallis</h3>
$$H=\frac{12}{N(N+1)}\sum_{j=1}^{k}\frac{R_j^2}{n_j}-3(N+1)\;\sim\;\chi^2_{k-1}\quad\text{（近似，有同分時需校正）}$$
<p>整體檢定顯著後，可用 Dunn 檢定搭配 Holm 校正做兩兩比較。</p>`,
  when: ['次序變數，例如疼痛分級', '小樣本且分布明顯偏態，或有無法排除的離群值', '觀察值獨立；signed-rank 另需差值分布大致對稱'],
  limits: ['Mann–Whitney 一般比較的是整體分布，<strong>只有</strong>在兩組分布形狀與變異相同時，才能解讀為中位數差異', '兩組變異不同時，型一錯誤可能偏離 $\\alpha$', '資料真的是常態時，檢定力略低於 $t$ 檢定（大樣本相對效率約 0.955）', '只給 p 值不夠，應附上 Hodges–Lehmann 位移估計或 $P(X>Y)$'],
  example: T`<h3>CRP 恢復正常所需天數（模擬資料）</h3>
<p>甲藥 8 人：3, 5, 4, 8, 6, 12, 4, 30；乙藥 8 人：9, 14, 7, 22, 11, 18, 45, 13。兩組都有長尾，中位數分別為 5.5 與 13.5 天。</p>
<ul><li>Mann–Whitney：$U=11$，$p=0.031$。隨機各抽一人，甲藥恢復較慢的機率約 17%。</li><li>Welch $t$ 檢定：$p=0.14$，因 30 與 45 兩個極端值使 SD 大增。</li></ul>
<p>兩種檢定回答的問題不同（平均值與整體排序），因此應在分析計畫中<strong>事先決定</strong>，而不是兩者都做再挑選顯著的結果。</p>`,
  lab: {
    title: 't 檢定與 Mann–Whitney 的檢定力比較', desc: '從相同形狀的母體抽樣，B 組整體平移。檢定力由 400 次模擬估計；移動量設為 0 時即為型一錯誤。',
    inputs: [{ id: 'n', label: '每組樣本數', min: 5, max: 60, step: 1, value: 20 }, { id: 'k', label: '偏態程度（0 為常態）', min: 0, max: 1.5, step: 0.1, value: 1 }, { id: 'd', label: 'B 組移動量', min: 0, max: 2, step: 0.1, value: 0.8 }, { id: 'o', label: 'A 組離群值（0 為無）', min: 0, max: 20, step: 1, value: 0 }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const u = S.rng(v.seed * 6151), one = () => { const a = [...Array(v.n)].map(() => skewed(u, v.k)), b = [...Array(v.n)].map(() => skewed(u, v.k) + v.d); if (v.o) a[0] = v.o; return [a, b]; };
      const [a, b] = one(), t = S.tTwo(S.summ(a), S.summ(b)), m = S.mannWhitney(a, b); let pt = 0, pm = 0;
      for (let i = 0; i < 400; i++) { const [x, y] = one(); pt += S.tTwo(S.summ(x), S.summ(y)).p < .05; pm += S.mannWhitney(x, y).p < .05; }
      const all = [...a, ...b], hi = Math.max(...all) * 1.05, jit = i => ((i * 37) % 11 - 5) / 22;
      const p = Plot({ x: [Math.min(0, ...all) - .2, hi], y: [0, 2], yt: [[1.5, 'A 組'], [.5, 'B 組']], xlab: '測量值（粗線為中位數）', h: 210, left: 50 }).dots(a.map((x, i) => [x, 1.5 + jit(i), `A：${f(x)}`]), 1).dots(b.map((x, i) => [x, .5 + jit(i), `B：${f(x)}`]), 2).seg(S.median(a), 1.15, S.median(a), 1.85, 'ink', 3).seg(S.median(b), .15, S.median(b), .85, 'ink', 3);
      const w = v.d ? '檢定力' : '型一錯誤';
      return { plots: [p], stats: [['本次 Welch $t$ 的 p 值', pv(t.p)], ['本次 Mann–Whitney 的 p 值', pv(m.p)], [`Welch $t$ ${w}`, pct(pt / 400, 0)], [`Mann–Whitney ${w}`, pct(pm / 400, 0)]], say: '偏態越強，Mann–Whitney 的優勢越明顯；偏態設為 0 時兩者相近。模擬估計約有 ±5 個百分點的誤差。' };
    }
  },
  calc: [{
    title: '兩組：Mann–Whitney 與 Wilcoxon signed-rank',
    inputs: [{ id: 'k', type: 'select', label: '設計', value: 'mw', options: [['mw', '獨立（Mann–Whitney U）'], ['sr', '配對（signed-rank）']] }, { id: 'x', type: 'area', label: '第 1 組', value: '3, 5, 4, 8, 6, 12, 4, 30' }, { id: 'y', type: 'area', label: '第 2 組', value: '9, 14, 7, 22, 11, 18, 45, 13' }],
    run(v) {
      const x = nums(v.x, '第 1 組'), y = nums(v.y, '第 2 組'), how = r => r.exact ? '精確分布' : '常態近似（含同分與連續性校正）';
      if (v.k === 'mw') { const r = S.mannWhitney(x, y); return { stats: [['中位數', `${f(S.median(x))}；${f(S.median(y))}`], ['$U_1$', f(r.U, 1)], ['p 值', pv(r.p)], ['$P(X>Y)+\\frac12P(X=Y)$', f(r.prob, 3)], ['Hodges–Lehmann 差異', f(r.hl)], ['計算方式', how(r)]] }; }
      same(x, y); const d = x.map((a, i) => a - y[i]), r = S.signedRank(d); return { stats: [['差值中位數', f(S.median(d))], ['$V$', f(r.V, 1)], ['非零差值對數', r.n], ['p 值', pv(r.p)], ['計算方式', how(r)]] };
    }
  }, {
    title: '三組以上：Kruskal–Wallis 與 Dunn 檢定', desc: '每組一行，可寫成「組名: 數值」。',
    inputs: [{ id: 'g', type: 'area', rows: 4, label: '資料', value: '安慰劑: 0.2, 0.4, 0.1, 0.5, 0.3, 0.2\n低劑量: 0.6, 0.8, 0.5, 0.9, 0.7, 0.4\n高劑量: 1.1, 0.9, 1.3, 1.0, 0.8, 1.2' }],
    run(v) { const g = groups(v.g), r = S.kruskal(g.map(a => a.x)); return { stats: [['$H$', f(r.H, 3)], ['df', r.df], ['p 值', pv(r.p)]], table: { head: ['Dunn 比較', '$z$', '未校正 p', 'Holm 校正 p'], rows: r.dunn.map(d => [`${g[d.j].name} − ${g[d.i].name}`, f(d.z), pv(d.raw), pv(d.holm)]) } }; }
  }],
  r: T`a <- c(3, 5, 4, 8, 6, 12, 4, 30)
b <- c(9, 14, 7, 22, 11, 18, 45, 13)

# 有同分時 R 改用常態近似，會出現警告訊息
wilcox.test(a, b, conf.int = TRUE)      # Mann-Whitney 與 Hodges-Lehmann 估計

before <- c(6, 7, 5, 8, 9, 4); after <- c(4, 6, 2, 3, 5, 2)
wilcox.test(before, after, paired = TRUE)  # signed-rank

dat <- data.frame(
  y = c(0.2,0.4,0.1,0.5,0.3,0.2, 0.6,0.8,0.5,0.9,0.7,0.4, 1.1,0.9,1.3,1.0,0.8,1.2),
  g = factor(rep(c("placebo", "low", "high"), each = 6)))
kruskal.test(y ~ g, data = dat)

# Dunn 檢定需先執行 install.packages("rstatix")
if (requireNamespace("rstatix")) rstatix::dunn_test(dat, y ~ g, p.adjust.method = "holm")`,
  quiz: [
    { q: '比較兩組獨立病人的疼痛分級（無、輕、中、重），哪個方法合適？', o: ['Welch $t$ 檢定', 'Mann–Whitney U 檢定', '配對 $t$ 檢定', 'Pearson 相關'], a: 1, why: '結果是次序變數，級距不一定相等，以排序為基礎的方法較適合。也可考慮 ordinal logistic regression。' },
    { q: 'Mann–Whitney 檢定何時可以解讀為「中位數差異」？', o: ['任何時候', '樣本數大於 30 時', '兩組分布形狀與變異相同、只有位置不同時', '資料為常態時才可以'], a: 2, why: '兩組形狀不同時，即使中位數相同也可能得到顯著結果。一般情況下應解讀為一組的數值傾向於大於另一組。' },
    { q: '配對資料中 8 個差值，使用 signed-rank 檢定的額外假設是？', o: ['差值大致對稱', '兩組變異數相等', '每格期望次數大於 5', '沒有任何假設'], a: 0, why: '無母數不等於無假設。Signed-rank 檢定假設差值分布在虛無假設下以 0 對稱；嚴重不對稱時可考慮符號檢定（sign test）。' }],
  refs: ['mw', 'kw', 'fagerland', 'altman']
});

CHAPTERS.push({
  id: 'anova', group: '組間比較', title: 'ANOVA 與多重比較', en: 'Analysis of variance and multiple comparisons', tags: 'F test Tukey HSD Bonferroni Holm Benjamini-Hochberg FDR post hoc 變異數分析 事後檢定 重複測量 family-wise error Levene Welch',
  intro: '一次比較三組以上的平均值，並控制重複檢定帶來的假陽性。',
  goals: ['說明 ANOVA 如何把變異拆成組間與組內', '解讀 $F$ 檢定與效果量', '選擇適當的多重比較校正方法'],
  plain: T`<p>有三組以上要比較時，ANOVA 先問一個總問題：<strong>這幾組的平均值是不是全都一樣？</strong></p>
<dl class="terms">
<dt>組間變異</dt><dd>各組平均值彼此差多少，可以想成「治療造成的差異」加上一點運氣。</dd>
<dt>組內變異</dt><dd>同一組、接受同樣治療的人之間還是會不同，可以想成背景雜訊。</dd>
<dt>F 值</dt><dd>組間除以組內。沒有差異時大約是 1；明顯大於 1，表示組別差異比雜訊大。</dd>
<dt>事後比較 post hoc</dt><dd>總問題的答案是「不全一樣」之後，再找出是哪兩組不同，例如 Tukey 檢定。</dd>
<dt>多重比較校正</dt><dd>買越多張彩券越容易中獎；做越多次檢定，也越容易碰巧顯著。藥全部無效時，做 20 次獨立檢定，至少一次顯著的機率約 64%，所以要把標準調嚴。</dd>
<dt>η²</dt><dd>全部差異中，有多少比例可以用組別解釋。</dd>
</dl>`,
  theory: T`<h3>拆解變異</h3>
$$\underbrace{\sum_{j}\sum_{i}(x_{ij}-\bar{x})^2}_{SS_{\text{total}}}=\underbrace{\sum_{j}n_j(\bar{x}_j-\bar{x})^2}_{SS_{\text{between}}}+\underbrace{\sum_{j}\sum_{i}(x_{ij}-\bar{x}_j)^2}_{SS_{\text{within}}}$$
$$F=\frac{SS_{\text{between}}/(k-1)}{SS_{\text{within}}/(N-k)}\;\sim\;F_{k-1,\,N-k}\quad(H_0:\mu_1=\mu_2=\dots=\mu_k)$$
<p>組間差異遠大於組內隨機變異時，$F$ 值就大。$F$ 檢定顯著只表示<strong>至少有一組不同</strong>，並未指出是哪一組。</p>
$$\eta^2=\frac{SS_{\text{between}}}{SS_{\text{total}}}$$
<h3>為什麼需要校正？</h3>
<p>做 $m$ 次互相獨立的檢定、每次 $\alpha=0.05$，在全部 $H_0$ 都為真時，至少一次假陽性的機率（family-wise error rate, FWER）為：</p>
$$\mathrm{FWER}=1-(1-\alpha)^m$$
<div class="tbl"><table><thead><tr><th>方法</th><th>控制對象</th><th>使用時機</th></tr></thead><tbody>
<tr><td>Tukey HSD</td><td>FWER</td><td>所有兩兩比較</td></tr><tr><td>Dunnett</td><td>FWER</td><td>各治療組都只與同一對照組比較</td></tr>
<tr><td>Bonferroni</td><td>FWER</td><td>簡單通用，但較保守</td></tr><tr><td>Holm</td><td>FWER</td><td>通用，檢定力不低於 Bonferroni</td></tr>
<tr><td>Benjamini–Hochberg</td><td>FDR</td><td>大量探索性檢定，例如基因表現</td></tr></tbody></table></div>`,
  when: ['結果為連續變數、三組以上獨立樣本', '各組殘差近似常態', '各組變異數相近；不相近時改用 Welch ANOVA 搭配 Games–Howell', '同一人重複測量時，改用混合效應模型或重複測量 ANOVA'],
  limits: ['$F$ 檢定不顯著，不代表所有組別都相同', '劑量組有順序時，趨勢檢定或迴歸比一般 ANOVA 更有力', '兩因子設計應先看交互作用，再解釋主效果', 'Levene 檢定在小樣本時檢定力低，應同時看圖與各組 SD'],
  example: T`<h3>劑量與 HbA1c 降幅（模擬資料）</h3><p>安慰劑、低劑量、高劑量各 6 人，HbA1c 平均下降 0.28、0.65、1.05 個百分點。</p>
<ul><li>單因子 ANOVA：$F_{2,15}=28.9$，$p<0.001$，$\eta^2=0.79$。</li><li>Tukey HSD：低劑量與安慰劑相差 0.37（95% CI 0.10 至 0.63，$p=0.007$）；高劑量與低劑量相差 0.40（95% CI 0.14 至 0.66，$p=0.003$）。</li></ul>
<p>整體檢定只告訴我們劑量有影響；Tukey 比較進一步顯示，每提高一級劑量都帶來額外降幅。</p>`,
  lab: [{
    title: '組間差異與組內變異的拉鋸', desc: '調整三組母體平均值與共同的標準差，資料由電腦模擬。',
    inputs: [{ id: 'a', label: '安慰劑平均值', min: 0, max: 2, step: 0.05, value: 0.3 }, { id: 'b', label: '低劑量平均值', min: 0, max: 2, step: 0.05, value: 0.6 }, { id: 'c', label: '高劑量平均值', min: 0, max: 2, step: 0.05, value: 0.9 }, { id: 's', label: '組內標準差', min: 0.05, max: 1, step: 0.05, value: 0.4 }, { id: 'n', label: '每組樣本數', min: 3, max: 60, step: 1, value: 15 }, { id: 'seed', type: 'button', label: '重新抽樣' }],
    run(v) {
      const u = S.rng(v.seed * 3571), g = [v.a, v.b, v.c].map(m => [...Array(v.n)].map(() => u.norm(m, v.s))), r = S.anova(g), all = g.flat(), lo = Math.min(-.5, ...all) - .1, hi = Math.max(2.5, ...all) + .1, nm = ['安慰劑', '低劑量', '高劑量'];
      const p = Plot({ x: [0, 3], y: [lo, hi], xt: nm.map((t, i) => [i + .5, t]), ylab: 'HbA1c 降幅（%）', h: 300, label: '三組資料散布圖' }).h(S.mean(all), '總平均');
      g.forEach((x, i) => { p.dots(x.map((y, j) => [i + .5 + ((j * 37) % 17 - 8) / 40, y, `${nm[i]}：${f(y)}`]), 1).seg(i + .22, S.mean(x), i + .78, S.mean(x), 2, 3.5, `平均值 ${f(S.mean(x))}`); });
      return { plots: [p], table: { head: ['變異來源', 'SS', 'df', 'MS', '$F$', 'p 值'], rows: [['組間', f(r.ssb, 3), r.df1, f(r.msb, 3), f(r.F), pv(r.p)], ['組內', f(r.ssw, 3), r.df2, f(r.msw, 3), '', '']] }, stats: [['$\\eta^2$', f(r.eta2)], ['理論檢定力', pct(S.powerAnova(Math.max(1e-6, Math.sqrt(S.mean([v.a, v.b, v.c].map(m => (m - (v.a + v.b + v.c) / 3) ** 2))) / v.s), 3, v.n))]], say: '橘線為各組平均值。增加組內標準差會讓 MS（組內）變大、$F$ 變小，即使平均值差距不變。' };
    }
  }, {
    title: '多重檢定與假陽性膨脹', inputs: [{ id: 'a', label: '單次檢定 $\\alpha$', min: 0.01, max: 0.1, step: 0.01, value: 0.05 }, { id: 'm', label: '檢定次數 $m$', min: 1, max: 50, step: 1, value: 10 }],
    run: v => { const ks = [...Array(50)].map((_, i) => i + 1), F = m => 1 - (1 - v.a) ** m; return { plots: [Plot({ x: [1, 50], y: [0, 1], xlab: '獨立檢定次數', ylab: '至少一次假陽性的機率' }).line(ks.map(m => [m, F(m)]), 2, '未校正').line(ks.map(m => [m, 1 - (1 - v.a / m) ** m]), 1, 'Bonferroni 校正').v(v.m, `m = ${v.m}`)], stats: [['未校正 FWER', pct(F(v.m))], ['Bonferroni 後 FWER', pct(1 - (1 - v.a / v.m) ** v.m)], ['每次檢定的門檻', f(v.a / v.m, 4)]] }; }
  }],
  calc: [{
    title: '單因子 ANOVA 與兩兩比較', desc: '每組一行，可寫成「組名: 數值」。',
    inputs: [{ id: 'g', type: 'area', rows: 4, label: '資料', value: '安慰劑: 0.2, 0.4, 0.1, 0.5, 0.3, 0.2\n低劑量: 0.6, 0.8, 0.5, 0.9, 0.7, 0.4\n高劑量: 1.1, 0.9, 1.3, 1.0, 0.8, 1.2' }],
    run(v) {
      const g = groups(v.g), x = g.map(a => a.x), r = S.anova(x), ph = S.posthoc(x), okW = x.every(a => S.variance(a) > 0), w = okW && S.welchAnova(x), l = S.levene(x), n = d => `${g[d.j].name} − ${g[d.i].name}`, L = Math.max(...ph.map(d => Math.max(Math.abs(d.lo), Math.abs(d.hi)))) * 1.1;
      return { plots: [forest(ph.map(d => ({ name: n(d), est: d.diff, lo: d.lo, hi: d.hi })), { x: [-L, L], ref: 0, xlab: '平均差異與 Tukey 95% 同時信賴區間', left: 145 })], stats: [[`$F_{${r.df1},${r.df2}}$`, f(r.F)], ['p 值', pv(r.p)], ['$\\eta^2$', f(r.eta2)], ['$\\omega^2$', f(r.omega2)], ['Welch ANOVA p', w ? pv(w.p) : '—'], ['變異數同質性 p（Brown–Forsythe）', pv(l.p)]],
        table: { head: ['比較', '差異', 'Tukey 95% CI', '未校正 p', 'Tukey p', 'Holm p', 'Bonferroni p'], rows: ph.map(d => [n(d), f(d.diff), ci(d.lo, d.hi), pv(d.raw), pv(d.tukey), pv(d.holm), pv(d.bonf)]) } };
    }
  }, {
    title: 'p 值校正計算器', inputs: [{ id: 'p', type: 'area', label: '未校正的 p 值', value: '0.001, 0.012, 0.030, 0.041, 0.200' }],
    run(v) { const p = nums(v.p); if (!p.length || p.some(x => x < 0 || x > 1)) throw new Error('p 值必須介於 0 與 1'); const [b, h, q] = ['bonferroni', 'holm', 'BH'].map(m => S.padjust(p, m)); return { table: { head: ['未校正', 'Bonferroni', 'Holm', 'Benjamini–Hochberg'], rows: p.map((x, i) => [x, b[i], h[i], q[i]].map(y => f(y, 4))) } }; }
  }],
  r: T`dat <- data.frame(
  y = c(0.2,0.4,0.1,0.5,0.3,0.2, 0.6,0.8,0.5,0.9,0.7,0.4, 1.1,0.9,1.3,1.0,0.8,1.2),
  g = factor(rep(c("placebo", "low", "high"), each = 6),
             levels = c("placebo", "low", "high")))

fit <- aov(y ~ g, data = dat)
summary(fit)
TukeyHSD(fit)                                  # 所有兩兩比較
pairwise.t.test(dat$y, dat$g, p.adjust.method = "holm")
oneway.test(y ~ g, data = dat)                 # Welch ANOVA

par(mfrow = c(1, 2)); plot(fit, which = 1:2)   # 殘差圖與 Q-Q 圖

p.adjust(c(0.001, 0.012, 0.030, 0.041, 0.200), method = "BH")`,
  quiz: [
    { q: '比較 4 組平均值時，直接做 6 次未校正的 $t$ 檢定，主要問題是？', o: ['計算太花時間', '整體型一錯誤機率會高於 5%', '檢定力一定太低', '$t$ 檢定不能用於連續變數'], a: 1, why: '多次檢定會累積假陽性。若 6 次檢定互相獨立，FWER 約為 $1-0.95^6=26\\%$；實際的兩兩比較彼此相關，數值略有不同，但仍明顯高於 5%。' },
    { q: 'ANOVA 的 $F$ 檢定 $p=0.002$，可以下什麼結論？', o: ['每一組都互不相同', '最高與最低組一定不同', '至少有一組的母體平均值與其他組不同', '變異數不相等'], a: 2, why: '$F$ 檢定是整體檢定，需要後續比較才能指出差異所在；某些情況下，沒有任何一對兩兩比較達顯著也是可能的。' },
    { q: '三個劑量組都只想與安慰劑比較，最有效率的校正方法是？', o: ['Tukey HSD', 'Dunnett', '不必校正', 'Bonferroni 校正所有 6 種組合'], a: 1, why: 'Dunnett 專為「多個治療組對同一對照組」設計，只校正需要的 3 個比較，檢定力高於校正全部 6 個比較的方法。' }],
  refs: ['altman', 'nist', 'bonf', 'holm']
});

CHAPTERS.push({
  id: 'categorical', group: '組間比較', title: '類別資料與風險指標', en: 'Categorical data and measures of risk', tags: 'RR OR event rate 事件率 風險 chi-square Fisher exact McNemar relative risk odds ratio NNT ARR 卡方檢定 列聯表 相對風險 勝算比 需治人數 2x2',
  intro: '比較比例與事件風險，並把統計結果轉換成臨床上可以溝通的數字。',
  goals: ['選擇卡方、Fisher 或 McNemar 檢定', '計算並解讀 RR、OR、ARR 與 NNT', '說明 OR 何時會誇大 RR'],
  plain: T`<p>結果是「有」或「沒有」時（例如有沒有復發），我們比較的是<strong>發生的比例</strong>。以下用同一個例子說明所有指標：</p>
<div class="note">治療組 100 人中有 20 人復發，對照組 100 人中有 30 人復發。</div>
<dl class="terms">
<dt>事件 event</dt><dd>研究關心的那件事，例如死亡、復發、心肌梗塞或痊癒。事件不一定是壞事。</dd>
<dt>事件率（風險）event rate</dt><dd>一段追蹤期間內，發生事件的人數除以總人數。治療組是 20/100 = 20%，對照組是 30/100 = 30%。報告時一定要說明期間，「一年 20%」和「五年 20%」差很多。</dd>
<dt>相對風險 RR</dt><dd>兩組事件率相除：20% ÷ 30% = 0.67。意思是治療組的風險是對照組的 0.67 倍，也就是相對少了約 33%。</dd>
<dt>絕對風險下降 ARR</dt><dd>兩組事件率相減：30% − 20% = 10 個百分點。意思是每 100 人治療，約少 10 人復發。</dd>
<dt>需治人數 NNT</dt><dd>要治療幾個人，才能讓 1 個人受惠：1 ÷ 0.10 = 10 人。數字越小，效益越大。</dd>
<dt>勝算 odds</dt><dd>「發生」與「沒發生」的人數比。治療組是 20 比 80，等於 0.25；對照組是 30 比 70，約 0.43。</dd>
<dt>勝算比 OR</dt><dd>兩組勝算相除：0.25 ÷ 0.43 = 0.58。它不是風險的倍數，不能說成「風險是 0.58 倍」，真正的風險倍數是上面的 RR 0.67。</dd>
</dl>
<p><strong>RR、OR 怎麼讀：</strong>等於 1 表示兩組一樣；小於 1 表示治療組較少發生；大於 1 表示治療組較常發生。如果事件是壞事，小於 1 就是好消息。</p>
<p><strong>為什麼還要用 OR？</strong>病例對照研究是先找好病人和健康人再回頭查，算不出真正的事件率，只能算 OR；羅吉斯迴歸的結果也是 OR。事件很少見時，OR 會很接近 RR。</p>
<p><strong>卡方檢定</strong>則是比較「實際人數」和「兩組沒有差別時應有的人數」，兩者差越多，p 值越小。人數很少時改用 Fisher 精確檢定。</p>`,
  theory: T`<h3>2×2 表</h3>
<div class="tbl"><table><thead><tr><th></th><th>有事件</th><th>無事件</th><th>合計</th></tr></thead><tbody><tr><td>治療組</td><td>$a$</td><td>$b$</td><td>$n_1$</td></tr><tr><td>對照組</td><td>$c$</td><td>$d$</td><td>$n_2$</td></tr></tbody></table></div>
<h3>Pearson 卡方檢定</h3>
$$\chi^2=\sum\frac{(O-E)^2}{E}\qquad E=\frac{\text{列合計}\times\text{欄合計}}{N}\qquad \mathrm{df}=(r-1)(c-1)$$
<h3>效果指標</h3>
$$\mathrm{RR}=\frac{a/n_1}{c/n_2}\qquad \mathrm{OR}=\frac{ad}{bc}\qquad \mathrm{ARR}=\frac{c}{n_2}-\frac{a}{n_1}\qquad \mathrm{NNT}=\frac{1}{\mathrm{ARR}}$$
<p>RR 與 OR 的信賴區間在對數尺度上計算，再取指數還原：</p>
$$\mathrm{SE}(\ln\mathrm{OR})=\sqrt{\tfrac1a+\tfrac1b+\tfrac1c+\tfrac1d}\qquad \mathrm{SE}(\ln\mathrm{RR})=\sqrt{\tfrac1a-\tfrac1{n_1}+\tfrac1c-\tfrac1{n_2}}$$
<h3>配對資料：McNemar 檢定</h3>
<p>只使用兩次結果<strong>不一致</strong>的配對數 $b$ 與 $c$（此處的 $b$、$c$ 為配對表的不一致格）：</p>
$$\chi^2=\frac{(|b-c|-1)^2}{b+c}\qquad \mathrm{df}=1$$`,
  when: ['卡方：觀察值獨立，且期望次數夠大（常用標準：全部不小於 1，且至少 80% 的格子不小於 5）', 'Fisher 精確檢定：期望次數過小時', 'McNemar：同一人的前後二元結果，或配對病例對照研究', 'RR 與 ARR：世代研究或隨機試驗'],
  limits: ['病例對照研究無法直接估計風險與 RR，只能估計 OR', '事件率高時（約超過 10%），OR 會比 RR 更遠離 1，不可當成 RR 解讀', '只報告相對風險下降會誇大感受，應並列絕對風險', 'NNT 必須註明追蹤期間與基礎風險；差異不顯著時，NNT 的信賴區間會跨越無限大'],
  example: T`<h3>Physicians' Health Study：阿斯匹靈與心肌梗塞</h3>
<p>隨機分派的男性醫師中，阿斯匹靈組 11037 人有 139 人、安慰劑組 11034 人有 239 人發生心肌梗塞，平均追蹤約 5 年。</p>
<ul><li>風險：1.26% 與 2.17%；RR = 0.58（95% CI 0.47 至 0.72）。</li><li>相對風險下降約 42%，聽起來很驚人。</li><li>絕對風險下降 0.91 個百分點，NNT 約 110：約 110 人服用 5 年，可少 1 人發生心肌梗塞。</li></ul>
<p>原論文以人年與年齡等因素調整後報告 RR 0.56（95% CI 0.45 至 0.70）；此處是由人數直接計算的粗 RR，故略有不同。事件罕見，因此 OR（0.58）幾乎等於 RR。請注意，這是 1980 年代特定族群的結果，並未計入出血風險，不能直接當作今日的用藥建議。</p>`,
  lab: {
    title: '絕對風險、相對風險與勝算比', desc: '事件率是追蹤期間內發生事件的人數比例；對照組的事件率也稱為基礎風險。固定 RR，改變基礎風險，看 NNT 與 OR 如何變化。',
    inputs: [{ id: 'p', label: '對照組事件率', min: 0.01, max: 0.8, step: 0.01, value: 0.2, fmt: x => pct(x, 0) }, { id: 'r', label: '相對風險 RR', min: 0.2, max: 1.2, step: 0.05, value: 0.7 }, { id: 'n', label: '每組人數', min: 20, max: 2000, step: 20, value: 300 }],
    run(v) {
      const p1 = v.p * v.r, a = Math.round(p1 * v.n), c = Math.round(v.p * v.n), t = S.twoByTwo(a, v.n - a, c, v.n - c), or = q => (q * v.r / (1 - q * v.r)) / (q / (1 - q)), x2 = a + c > 0 ? S.chisq([[a, v.n - a], [c, v.n - c]]) : null, arr = v.p - p1;
      return { plots: [Plot({ x: [0, 2], y: [0, Math.min(1, Math.max(p1, v.p) * 1.3)], xt: [[.5, '治療組'], [1.5, '對照組']], ylab: '事件率', h: 220 }).bars([{ x0: 0, x1: 1, y: p1, thin: true, tip: pct(p1) }, { x0: 1, x1: 2, y: v.p, thin: true, col: 2, tip: pct(v.p) }], 1).text(.5, p1, '　　' + pct(p1)).text(1.5, v.p, '　　' + pct(v.p)), Plot({ x: [.01, .8], y: [0, 1.6], title: 'RR 固定時，OR 隨基礎風險改變', xlab: '對照組事件率', ylab: '比值', h: 230 }).line(curve(or, .01, .8), 2, 'OR').line([[.01, v.r], [.8, v.r]], 1, 'RR').v(v.p)],
        stats: [['OR', f(or(v.p))], ['ARR（個百分點）', f(100 * arr, 1)], [arr >= 0 ? 'NNT（益處）' : 'NNH（傷害）', Math.abs(arr) < 1e-9 ? '∞' : Math.ceil(1 / Math.abs(arr) - 1e-9)], ['此樣本數下 RR 的 95% CI', ci(t.rrLo, t.rrHi)], ['卡方 p 值', x2 ? pv(x2.p) : '—']], say: '基礎風險越低，相同 RR 帶來的絕對效益越小、NNT 越大；基礎風險越高，OR 越偏離 RR。CI 與 p 值以四捨五入後的人數計算。' };
    }
  },
  calc: [{
    title: '2×2 表計算器', desc: '預設為 Physicians’ Health Study 的心肌梗塞資料。',
    inputs: [['a', '治療組，有事件', 139], ['b', '治療組，無事件', 10898], ['c', '對照組，有事件', 239], ['d', '對照組，無事件', 10795]].map(([id, label, value]) => ({ id, label, value, type: 'number', min: 0, int: true })),
    run({ a, b, c, d }) {
      const r = S.twoByTwo(a, b, c, d), x = S.chisq([[a, b], [c, d]]), y = S.chisq([[a, b], [c, d]], true), sig = r.rdLo > 0 || r.rdHi < 0;
      return { plots: [forest([{ name: 'RR', est: r.rr, lo: r.rrLo, hi: r.rrHi }, { name: 'OR', est: r.or, lo: r.orLo, hi: r.orHi, col: 2 }], { x: [Math.min(.25, r.orLo, r.rrLo) * .9, Math.max(4, r.orHi, r.rrHi) * 1.1], logx: true, xt: [.01, .1, .25, .5, 1, 2, 4, 10, 100].filter(t => t >= Math.min(.25, r.orLo, r.rrLo) * .9 && t <= Math.max(4, r.orHi, r.rrHi) * 1.1), ref: 1, xlab: '比值（對數尺度）', left: 50 })],
        stats: [['風險（治療；對照）', `${pct(r.p1, 2)}；${pct(r.p2, 2)}`], ['RR（95% CI）', `${f(r.rr)}（${ci(r.rrLo, r.rrHi)}）`], ['OR（95% CI）', `${f(r.or)}（${ci(r.orLo, r.orHi)}）`], ['風險差（95% CI）', `${pct(r.rd, 2)}（${pct(r.rdLo, 2)} 至 ${pct(r.rdHi, 2)}）`], [r.rd <= 0 ? 'NNT（益處）' : 'NNH（傷害）', r.rd ? Math.ceil(1 / Math.abs(r.rd) - 1e-9) + (sig ? '' : '（CI 跨越 ∞）') : '∞'], ['卡方 p 值', pv(x.p)], ['連續性校正 p 值', pv(y.p)], ['Fisher 精確 p 值', pv(S.fisher(a, b, c, d))], ['最小期望次數', f(x.minE, 1)]],
        say: `<strong>白話解讀：</strong>每 100 人中，治療組約 ${f(100 * r.p1, 1)} 人、對照組約 ${f(100 * r.p2, 1)} 人發生事件；治療組的風險約為對照組的 ${f(r.rr)} 倍。${sig ? '' : '風險差的 95% CI 包含 0，還不能確定兩組有差別。'}<br>` + (x.minE < 5 ? '有期望次數小於 5，建議採用 Fisher 精確檢定。' : '期望次數皆不小於 5，卡方檢定的近似合理。') + (r.zero ? '有細格為 0，RR 與 OR 已將每格加 0.5 校正。' : '') + ' 風險差的 CI 採 Newcombe 法。' };
    }
  }, {
    title: 'McNemar 檢定（配對）', inputs: [{ id: 'b', type: 'number', label: '前有後無的對數', value: 15, min: 0, int: true }, { id: 'c', type: 'number', label: '前無後有的對數', value: 5, min: 0, int: true }],
    run(v) { const r = S.mcnemar(v.b, v.c); return { stats: [['$\\chi^2$（連續性校正）', f(r.x2, 3)], ['p 值', pv(r.p)], ['精確 p 值', pv(r.exact)], ['配對 OR', f(r.or)]], say: v.b + v.c < 25 ? '不一致配對數少於 25，建議採用精確 p 值。' : '' }; }
  }],
  r: T`tab <- matrix(c(139, 10898, 239, 10795), nrow = 2, byrow = TRUE,
              dimnames = list(c("aspirin", "placebo"), c("MI", "no MI")))

chisq.test(tab, correct = FALSE)
chisq.test(tab)$expected        # 檢查期望次數
fisher.test(tab)

risk <- tab[, "MI"] / rowSums(tab)
rr <- risk[1] / risk[2]
se <- sqrt(1/tab[1,1] - 1/sum(tab[1,]) + 1/tab[2,1] - 1/sum(tab[2,]))
c(RR = unname(rr), lower = unname(rr * exp(-1.96 * se)), upper = unname(rr * exp(1.96 * se)))
1 / (risk[2] - risk[1])         # NNT

# McNemar：對角線為前後一致的配對
mcnemar.test(matrix(c(30, 5, 15, 50), 2))`,
  quiz: [
    { q: '對照組事件率 4%，治療組 3%。何者正確？', o: ['RRR 為 1%、NNT 為 25', 'RRR 為 25%、NNT 為 100', 'RRR 為 25%、NNT 為 4', 'ARR 為 25%、NNT 為 100'], a: 1, why: 'ARR = 4% − 3% = 1 個百分點，NNT = 1/0.01 = 100；RRR = 1/4 = 25%。同一個結果，用相對或絕對表達給人的感受差很多。' },
    { q: '某治療的反應率為 60%，對照組為 30%。RR 與 OR 各是多少？', o: ['RR 2.0，OR 2.0', 'RR 2.0，OR 3.5', 'RR 3.5，OR 2.0', 'RR 0.5，OR 0.29'], a: 1, why: 'RR = 0.6/0.3 = 2；OR = (0.6/0.4)/(0.3/0.7) = 3.5。事件常見時，把 OR 3.5 說成「機會是 3.5 倍」會嚴重誇大。' },
    { q: '50 位病人在衛教前後各回答一次「是否規律用藥」，應使用哪種檢定？', o: ['Pearson 卡方檢定', 'Fisher 精確檢定', 'McNemar 檢定', 'Mann–Whitney 檢定'], a: 2, why: '前後結果來自同一人，並不獨立；McNemar 檢定針對配對的二元資料設計。' }],
  refs: ['phs', 'newcombe', 'altman', 'zou']
});
})();
