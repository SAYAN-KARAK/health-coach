(function () {
'use strict';
var TABS = ['today', 'add', 'create', 'progress', 'profile'];
function showErr(m) {
  var d = document.getElementById('err');
  if (!d) { d = document.createElement('div'); d.id = 'err'; d.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99;background:#FF4D6D;color:#fff;padding:8px 14px;font:600 13px/1.4 "Segoe UI",sans-serif'; document.body.appendChild(d); }
  if (!d.textContent) d.textContent = 'Something went wrong: ' + m + ' (press F12 for details)';
}
window.addEventListener('error', function (e) { showErr(e.message || 'unknown error'); });
function showTab(t) {
  TABS.forEach(function (k) { var s = document.getElementById('tab-' + k); if (s) s.hidden = k !== t; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (b) { b.setAttribute('aria-current', b.getAttribute('data-go') === t ? 'page' : 'false'); });
  window.scrollTo(0, 0);
}
Array.prototype.forEach.call(document.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { showTab(b.getAttribute('data-go')); }); });
if (!window.Core || !window.FOODS) showErr('core.js or foods.js did not load, so some features are off');
})();
(function () {
'use strict';
var C = window.Core, $ = function (i) { return document.getElementById(i); };
var EX = [['Walking (brisk)',3.8],['Jogging',7],['Cycling',6.8],['Swimming',6],['Strength training',5],['Yoga',2.8],['Sports or play',7],['HIIT',8],['Housework',3.3]];
var KEY = 'healthcoach-v2';
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function r(n) { return Math.round(n); }
function cl(v, a, b) { return Math.min(b, Math.max(a, v)); }
function nv(id, d) { var v = parseFloat($(id).value); return isFinite(v) ? v : d; }
function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function load() {
  var d = { v: 3, custom: [], fav: [], favF: [], recent: [], refs: [], p: { name: '', age: 25, sex: 'm', wt: 70, ht: 170, bf: '', act: 'light', goal: 'lose', rate: 0.5, tw: '' }, days: {}, ws: [] };
  try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && (o.v === 2 || o.v === 3)) { d.custom = Array.isArray(o.custom) ? o.custom : []; d.fav = Array.isArray(o.fav) ? o.fav : []; d.favF = Array.isArray(o.favF) ? o.favF.filter(function (x) { return typeof x === 'string'; }) : []; d.recent = Array.isArray(o.recent) ? o.recent.filter(function (x) { return typeof x === 'string'; }).slice(0, 12) : []; d.refs = Array.isArray(o.refs) ? o.refs.filter(function (q) { return q && typeof q.fid === 'string' && Array.isArray(q.v) && q.v.length === 64; }) : []; Object.assign(d.p, o.p || {}); d.days = o.days || {}; d.ws = Array.isArray(o.ws) ? o.ws : []; } } catch (e) {}
  return d;
}
var S = load();
function save() {
  Object.keys(S.days).sort().slice(0, -60).forEach(function (k) { delete S.days[k]; });
  S.ws = S.ws.slice(-365); S.refs = S.refs.slice(-600);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
function day() { var t = ymd(new Date()); var d = S.days[t] || (S.days[t] = { log: [], water: 0, ex: [] }); d.log = d.log || []; d.ex = d.ex || []; d.water = d.water || 0; return d; }

EX.forEach(function (x, i) { var o = document.createElement('option'); o.value = i; o.textContent = x[0]; $('ex').appendChild(o); });
var PK = ['age', 'sex', 'wt', 'ht', 'bf', 'act', 'goal', 'rate', 'tw'];
PK.forEach(function (k) {
  $(k).value = S.p[k];
  $(k).addEventListener('input', function () { S.p[k] = $(k).value; save(); render(); });
  $(k).addEventListener('change', function () { var c = C.clean(S.p); S.p.bf = c.bf || ''; S.p.tw = c.tw || ''; ['age', 'wt', 'ht', 'rate'].forEach(function (q) { S.p[q] = c[q]; }); PK.forEach(function (q) { $(q).value = S.p[q]; }); save(); render(); });
});

var DBF = window.FOODS.map(function (a, i) { return { id: 'b:' + a[0], name: a[0], cat: a[1], n: a[2], u: a[3], k: a[4], f: a[5], p: a[6], c: a[7], fi: a[8], swap: a[9] || '' }; });
var CATS = ['All', 'Favourites', 'Recent', 'Indian', 'Bengali', 'Chinese', 'Asian', 'Western', 'Snacks & drinks', 'Fruit & basics', 'Fitness', 'Street food', 'Latin American', 'Middle East & Africa', 'European', 'Raw ingredients', 'My foods', 'Recipes'], UL = { serving: 'serving(s)', g: 'grams', ml: 'ml', cup: 'cups', pc: 'pieces' };
var RB = { ings: [] };
function r1(n) { return Math.round(n * 10) / 10; }
function allFoods() { return DBF.concat(S.custom); }
function byId(id) { var a = allFoods(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
function lab(f) { return f.u === 'serving' ? '1 serving' : f.n + ' ' + { pc: 'pc', cup: 'cup', g: 'g', ml: 'ml' }[f.u]; }
function safeImg(s) { return typeof s === 'string' && s.length < 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s); }
var EMO = [[/roti|chapati|paratha|luchi/,'🫓'],[/rice|idli|khichuri/,'🍚'],[/dal|poha|upma|oats|cornflakes/,'🥣'],[/paneer \(raw|paneer curry/,'🧀'],[/chicken|tandoori/,'🍗'],[/dosa/,'🥞'],[/biryani/,'🍛'],[/samosa|momo/,'🥟'],[/rajma|chole|sprouts/,'🫘'],[/aloo|potato|fries/,'🥔'],[/curd|milk/,'🥛'],[/fish|macher/,'🐟'],[/shukto|salad/,'🥗'],[/jhalmuri|popcorn/,'🍿'],[/mishti|ice cream/,'🍨'],[/rosogolla|sandesh/,'🍡'],[/gulab/,'🍩'],[/noodles|hakka/,'🍜'],[/manchurian|chilli chicken/,'🍗'],[/soup/,'🍲'],[/spring roll/,'🌯'],[/pizza/,'🍕'],[/burger/,'🍔'],[/pasta/,'🍝'],[/sandwich/,'🥪'],[/omelette|egg/,'🍳'],[/bread/,'🍞'],[/peanut|almond/,'🥜'],[/chips|namkeen/,'🥨'],[/biscuit/,'🍪'],[/chocolate/,'🍫'],[/tea/,'🍵'],[/coffee/,'☕'],[/soft drink/,'🥤'],[/juice/,'🧃'],[/banana/,'🍌'],[/apple/,'🍎'],[/orange/,'🍊'],[/tofu/,'🍢'],[/yogh?urt|cottage|chaas|buttermilk|lassi/,'🥛'],[/shake|smoothie/,'🥤'],[/protein bar|granola|chikki/,'🍫'],[/quinoa|chickpea|edamame|chana|soy/,'🫘'],[/sweet potato/,'🍠'],[/avocado|hummus/,'🥑'],[/pancake|waffle|thepla|chilla|uttapam/,'🥞'],[/taco/,'🌮'],[/steak/,'🥩'],[/salmon|tuna|ilish|chingri/,'🐟'],[/puri|fuchka|bhel/,'🥙'],[/vada|tikki|singara|bhaji|bhaja/,'🥟'],[/^(?!sushi).*roll/,'🌯'],[/corn/,'🌽'],[/jalebi|kheer|patishapta/,'🍮'],[/coconut/,'🥥'],[/chia|muri/,'🥣'],[/burrito|enchilada/,'🌯'],[/quesadilla|nachos/,'🌮'],[/churro|tiramisu|gelato|baklava|crepe/,'🍰'],[/croissant/,'🥐'],[/paella|risotto|jollof|bhat/,'🥘'],[/pho|laksa|banh/,'🍜'],[/onigiri/,'🍙'],[/kebab|souvlaki|bratwurst|schnitzel|tonkatsu|bulgogi/,'🍢'],[/couscous|tabbouleh|fattoush|ratatouille|gazpacho/,'🥗'],[/injera|arepa|pao de/,'🫓'],[/\boil\b|ghee|^butter$/,'🧈'],[/sugar|jaggery|honey/,'🍯'],[/onion|garlic|ginger|tomato|carrot|cauliflower|cabbage|spinach|capsicum|brinjal/,'🥕'],[/sushi|nigiri/,'🍣'],[/ramen|pad thai|bibimbap|tom yum|miso/,'🍜'],[/shawarma|kathi/,'🌯'],[/mango/,'🥭'],[/grape/,'🍇'],[/pineapple/,'🍍'],[/berries/,'🫐'],[/broccoli|peas/,'🥦'],[/hot dog/,'🌭'],[/bacon/,'🥓'],[/cookie/,'🍪'],[/cake|brownie|donut/,'🍰'],[/spaghetti|lasagna/,'🍝'],[/sausage/,'🌭'],[/cashew|walnut|dates/,'🌰']], DL = { veg: '🌱 Veg', non: '🍗 Non-veg', check: '❔ Check ingredients' }, MI = { Breakfast: '🌅', Lunch: '🥗', Snacks: '🍿', Dinner: '🌙' }, CI = { All: '🍴', Indian: '🍛', Bengali: '🐟', Chinese: '🥡', Western: '🍔', 'Snacks & drinks': '🧃', 'Fruit & basics': '🍎', Fitness: '💪', Asian: '🍜', 'Latin American': '🌮', 'Middle East & Africa': '🧆', European: '🍝', 'Raw ingredients': '🌾', Favourites: '❤️', Recent: '🕘', 'Street food': '🥙', 'My foods': '⭐', Recipes: '🍲' };
function emo(f) { var n = (f && f.name || '').toLowerCase(); for (var i = 0; i < EMO.length; i++) if (EMO[i][0].test(n)) return EMO[i][1]; return f && CI[f.cat] && f.cat !== 'All' ? CI[f.cat] : '🍽️'; }
function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function th(f) {
  if (!f) return ''; if (safeImg(f.img)) return '<img class="th" src="' + f.img + '" alt="">';
  var em = '<span class="em">' + emo(f) + '</span>';
  return f.id && f.id.indexOf('b:') === 0 ? '<span class="ph"><img class="th" hidden data-fb="1" src="food-images/' + slug(f.name) + '.jpg" alt="">' + em + '</span>' : em;
}
function thumb(e) { return th((e.fid && byId(e.fid)) || { name: e.name }); }
function opts(sel, items, keep) { var h = ''; items.forEach(function (x) { h += '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }); sel.innerHTML = h; if (keep && items.some(function (x) { return x[0] === keep; })) sel.value = keep; }
function fillUnits(selId, foodId) { var f = byId($(foodId).value), cur = $(selId).value; opts($(selId), f ? C.unitsFor(f).map(function (u) { return [u, UL[u]]; }) : [], cur); }
function inFilter(f) { var k = $('ff').value; return k === 'all' || (k === 'veg' ? C.diet(f.name) === 'veg' : k === 'non' ? C.diet(f.name) === 'non' : k === 'hp' ? f.p >= 15 : k === 'lc' ? f.k <= 200 : k === 'lf' ? f.f <= 5 : f.fi >= 5); }
function inCat(f, c) { return c === 'All' || (c === 'Favourites' ? S.favF.indexOf(f.id) >= 0 : c === 'Recent' ? S.recent.indexOf(f.id) >= 0 : f.cat === c); }
function sortList(a, c) {
  var s = $('fs').value, cmp = { cal: function (x, y) { return x.k - y.k; }, pro: function (x, y) { return y.p - x.p; }, fat: function (x, y) { return x.f - y.f; }, pd: function (x, y) { return y.p / (y.k || 1) - x.p / (x.k || 1); } }[s];
  if (cmp) return a.sort(cmp); if (c === 'Recent') return a.sort(function (x, y) { return S.recent.indexOf(x.id) - S.recent.indexOf(y.id); }); return a;
}
var lastRI = null;
function setRU() { fillUnits('ru', 'ri'); var g = Array.prototype.some.call($('ru').options, function (o) { return o.value === 'g'; }); if (g) $('ru').value = 'g'; $('rq').value = g ? 100 : 1; }
function fillFoods() {
  var q = $('fq').value.trim().toLowerCase(), c = $('fc').value || 'All'; Array.prototype.forEach.call($('chips').children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === c ? 'true' : 'false'); });
  var  list = allFoods().sort(function (a, b) { return a.name.localeCompare(b.name); });
  opts($('food'), sortList(list.filter(function (f) { return inCat(f, c) && inFilter(f) && (!q || f.name.toLowerCase().indexOf(q) >= 0); }), c).map(function (f) { return [f.id, emo(f) + ' ' + f.name + ' (' + lab(f) + ', ' + r(f.k) + ' kcal)']; }), $('food').value);
  if (!$('food').value && $('food').options.length) $('food').selectedIndex = 0;
  var rq = ($('rsq').value || '').trim().toLowerCase();
  opts($('ri'), list.filter(function (f) { return !rq || f.name.toLowerCase().indexOf(rq) >= 0; }).sort(function (a, b) { return (b.cat === 'Raw ingredients') - (a.cat === 'Raw ingredients'); }).map(function (f) { return [f.id, (f.cat === 'Raw ingredients' ? '🌾 ' : '') + f.name]; }), $('ri').value);
  if (!$('ri').value && $('ri').options.length) $('ri').selectedIndex = 0;
  if ($('ri').value !== lastRI) { lastRI = $('ri').value; setRU(); }
  fillUnits('unit', 'food'); fillUnits('ru', 'ri'); prev();
}
function prev() {
  var f = byId($('food').value); if (!f) { $('prev').innerHTML = '<div class="e">No foods match your search.</div>'; return; }
  var m = C.toBase(f, nv('qty', 0), $('unit').value), G = C.grade(f); $('fav').textContent = S.favF.indexOf(f.id) >= 0 ? '★ Favourited' : '☆ Favourite';
  $('prev').innerHTML = th(f) + '<div><b>' + esc(f.name) + '</b><br><small>' + esc(f.cat) + ' · serving ' + lab(f) + ': ' + r(f.k) + ' kcal, ' + r1(f.f) + ' g fat, ' + r1(f.p) + ' g protein</small><br>This entry: <b>' + r(f.k * m) + ' kcal</b> · ' + r1(f.f * m) + ' g fat<br><small>' + G.label + ' · ' + DL[C.diet(f.name)] + ' · ' + r1(G.pd) + ' g protein per 100 kcal</small></div>';
}
function withImg(inp, cb) {
  var file = inp.files && inp.files[0]; if (!file || !/^image\//.test(file.type)) { cb(''); return; }
  var rd = new FileReader(); rd.onerror = function () { cb(''); };
  rd.onload = function () { var im = new Image(); im.onerror = function () { cb(''); };
    im.onload = function () { var s = Math.min(1, 160 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.width * s)); cv.height = Math.max(1, Math.round(im.height * s));
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); var u = ''; try { u = cv.toDataURL('image/jpeg', 0.7); } catch (e) {} cb(u); };
    im.src = rd.result; };
  rd.readAsDataURL(file);
}
function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
CATS.forEach(function (c) { var b = document.createElement('button'); b.className = 'chip'; b.setAttribute('data-c', c); b.textContent = CI[c] + ' ' + c; b.onclick = function () { $('fc').value = c; fillFoods(); }; $('chips').appendChild(b); });
$('fs').addEventListener('change', fillFoods); $('ff').addEventListener('change', fillFoods);
Array.prototype.forEach.call($('pchips').children, function (b) { b.onclick = function () { $('qty').value = b.getAttribute('data-m'); $('unit').value = 'serving'; prev(); }; });
$('qadd').onclick = function () {
  var k = nv('qk', 0), g = function (id) { return cl(nv(id, 0), 0, 1000); }; if (!(k > 0) || k > 5000) { $('qk').focus(); return; }
  day().log.push({ meal: $('meal').value, name: $('qn').value.trim().slice(0, 60) || 'Quick add', n: 1, k: k, f: g('qf'), p: g('qp'), c: g('qc'), fi: 0, swap: '' });
  ['qn', 'qk', 'qf', 'qp', 'qc'].forEach(function (i) { $(i).value = ''; }); save(); render(); toast('Added ' + r(k) + ' kcal ✓');
};
$('cpy').onclick = function () {
  var d = new Date(); d.setDate(d.getDate() - 1); var y = S.days[ymd(d)], m = $('meal').value, n = 0;
  if (y && Array.isArray(y.log)) y.log.forEach(function (e) { if (e && e.meal === m) { day().log.push(Object.assign({}, e)); n++; } });
  if (n) { save(); render(); } toast(n ? 'Copied ' + n + ' item(s) from yesterday ✓' : 'Nothing logged for ' + m + ' yesterday');
};
$('fav').onclick = function () { var id = $('food').value; if (!id) return; var i = S.favF.indexOf(id); if (i >= 0) S.favF.splice(i, 1); else S.favF.push(id); save(); fillFoods(); toast(i >= 0 ? 'Removed from favourites' : 'Saved to favourites ❤️'); };
$('fq').addEventListener('input', fillFoods); $('fc').addEventListener('change', fillFoods);
$('food').addEventListener('change', function () { fillUnits('unit', 'food'); prev(); }); $('qty').addEventListener('input', prev); $('unit').addEventListener('change', prev);
$('ri').addEventListener('change', function () { lastRI = $('ri').value; setRU(); });
$('rsq').addEventListener('input', fillFoods); $('rw').addEventListener('input', renderLists);
$('add').onclick = function () {
  var f = byId($('food').value); if (!f) return; var e = C.entry(f, nv('qty', 0), $('unit').value);
  if (!e) { $('qty').focus(); return; } e.meal = $('meal').value; day().log.push(e); S.recent = [f.id].concat(S.recent.filter(function (x) { return x !== f.id; })).slice(0, 12); save(); render(); toast('Added ' + f.name + ' ✓');
};
$('cs').onclick = function () {
  var nm = $('cn').value.trim().slice(0, 60), k = nv('ck', -1), n = nv('cnn', 0), u = $('cu').value, g = function (id) { return cl(nv(id, 0), 0, 1000); };
  if (!nm || !(k >= 0) || (u !== 'serving' && !(n > 0))) { $('cn').focus(); return; }
  withImg($('cimg'), function (img) {
    S.custom.push({ id: uid('c'), name: nm, cat: 'My foods', n: u === 'serving' ? 1 : n, u: u, k: Math.min(k, 5000), f: g('cf'), p: g('cp'), c: g('cc'), fi: g('cb'), swap: '', img: img });
    ['cn', 'ck', 'cf', 'cp', 'cc', 'cb', 'cimg'].forEach(function (i) { $(i).value = ''; }); save(); fillFoods(); render();
  });
};
$('rai').onclick = function () {
  var f = byId($('ri').value); if (!f) return; var e = C.entry(f, nv('rq', 0), $('ru').value);
  if (!e || RB.ings.length >= 60) { $('rq').focus(); return; } e.g = C.grams(f, nv('rq', 0), $('ru').value); RB.ings.push(e); render();
};
function saveRecipe(logIt) {
  var nm = $('rn').value.trim().slice(0, 60), sv = cl(nv('rs', 1), 1, 50), t = C.recipe(RB.ings, sv), W = nv('rw', 0);
  if (!nm || !t) { (nm ? $('rsq') : $('rn')).focus(); return; }
  withImg($('rimg'), function (img) {
    var f = { id: uid('c'), name: nm, cat: 'Recipes', n: W > 0 ? Math.round(W / sv * 10) / 10 : 1, u: W > 0 ? 'g' : 'serving', k: t.k, f: t.f, p: t.p, c: t.c, fi: t.fi, swap: '', img: img, ing: RB.ings.map(function (e) { return e.name; }).join(', ').slice(0, 600) };
    S.custom.push(f);
    if (logIt) { var e = C.entry(f, 1, 'serving'); e.meal = $('rm').value; day().log.push(e); toast('Saved and logged 1 serving of ' + nm + ' ✓'); } else toast('Recipe saved ✓');
    RB.ings = []; ['rn', 'rw', 'rimg'].forEach(function (i) { $(i).value = ''; }); save(); fillFoods(); render();
  });
}
$('rsv').onclick = function () { saveRecipe(false); }; $('rsl').onclick = function () { saveRecipe(true); };
$('xadd').onclick = function () {
  var nm = $('xn').value.trim().slice(0, 60), g = nv('xg', 0), k = nv('xk', -1); if (!nm || !(g > 0) || g > 20000 || !(k >= 0)) { $('xn').focus(); return; }
  var m = g / 100, q = function (id) { return cl(nv(id, 0), 0, 1000) * m; };
  RB.ings.push({ fid: '', name: nm + ' · ' + r1(g) + ' g', n: 1, k: cl(k, 0, 1000) * m, f: q('xf'), p: q('xp'), c: q('xc'), fi: q('xb'), swap: '', g: g });
  ['xn', 'xg', 'xk', 'xf', 'xp', 'xc', 'xb'].forEach(function (i) { $(i).value = ''; }); render();
};
$('fsv').onclick = function () {
  var nm = $('fmn').value.trim().slice(0, 40), items = day().log.filter(function (e) { return e.meal === $('fm').value; });
  if (!nm || !items.length || S.fav.length >= 50) { $('fmn').focus(); return; }
  S.fav.push({ id: uid('m'), name: nm, items: items.map(function (e) { var c = Object.assign({}, e); delete c.meal; return c; }) }); $('fmn').value = ''; save(); render();
};
function renderLists() {
  refInfo();
  $('clist').innerHTML = S.custom.length ? S.custom.map(function (f) { return '<div class="it"><div>' + th(f) + esc(f.name) + '<br><small>' + esc(f.cat) + ' · ' + lab(f) + ' · ' + r(f.k) + ' kcal' + (f.ing ? '<br>' + esc(String(f.ing).slice(0, 400)) : '') + '</small></div><button class="g" data-i="' + esc(f.id) + '" aria-label="Delete ' + esc(f.name) + '">Delete</button></div>'; }).join('') : '<div class="e">No custom foods or recipes yet.</div>';
  $('rl').innerHTML = RB.ings.map(function (e, i) { return '<div class="it"><div>' + esc(e.name) + '<br><small>' + r(e.k) + ' kcal</small></div><button class="g" data-i="' + i + '" aria-label="Remove ' + esc(e.name) + '">Remove</button></div>'; }).join('');
  var t = C.recipe(RB.ings, nv('rs', 1)), tot = C.totals(RB.ings), W = nv('rw', 0), gs = RB.ings.reduce(function (a, e) { return a + (e.g || 0); }, 0), unk = RB.ings.some(function (e) { return e.g == null; });
  $('rt').textContent = t ? 'Total: ' + r(tot.k) + ' kcal' + (gs ? ' from ' + r(gs) + ' g of ingredients' + (unk ? ' (some have no weight)' : '') : '') + '. Per serving: ' + r(t.k) + ' kcal, ' + r1(t.f) + ' g fat, ' + r1(t.p) + ' g protein, ' + r1(t.c) + ' g carbs, ' + r1(t.fi) + ' g fibre.' + (W > 0 ? ' Per 100 g of the finished dish: ' + r(tot.k * 100 / W) + ' kcal, ' + r1(tot.f * 100 / W) + ' g fat, ' + r1(tot.p * 100 / W) + ' g protein.' : '') : 'Add ingredients to see the nutrition per serving.';
  $('fl').innerHTML = S.fav.length ? S.fav.map(function (m) { return '<div class="it"><div>' + esc(m.name) + '<br><small>' + m.items.length + ' items · ' + r(kc(m.items)) + ' kcal</small></div><div><button class="s" data-a="add" data-i="' + esc(m.id) + '">Add</button><button class="g" data-a="del" data-i="' + esc(m.id) + '" aria-label="Delete ' + esc(m.name) + '">Delete</button></div></div>'; }).join('') : '<div class="e">No saved meals yet.</div>';
}
function featOf(file, cb) {
  if (!file || !/^image\//.test(file.type)) { cb(null); return; }
  var rd = new FileReader(); rd.onerror = function () { cb(null); };
  rd.onload = function () { var im = new Image(); im.onerror = function () { cb(null); };
    im.onload = function () { try { var cv = document.createElement('canvas'); cv.width = cv.height = 32; var s = Math.min(im.width, im.height), cx = cv.getContext('2d');
      cx.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 32, 32); cb(C.featFromRGBA(cx.getImageData(0, 0, 32, 32).data, 32, 32)); } catch (e) { cb(null); } };
    im.src = rd.result; };
  rd.readAsDataURL(file);
}
var PM = [];
function matchLabel(s) { return s >= 0.9 ? 'close match' : s >= 0.75 ? 'possible match' : 'weak match, please check'; }
$('pm').addEventListener('change', function () {
  featOf($('pm').files[0], function (v) {
    if (!v) { $('pr').innerHTML = '<div class="e">That file could not be read as an image.</div>'; return; }
    if (!S.refs.length) { $('pr').innerHTML = '<div class="e">No reference photos yet. Open “Teach the app your foods” below and add some first.</div>'; return; }
    PM = C.rank(v, S.refs, 3);
    $('pr').innerHTML = PM.map(function (m, i) { var f = byId(m.fid); return f ? '<div class="it"><div>' + th(f) + esc(f.name) + '<br><small>' + Math.max(0, r(m.s * 100)) + '% similar · ' + matchLabel(m.s) + '</small></div><button class="s" data-i="' + i + '">Use</button></div>' : ''; }).join('') + '<div class="note">Matching compares colour and layout only, so look-alike dishes can be confused. Always check before adding.</div>';
  });
});
$('pr').addEventListener('click', function (ev) {
  var b = ev.target.closest('button[data-i]'); if (!b) return; var m = PM[+b.getAttribute('data-i')]; if (!m) return;
  $('fq').value = ''; $('fc').value = 'All'; fillFoods(); $('food').value = m.fid; fillUnits('unit', 'food'); prev(); $('qty').focus();
});
function addRefs(items, done) {
  var ok = 0, i = 0;
  (function next() { if (i >= items.length) { done(ok); return; } var it = items[i++]; featOf(it.file, function (v) { if (v) { S.refs.push({ fid: it.fid, v: v }); ok++; } next(); }); })();
}
$('pt').addEventListener('change', function () {
  var fid = $('food').value, files = Array.prototype.slice.call($('pt').files, 0, 20); if (!fid || !files.length) { $('pn').textContent = 'Select a food under Add food first.'; return; }
  addRefs(files.map(function (f) { return { file: f, fid: fid }; }), function (n) { $('pt').value = ''; $('pn').textContent = n + ' photo(s) saved for ' + (byId(fid) || {}).name + '.'; save(); render(); });
});
$('pf').addEventListener('change', function () {
  var files = Array.prototype.slice.call($('pf').files, 0, 300).filter(function (f) { return /^image\//.test(f.type); }), foods = allFoods(), items = [], skipped = {};
  files.forEach(function (f) {
    var base = f.name.replace(/\.[^.]+$/, '').replace(/[\s_\-]*\d+$/, '').replace(/[_\-]+/g, ' ').trim().toLowerCase(), hit = null; if (!base) return;
    foods.forEach(function (x) { if (!hit && x.name.toLowerCase() === base) hit = x; }); foods.forEach(function (x) { if (!hit && x.name.toLowerCase().indexOf(base) === 0) hit = x; });
    if (hit) items.push({ file: f, fid: hit.id }); else skipped[base] = 1;
  });
  addRefs(items, function (n) { $('pf').value = ''; var sk = Object.keys(skipped); $('pn').textContent = n + ' photo(s) imported.' + (sk.length ? ' No food found for: ' + sk.slice(0, 8).join(', ') + '.' : ''); save(); render(); });
});
function refInfo() { var s = {}; S.refs.forEach(function (q) { s[q.fid] = 1; }); $('ps').textContent = S.refs.length + ' reference photo(s) for ' + Object.keys(s).length + ' food(s).'; }
$('rs').addEventListener('input', renderLists);
$('clist').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-i]'); if (!b) return; var id = b.getAttribute('data-i'); S.custom = S.custom.filter(function (f) { return f.id !== id; }); S.refs = S.refs.filter(function (q) { return q.fid !== id; }); save(); fillFoods(); render(); });
$('rl').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-i]'); if (!b) return; RB.ings.splice(+b.getAttribute('data-i'), 1); render(); });
$('fl').addEventListener('click', function (ev) {
  var b = ev.target.closest('button[data-i]'); if (!b) return; var id = b.getAttribute('data-i');
  if (b.getAttribute('data-a') === 'del') S.fav = S.fav.filter(function (m) { return m.id !== id; });
  else S.fav.forEach(function (m) { if (m.id === id) m.items.forEach(function (it) { day().log.push(Object.assign({}, it, { meal: $('meal').value })); }); });
  save(); render();
});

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
  arc.setAttribute('stroke-dasharray', CIRC * cl(t.k / budget, 0, 1) + ' ' + CIRC); arc.setAttribute('stroke', over ? '#FF7A45' : '#C6FF3D');
  $('kc').textContent = r(t.k); $('streak').textContent = streakText(); $('kt').textContent = 'of ' + budget + ' kcal';
  $('meta').innerHTML = ln('Daily target', pl.kcal + ' kcal') + ln('Exercise credit (half)', '+' + r(exk * 0.5)) + ln(over ? 'Over budget' : 'Remaining', '<span style="color:' + (over ? '#FF7A45' : 'inherit') + '">' + r(Math.abs(left)) + ' kcal</span>') + ln('Exercise burned', r(exk) + ' kcal');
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
    lg += '<div class="mh">' + MI[m] + ' ' + m + '<span>' + r(s.k) + ' kcal · ' + r(s.f) + ' g fat</span></div>' + (items.length ? '' : '<div class="e">Nothing logged yet.</div>');
    items.forEach(function (q) { var e = q[0]; lg += '<div class="it"><div>' + thumb(e) + esc(e.name) + (e.n !== 1 ? ' × ' + e.n : '') + '<br><small>' + r(e.k) + ' kcal · ' + r(e.f) + ' g fat</small></div><button class="g" data-t="f" data-i="' + q[1] + '" aria-label="Remove ' + esc(e.name) + '">Remove</button></div>'; });
  });
  if (d.ex.length) lg += '<div class="mh">Exercise<span>' + r(exk) + ' kcal burned</span></div>';
  d.ex.forEach(function (e, j) { lg += '<div class="it"><div>' + esc(e.name) + ' · ' + e.min + ' min<br><small>' + r(e.k) + ' kcal</small></div><button class="g" data-t="e" data-i="' + j + '" aria-label="Remove ' + esc(e.name) + '">Remove</button></div>'; });
  $('log').innerHTML = lg;
  renderLists();
  greet();
}
$('log').addEventListener('click', function (ev) {
  var b = ev.target.closest('button[data-i]'); if (!b) return;
  var d = day(), i = +b.getAttribute('data-i'); (b.getAttribute('data-t') === 'e' ? d.ex : d.log).splice(i, 1); save(); render();
});
var cur = ymd(new Date());
setInterval(function () { if (ymd(new Date()) !== cur) { cur = ymd(new Date()); render(); } }, 60000);
window.addEventListener('focus', function () { cur = ymd(new Date()); render(); });
var tt = null;
function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 1800); }
function greet() {
  var h = new Date().getHours(), n = S.p.name || '';
  $('greet').textContent = (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + (n ? ', ' + n : '') + ' 👋';
  $('gsub').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  $('welcome').hidden = !!(n || S.p.nameAsked); $('who').hidden = !n; $('wn').textContent = n; $('av').textContent = n ? Array.from(n)[0].toUpperCase() : '';
  $('ch').textContent = '🧠 Coach' + (n ? ' for ' + n : '');
}
function streakText() { var n = 0, i, d, k; for (i = 0; i < 60; i++) { d = new Date(); d.setDate(d.getDate() - i); k = S.days[ymd(d)]; if (k && k.log && k.log.length) n++; else if (i > 0) break; } return n ? '🔥 ' + n + '-day streak' : 'Log a meal to start your streak'; }
function setName(v) { S.p.name = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 30); save(); greet(); }
$('un').value = S.p.name || '';
$('un').addEventListener('input', function () { setName($('un').value); });
$('ustart').onclick = function () { var v = $('uname0').value.trim(); if (!v) { $('uname0').focus(); return; } S.p.nameAsked = true; setName(v); $('un').value = S.p.name; toast('Nice to meet you, ' + S.p.name + ' 👋'); };
$('uskip').onclick = function () { S.p.nameAsked = true; save(); greet(); };
$('uname0').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('ustart').click(); });
document.addEventListener('load', function (ev) { var i = ev.target; if (i && i.tagName === 'IMG' && i.getAttribute('data-fb')) { i.hidden = false; if (i.nextSibling) i.nextSibling.hidden = true; } }, true);
fillFoods();
render();
})();
