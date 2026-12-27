/* 將每個 JS 運算式與 R 參考值比較；相對或絕對誤差小於 tol 即通過 */
const RESULTS = REFERENCE.map(({ js, r, tol }) => {
  let got;
  try { got = new Function(...Object.keys(Stats), 'return ' + js)(...Object.values(Stats)); } catch (e) { got = e.message; }
  const G = [got].flat(), R = [r].flat();
  const ok = G.length === R.length && R.every((v, i) => Math.abs(G[i] - v) <= tol * Math.max(1, Math.abs(v)));
  return { js, r, got, ok };
});
