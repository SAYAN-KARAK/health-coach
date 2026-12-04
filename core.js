(function (root) {
'use strict';
var ACT = { sed: 1.2, light: 1.375, mod: 1.55, high: 1.725, ath: 1.9 };
function num(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
function cl(v, a, b) { return Math.min(b, Math.max(a, v)); }
function clean(p) {
  p = p || {}; var bf = num(p.bf, 0), tw = num(p.tw, 0);
  return { age: cl(num(p.age, 25), 14, 90), sex: p.sex === 'f' ? 'f' : 'm', wt: cl(num(p.wt, 70), 30, 250), ht: cl(num(p.ht, 170), 120, 230),
    bf: bf >= 5 && bf <= 60 ? bf : 0, act: ACT[p.act] ? p.act : 'light', goal: /^(lose|maintain|gain)$/.test(p.goal) ? p.goal : 'lose',
    rate: cl(num(p.rate, 0.5), 0.1, 1), tw: tw >= 30 ? cl(tw, 30, 250) : 0 };
}
function bmr(p) { return p.bf ? 370 + 21.6 * p.wt * (1 - p.bf / 100) : 10 * p.wt + 6.25 * p.ht - 5 * p.age + (p.sex === 'm' ? 5 : -161); }
function plan(raw) {
  var p = clean(raw), b = bmr(p), tdee = b * ACT[p.act], dir = p.goal === 'lose' ? -1 : p.goal === 'gain' ? 1 : 0;
  var rate = Math.min(p.rate, p.wt * (dir > 0 ? 0.005 : 0.01)), floor = p.sex === 'm' ? 1500 : 1200;
  var kcal = tdee + dir * rate * 1100, limited = false; /* 7700 kcal per kg / 7 days */
  if (dir < 0 && kcal < floor) { kcal = Math.min(floor, tdee); limited = true; }
  kcal = Math.round(kcal / 10) * 10;
  var real = (kcal - tdee) * 7 / 7700;
  var pro = Math.min(p.wt * (dir === 0 ? 1.4 : 1.8), kcal * 0.35 / 4);
  var fat = Math.max(p.wt * 0.6, kcal * (dir < 0 ? 0.27 : 0.28) / 9);
  var carb = Math.max(0, (kcal - pro * 4 - fat * 9) / 4);
  var m = p.ht / 100, bm = p.wt / (m * m), weeks = null;
  var mismatch = !!(p.tw && dir !== 0 && (p.tw - p.wt) * dir <= 0);
  if (p.tw && real && (p.tw - p.wt) * real > 0) weeks = Math.abs(p.tw - p.wt) / Math.abs(real);
  return { p: p, bmr: Math.round(b), tdee: Math.round(tdee), kcal: kcal, real: real, limited: limited, mismatch: mismatch,
    pro: Math.round(pro), fat: Math.round(fat), carb: Math.round(carb), fiber: Math.round(kcal * 0.014), water: Math.round(p.wt * 35 / 50) * 50,
    bmi: bm, bmiCat: bm < 18.5 ? 'Underweight' : bm < 25 ? 'Healthy range' : bm < 30 ? 'Overweight' : 'Obese', weeks: weeks };
}
var CUP = 240;
function toBase(f, qty, unit) {
  qty = num(qty, 0); if (!(qty > 0)) return 0;
  if (unit === 'serving') return qty;
  if (f.u !== 'serving' && unit === f.u) return qty / f.n;
  if (f.u === 'ml' && unit === 'cup') return qty * CUP / f.n;
  if (f.u === 'cup' && unit === 'ml') return qty / CUP / f.n;
  return 0;
}
function unitsFor(f) { var a = ['serving']; if (f.u !== 'serving') a.push(f.u); if (f.u === 'ml') a.push('cup'); if (f.u === 'cup') a.push('ml'); return a; }
function entry(f, qty, unit) {
  var m = toBase(f, qty, unit); if (!(m > 0) || m > 100) return null; qty = num(qty, 0);
  var q = Math.round(qty * 100) / 100, tag = unit === 'serving' ? (q === 1 ? '' : ' × ' + q) : ' · ' + q + ' ' + unit;
  return { fid: f.id, name: f.name + tag, n: 1, k: f.k * m, f: f.f * m, p: f.p * m, c: f.c * m, fi: f.fi * m, swap: f.swap || '' };
}
function recipe(es, servings) {
  if (!es || !es.length) return null; var s = cl(num(servings, 1), 1, 50), t = totals(es);
  return { k: t.k / s, f: t.f / s, p: t.p / s, c: t.c / s, fi: t.fi / s };
}
function featFromRGBA(d, w, h) {
  var G = 4, sums = [], cnt = [], hue = [], br = [0, 0, 0, 0], n = 0, i, x, y;
  for (i = 0; i < G * G * 3; i++) sums.push(0); for (i = 0; i < G * G; i++) cnt.push(0); for (i = 0; i < 12; i++) hue.push(0);
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    var o = (y * w + x) * 4, r = d[o] / 255, g = d[o + 1] / 255, b = d[o + 2] / 255, gi = Math.min(G - 1, Math.floor(y * G / h)) * G + Math.min(G - 1, Math.floor(x * G / w));
    sums[gi * 3] += r; sums[gi * 3 + 1] += g; sums[gi * 3 + 2] += b; cnt[gi]++;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, hh = 0, dd = mx - mn;
    if (dd) { hh = mx === r ? ((g - b) / dd + 6) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; hh *= 60; }
    hue[Math.min(11, Math.floor(hh / 30))] += sat; br[Math.min(3, Math.floor(mx * 4))]++; n++;
  }
  var v = [], hs = hue.reduce(function (a, q) { return a + q; }, 0) || 1;
  for (i = 0; i < G * G; i++) for (var c = 0; c < 3; c++) v.push(cnt[i] ? sums[i * 3 + c] / cnt[i] : 0);
  hue.forEach(function (q) { v.push(q / hs * 2); }); br.forEach(function (q) { v.push(q / (n || 1) * 2); });
  return v.map(function (q) { return Math.round(q * 1000) / 1000; });
}
function sim(a, b) { /* Pearson correlation of two feature vectors */
  if (!a || !b || a.length !== b.length || !a.length) return 0;
  var n = a.length, ma = 0, mb = 0, i; for (i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n;
  var sab = 0, saa = 0, sbb = 0; for (i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) * (a[i] - ma); sbb += (b[i] - mb) * (b[i] - mb); }
  return saa && sbb ? sab / Math.sqrt(saa * sbb) : 0;
}
function rank(v, refs, top) {
  var best = {}; (refs || []).forEach(function (q) { var s = sim(v, q.v); if (!(q.fid in best) || s > best[q.fid]) best[q.fid] = s; });
  return Object.keys(best).map(function (k) { return { fid: k, s: best[k] }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, top || 3);
}
var NON = /chicken|mutton|lamb|fish|prawn|shrimp|chingri|hilsa|ilish|macher|maach|egg|omelette|dimer|bacon|sausage|feijoada|doro|bratwurst|schnitzel|moussaka|bulgogi|tonkatsu|ceviche|pork|ham |pepperoni|beef|steak|salmon|tuna|turkey|kosha|rogan|shawarma|nuggets|hot dog|tandoori|kathi|satay|teriyaki|bolognese|kung pao/, CHK = /sushi|ramen|bibimbap|burger|biryani|pad thai|tom yum|miso|fried momos|caesar|lasagna|pancake|waffle|brownie|cake|cookie|donut|noodles|shakshuka|pizza|mayonnaise|croissant|crepe|tiramisu|churros|paella|risotto|banh mi|onigiri|laksa|kimchi|jollof/;
function diet(name) { var n = String(name || '').toLowerCase(); if (NON.test(n)) return 'non'; if (/^(veg|vegetable|paneer|tofu)/.test(n)) return 'veg'; return CHK.test(n) ? 'check' : 'veg'; }
function grade(f) {
  var k = f.k || 0, pd = k ? f.p * 100 / k : 0;
  if (k < 20) return { tag: 'light', label: '🟢 Light', pd: pd };
  var fp = f.f * 9 / k, s = (f.p * 4 / k >= 0.25 ? 1 : 0) + (fp <= 0.3 ? 1 : 0) + (f.fi * 100 / k >= 2 ? 1 : 0) - (fp > 0.5 ? 1 : 0) - (k > 450 ? 1 : 0);
  return s >= 2 ? { tag: 'lean', label: '🟢 Lean pick', pd: pd } : s <= -1 ? { tag: 'heavy', label: '🔴 Heavy: enjoy in small portions', pd: pd } : { tag: 'balanced', label: '🟡 Balanced', pd: pd };
}
function grams(f, qty, unit) {
  qty = num(qty, 0); if (!(qty > 0)) return null;
  if (unit === 'g' || unit === 'ml') return qty; if (unit === 'cup') return f.u === 'ml' ? qty * CUP : null;
  if (unit === 'serving') return f.u === 'g' || f.u === 'ml' ? qty * f.n : null; return null;
}
function exKcal(met, min, wt) { return Math.max(0, (met - 1) * wt * min / 60); }
function totals(log) { return (log || []).reduce(function (a, e) { a.k += e.k; a.f += e.f; a.p += e.p; a.c += e.c; a.fi += e.fi; return a; }, { k: 0, f: 0, p: 0, c: 0, fi: 0 }); }
function score(pl, t, water, ex) {
  if (!t.k) return 0;
  var budget = pl.kcal + 0.5 * ex, dev = Math.abs(t.k / budget - 1), fr = t.f / pl.fat;
  var s = 40 * cl(1 - Math.max(0, dev - 0.05) / 0.4, 0, 1) + 20 * (fr <= 1 ? 1 : cl(1 - (fr - 1) / 0.5, 0, 1))
    + 20 * Math.min(1, t.p / pl.pro) + 10 * Math.min(1, t.fi / pl.fiber) + 10 * Math.min(1, water / pl.water);
  return Math.round(cl(s, 0, 100));
}
function trend(ws) {
  if (!ws || ws.length < 3) return null;
  var pts = ws.map(function (e) { return { x: Date.parse(e.d + 'T00:00:00Z') / 864e5, y: e.w }; }).filter(function (q) { return isFinite(q.x) && isFinite(q.y); })
    .sort(function (a, b) { return a.x - b.x; });
  if (!pts.length) return null;
  var last = pts[pts.length - 1].x; pts = pts.filter(function (q) { return q.x >= last - 14; });
  if (pts.length < 3 || last - pts[0].x < 6) return null;
  var n = pts.length, mx = 0, my = 0, i; for (i = 0; i < n; i++) { mx += pts[i].x; my += pts[i].y; } mx /= n; my /= n;
  var sxy = 0, sxx = 0; for (i = 0; i < n; i++) { sxy += (pts[i].x - mx) * (pts[i].y - my); sxx += (pts[i].x - mx) * (pts[i].x - mx); }
  var slope = sxx ? sxy / sxx : 0; return { rate: slope * 7, now: my + slope * (last - mx) };
}
function coach(pl, t, x) {
  var out = [], p = pl.p, budget = pl.kcal + Math.round(0.5 * x.ex), diff = t.k - budget;
  if (pl.limited) out.push({ t: 'warn', h: 'Your chosen pace would drop below a safe minimum, so the calorie target is capped. Pick a slower weekly rate.' });
  if (pl.mismatch) out.push({ t: 'warn', h: 'Your target weight does not match your goal (lose or gain). Check both settings.' });
  if (pl.bmi < 18.5 && p.goal === 'lose') out.push({ t: 'warn', h: 'Your BMI is in the underweight range, so weight loss is not advised. Consider the maintain goal.' });
  if (x.trend) {
    var dr = x.trend.rate - pl.real, z = Math.round(Math.abs(dr) * 1100 / 10) * 10;
    if (Math.abs(dr) > 0.3) out.push({ t: 'info', h: 'Your weight trend is ' + x.trend.rate.toFixed(2) + ' kg/week versus a plan of ' + pl.real.toFixed(2) + '. If this holds for two weeks, ' + (dr > 0 ? 'cut about ' : 'add about ') + z + ' kcal a day.' });
    else out.push({ t: 'good', h: 'Your weight trend (' + x.trend.rate.toFixed(2) + ' kg/week) is on plan.' });
  }
  if (!t.k) { out.push({ t: 'info', h: 'Log your first meal to get coaching for today.' }); return out; }
  if (diff > 50) {
    var mins = Math.max(5, Math.ceil(diff * 60 / (2.8 * p.wt) / 5) * 5);
    out.push({ t: 'warn', h: 'You are ' + Math.round(diff) + ' kcal over today’s budget. A brisk walk of about ' + mins + ' minutes would burn that, but smaller portions at your next meal work better.' });
  } else if (diff > 0) out.push({ t: 'good', h: 'You have used today’s budget (just ' + Math.round(diff) + ' kcal over). Stick to water or unsweetened tea for the rest of the day.' });
  else out.push({ t: 'good', h: Math.round(-diff) + ' kcal left in today’s budget. ' + (-diff < 150 ? 'You are nearly there, so stick to water or a light snack.' : 'Spend it on vegetables, fruit, dal or lean protein.') });
  var fr = t.f * 9 / t.k;
  if (t.f > pl.fat) out.push({ t: 'warn', h: 'Fat is ' + Math.round(t.f - pl.fat) + ' g over your limit (' + Math.round(fr * 100) + '% of calories). Use less oil, ghee and butter and choose grilled, steamed or baked food.' });
  else if (fr > 0.35) out.push({ t: 'warn', h: 'Fat is ' + Math.round(fr * 100) + '% of your calories. Aim for 30% or less.' });
  else out.push({ t: 'good', h: 'Fat is within your limit (' + Math.round(t.f) + ' of ' + pl.fat + ' g).' });
  if (t.p < 0.6 * pl.pro && t.k > 0.5 * budget) out.push({ t: 'info', h: 'Protein is low (' + Math.round(t.p) + ' of ' + pl.pro + ' g). Add dal, eggs, curd, sprouts or grilled chicken.' });
  if (t.fi < 0.5 * pl.fiber && t.k > 0.6 * budget) out.push({ t: 'info', h: 'Fibre is low (' + Math.round(t.fi) + ' of ' + pl.fiber + ' g). Add vegetables, fruit, whole grains or pulses.' });
  if (x.water < 0.5 * pl.water) out.push({ t: 'info', h: 'You have had ' + x.water + ' of ' + pl.water + ' ml of water. Drink more through the day.' });
  if (x.dinner > 0.4 * t.k) out.push({ t: 'info', h: 'Dinner is ' + Math.round(x.dinner * 100 / t.k) + '% of today’s calories. Shift some to lunch and eat dinner earlier.' });
  if (x.snack > 0.25 * pl.kcal) out.push({ t: 'info', h: 'Snacks add up to ' + Math.round(x.snack) + ' kcal. Pre-portion them or choose fruit, sprouts or nuts.' });
  if (diff > 50 || t.f > pl.fat) (x.swaps || []).slice(0, 3).forEach(function (s) { out.push({ t: 'info', h: 'Swap idea: ' + s }); });
  return out;
}
root.Core = { grams: grams, diet: diet, grade: grade, featFromRGBA: featFromRGBA, sim: sim, rank: rank, toBase: toBase, unitsFor: unitsFor, entry: entry, recipe: recipe, clean: clean, plan: plan, bmr: bmr, exKcal: exKcal, totals: totals, score: score, trend: trend, coach: coach };
if (typeof module !== 'undefined') module.exports = root.Core;
})(typeof window !== 'undefined' ? window : globalThis);
