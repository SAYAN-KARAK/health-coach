(function () {
'use strict';
var C = window.Core, $ = function (i) { return document.getElementById(i); };
// name, kcal, fat, protein, carbs, fibre, unit, swap idea
var F = [
['Chapati / roti',100,3,3,18,3,'1 medium'],['Steamed rice',205,0.4,4,45,0.6,'1 cup','Keep rice to one cup and add more dal or vegetables.'],
['Dal',180,5,10,25,6,'1 cup'],['Paneer curry',320,24,14,10,2,'1 cup','Swap paneer curry for dal or a tofu and vegetable curry to save about 15 g fat.'],
['Chicken curry',300,17,28,8,2,'1 cup'],['Grilled chicken breast',165,3.6,31,0,0,'100 g'],['Boiled egg',78,5,6,0.6,0,'1 egg'],
['Omelette (2 eggs, oil)',190,15,13,1,0,'1 omelette','Make the omelette with one yolk and a teaspoon of oil, and add vegetables.'],
['Idli',130,0.5,4,28,1,'2 pieces'],['Dosa (plain)',170,4,4,29,1,'1 dosa'],['Paratha',260,12,5,33,3,'1 paratha','Swap a paratha for a dry roti to save about 160 kcal and 9 g fat.'],
['Poha',250,8,5,40,3,'1 cup'],['Oats with milk',220,6,9,32,4,'1 bowl'],['Bread',80,1,3,15,1,'1 slice'],['Peanut butter',95,8,4,3,1,'1 tbsp'],
['Samosa',260,17,4,24,3,'1 piece','Swap a fried samosa for roasted chana or a fruit to save about 200 kcal.'],['Biryani',500,20,20,62,3,'1 plate','Halve the biryani portion and add raita and salad.'],
['Pizza',285,10,12,36,2,'1 slice','Limit pizza to one or two slices and add a side salad.'],['Burger',500,26,25,40,2,'1 burger','Swap a burger for a grilled chicken sandwich.'],
['French fries',365,17,4,48,4,'medium','Swap fries for a baked potato or a salad to save about 15 g fat.'],['Chips / namkeen',150,10,2,15,1,'small pack','Swap packet snacks for a handful of nuts or roasted makhana.'],
['Biscuits',90,4,1,13,0.5,'2 pieces'],['Almonds',70,6,2.6,2.5,1.5,'10 nuts'],['Mixed vegetable salad',60,2,2,10,3,'1 bowl'],['Sprouts',100,1,7,18,6,'1 cup'],
['Banana',105,0.4,1.3,27,3,'1 medium'],['Apple',95,0.3,0.5,25,4,'1 medium'],['Milk (full cream)',150,8,8,12,0,'1 glass'],['Curd / yoghurt',100,4,8,8,0,'1 cup'],
['Tea with milk and sugar',60,2,2,9,0,'1 cup','Halve the sugar in tea and coffee, or use toned milk.'],['Coffee with milk and sugar',80,3,3,10,0,'1 cup','Halve the sugar in tea and coffee, or use toned milk.'],
['Soft drink',140,0,0,39,0,'1 can','Swap soft drinks for water, lemon soda or unsweetened tea to save about 140 kcal.'],['Ice cream',140,7,2,16,0,'1 scoop','Keep ice cream to one small scoop, or choose fruit.'],
['Gulab jamun',150,6,2,22,0.5,'1 piece','Keep sweets to one piece, after a meal.']
];
var EX = [['Walking (brisk)',3.8],['Jogging',7],['Cycling',6.8],['Swimming',6],['Strength training',5],['Yoga',2.8],['Sports or play',7],['HIIT',8],['Housework',3.3]];
var KEY = 'healthcoach-v2';
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function r(n) { return Math.round(n); }
function cl(v, a, b) { return Math.min(b, Math.max(a, v)); }
function nv(id, d) { var v = parseFloat($(id).value); return isFinite(v) ? v : d; }
function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function load() {
  var d = { v: 2, p: { age: 25, sex: 'm', wt: 70, ht: 170, bf: '', act: 'light', goal: 'lose', rate: 0.5, tw: '' }, days: {}, ws: [] };
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 2) { Object.assign(d.p, o.p || {}); d.days = o.days || {}; d.ws = Array.isArray(o.ws) ? o.ws : []; } } catch (e) {}
  return d;
}
var S = load();
function save() {
  Object.keys(S.days).sort().slice(0, -60).forEach(function (k) { delete S.days[k]; });
  S.ws = S.ws.slice(-365);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
function day() { var t = ymd(new Date()); var d = S.days[t] || (S.days[t] = { log: [], water: 0, ex: [] }); d.log = d.log || []; d.ex = d.ex || []; d.water = d.water || 0; return d; }

F.forEach(function (f, i) { var o = document.createElement('option'); o.value = i; o.textContent = f[0] + ' (' + f[6] + ', ' + f[1] + ' kcal)'; $('food').appendChild(o); });
EX.forEach(function (x, i) { var o = document.createElement('option'); o.value = i; o.textContent = x[0]; $('ex').appendChild(o); });
var PK = ['age', 'sex', 'wt', 'ht', 'bf', 'act', 'goal', 'rate', 'tw'];
PK.forEach(function (k) {
  $(k).value = S.p[k];
  $(k).addEventListener('input', function () { S.p[k] = $(k).value; save(); render(); });
  $(k).addEventListener('change', function () { var c = C.clean(S.p); S.p.bf = c.bf || ''; S.p.tw = c.tw || ''; ['age', 'wt', 'ht', 'rate'].forEach(function (q) { S.p[q] = c[q]; }); PK.forEach(function (q) { $(q).value = S.p[q]; }); save(); render(); });
});

$('add').onclick = function () {
  var f = F[+$('food').value], n = cl(nv('qty', 1), 0.25, 20); if (!f) return;
  day().log.push({ meal: $('meal').value, name: f[0], n: n, k: f[1] * n, f: f[2] * n, p: f[3] * n, c: f[4] * n, fi: f[5] * n, swap: f[7] || '' });
  save(); render();
};
$('addc').onclick = function () {
  var nm = $('cn').value.trim().slice(0, 60), k = nv('ck', 0);
  if (!nm || !(k > 0)) { $('cn').focus(); return; }
  var g = function (id) { return cl(nv(id, 0), 0, 1000); };
  day().log.push({ meal: $('meal').value, name: nm, n: 1, k: Math.min(k, 5000), f: g('cf'), p: g('cp'), c: g('cc'), fi: g('cb'), swap: '' });
  ['cn', 'ck', 'cf', 'cp', 'cc', 'cb'].forEach(function (i) { $(i).value = ''; }); save(); render();
};
$('wp').onclick = function () { var d = day(); d.water = Math.min(10000, d.water + 250); save(); render(); };
$('wm').onclick = function () { var d = day(); d.water = Math.max(0, d.water - 250); save(); render(); };
$('adde').onclick = function () {
  var x = EX[+$('ex').value], m = cl(nv('mn', 30), 1, 600); if (!x) return;
  day().ex.push({ name: x[0], min: m, k: C.exKcal(x[1], m, C.plan(S.p).p.wt) }); save(); render();
};
$('addw').onclick = function () {
  var w = nv('lw', 0); if (!(w >= 30 && w <= 250)) { $('lw').focus(); return; }
  var t = ymd(new Date()); S.ws = S.ws.filter(function (e) { return e.d !== t; }); S.ws.push({ d: t, w: w });
  S.ws.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); S.p.wt = w; $('wt').value = w; $('lw').value = ''; save(); render();
};
$('clear').onclick = function () { var d = day(); d.log = []; d.ex = []; d.water = 0; save(); render(); };

function bar(label, val, max, unit, color, limit) {
  var pct = max > 0 ? cl(val / max * 100, 0, 100) : 0, over = limit && val > max;
  return '<div><div class="top"><span>' + label + '</span><span>' + r(val) + ' / ' + r(max) + ' ' + unit + '</span></div><div class="track"><div class="fill" style="width:' + pct + '%;background:' + (over ? 'var(--bad)' : color) + '"></div></div></div>';
}
function ln(a, b) { return '<div class="ln"><span>' + a + '</span><b>' + b + '</b></div>'; }
function kc(list) { return C.totals(list).k; }

function render() {
  var pl = C.plan(S.p), d = day(), t = C.totals(d.log), exk = d.ex.reduce(function (a, e) { return a + e.k; }, 0);
  var budget = pl.kcal + Math.round(exk * 0.5), over = t.k > budget, left = budget - t.k;
  var CIRC = 2 * Math.PI * 86, arc = $('arc');
  arc.setAttribute('stroke-dasharray', CIRC * cl(t.k / budget, 0, 1) + ' ' + CIRC); arc.setAttribute('stroke', over ? 'var(--bad)' : 'var(--ok)');
  $('kc').textContent = r(t.k); $('kt').textContent = 'of ' + budget + ' kcal';
  $('meta').innerHTML = ln('Daily target', pl.kcal + ' kcal') + ln('Exercise credit (half)', '+' + r(exk * 0.5)) + ln(over ? 'Over budget' : 'Remaining', '<span style="color:' + (over ? 'var(--bad)' : 'inherit') + '">' + r(Math.abs(left)) + ' kcal</span>') + ln('Exercise burned', r(exk) + ' kcal');
  $('bars').innerHTML = bar('Fat limit', t.f, pl.fat, 'g', 'var(--fat)', true) + bar('Protein goal', t.p, pl.pro, 'g', 'var(--pro)', false) + bar('Carbs', t.c, pl.carb, 'g', 'var(--car)', false) + bar('Fibre goal', t.fi, pl.fiber, 'g', 'var(--ok)', false) + bar('Water goal', d.water, pl.water, 'ml', 'var(--pro)', false);
  $('wl').textContent = d.water + ' ml today';
  var p = pl.p, wk = pl.weeks ? ', about ' + r(pl.weeks) + ' weeks to ' + p.tw + ' kg (' + new Date(Date.now() + pl.weeks * 7 * 864e5).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + ')' : '';
  $('plan').innerHTML = ln('Resting burn / maintenance', pl.bmr + ' / ' + pl.tdee + ' kcal') + ln('Target calories', pl.kcal + ' kcal') + ln('Expected change', (pl.real > 0 ? '+' : '') + pl.real.toFixed(2) + ' kg/week' + wk)
    + ln('Fat / protein / carbs', pl.fat + ' / ' + pl.pro + ' / ' + pl.carb + ' g') + ln('Fibre / water', pl.fiber + ' g / ' + pl.water + ' ml') + ln('BMI', pl.bmi.toFixed(1) + ' (' + pl.bmiCat + ')');
  var tr = C.trend(S.ws), sc = C.score(pl, t, d.water, exk);
  $('sc').textContent = sc;
  var swaps = [], seen = {};
  d.log.filter(function (e) { return e.swap; }).sort(function (a, b) { return (b.k + 9 * b.f) - (a.k + 9 * a.f); }).forEach(function (e) { if (!seen[e.swap]) { seen[e.swap] = 1; swaps.push(e.swap); } });
  var by = function (m) { return kc(d.log.filter(function (e) { return e.meal === m; })); };
  var tips = C.coach(pl, t, { water: d.water, ex: exk, trend: tr, dinner: by('Dinner'), snack: by('Snacks'), swaps: swaps });
  $('tips').innerHTML = tips.map(function (x) { return '<div class="tip ' + x.t + '">' + esc(x.h) + '</div>'; }).join('');
  $('wtxt').textContent = S.ws.length ? 'Latest ' + S.ws[S.ws.length - 1].w + ' kg on ' + S.ws[S.ws.length - 1].d + (tr ? '. Trend ' + tr.rate.toFixed(2) + ' kg/week, smoothed ' + tr.now.toFixed(1) + ' kg.' : '. Log a weight every few days for 1–2 weeks to see your trend.') : 'No weights logged yet.';
  var days = [], mx = pl.kcal * 1.3, i, dt, k, h = '';
  for (i = 6; i >= 0; i--) { dt = new Date(); dt.setDate(dt.getDate() - i); k = S.days[ymd(dt)]; days.push({ k: k ? kc(k.log || []) : 0, l: dt.toLocaleDateString(undefined, { weekday: 'short' }) }); mx = Math.max(mx, days[days.length - 1].k); }
  days.forEach(function (x) { h += '<div class="c">' + (x.k ? r(x.k) : '') + '<i style="height:' + r(x.k / mx * 90) + 'px;background:' + (x.k > pl.kcal ? 'var(--bad)' : 'var(--ok)') + '"></i>' + x.l + '</div>'; });
  $('hist').innerHTML = h;
  var lg = '';
  ['Breakfast', 'Lunch', 'Snacks', 'Dinner'].forEach(function (m) {
    var items = []; d.log.forEach(function (e, j) { if (e.meal === m) items.push([e, j]); });
    var s = C.totals(items.map(function (q) { return q[0]; }));
    lg += '<div class="mh">' + m + '<span>' + r(s.k) + ' kcal · ' + r(s.f) + ' g fat</span></div>' + (items.length ? '' : '<div class="e">Nothing logged yet.</div>');
    items.forEach(function (q) { var e = q[0]; lg += '<div class="it"><div>' + esc(e.name) + (e.n !== 1 ? ' × ' + e.n : '') + '<br><small>' + r(e.k) + ' kcal · ' + r(e.f) + ' g fat</small></div><button class="g" data-t="f" data-i="' + q[1] + '" aria-label="Remove ' + esc(e.name) + '">Remove</button></div>'; });
  });
  if (d.ex.length) lg += '<div class="mh">Exercise<span>' + r(exk) + ' kcal burned</span></div>';
  d.ex.forEach(function (e, j) { lg += '<div class="it"><div>' + esc(e.name) + ' · ' + e.min + ' min<br><small>' + r(e.k) + ' kcal</small></div><button class="g" data-t="e" data-i="' + j + '" aria-label="Remove ' + esc(e.name) + '">Remove</button></div>'; });
  $('log').innerHTML = lg;
}
$('log').addEventListener('click', function (ev) {
  var b = ev.target.closest('button[data-i]'); if (!b) return;
  var d = day(), i = +b.getAttribute('data-i'); (b.getAttribute('data-t') === 'e' ? d.ex : d.log).splice(i, 1); save(); render();
});
var cur = ymd(new Date());
setInterval(function () { if (ymd(new Date()) !== cur) { cur = ymd(new Date()); render(); } }, 60000);
window.addEventListener('focus', function () { cur = ymd(new Date()); render(); });
render();
})();
