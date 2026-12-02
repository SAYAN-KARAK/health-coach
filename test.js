const assert = require('assert'); global.window = global; const C = require('./core.js');
const base = { age: 25, sex: 'm', wt: 70, ht: 170, act: 'light', goal: 'lose', rate: 0.5 };
assert.strictEqual(C.bmr(C.clean(base)), 1642.5);                                  // Mifflin-St Jeor
assert.ok(Math.abs(C.bmr(C.clean({ ...base, bf: 20 })) - 1579.6) < 0.1);           // Katch-McArdle
let pl = C.plan(base);
assert.strictEqual(pl.tdee, 2258); assert.strictEqual(pl.kcal, 1710);
assert.ok(Math.abs(pl.real + 0.5) < 0.02);
assert.ok(Math.abs((pl.pro * 4 + pl.fat * 9 + pl.carb * 4) - pl.kcal) < 20);       // macros add up
pl = C.plan({ ...base, sex: 'f', wt: 45, ht: 150, rate: 1, act: 'sed' });
assert.ok(pl.limited && pl.kcal >= 1000 && pl.kcal <= 1200);                       // safety floor
pl = C.plan({ ...base, goal: 'maintain' }); assert.strictEqual(pl.kcal, 2260); assert.strictEqual(pl.weeks, null);
assert.ok(C.plan({ ...base, tw: 80 }).mismatch);                                   // wrong direction
assert.ok(C.plan({ ...base, tw: 65 }).weeks > 9);
const bad = C.plan({ age: 'x', wt: -5, ht: NaN, sex: 'z', act: 'q', goal: '?' });  // junk input never gives NaN
Object.values(bad).forEach(v => typeof v === 'number' && assert.ok(isFinite(v)));
const t = C.totals([{ k: 1700, f: 45, p: 120, c: 200, fi: 28 }]);
assert.ok(C.score(C.plan(base), t, 2450, 0) >= 90); assert.strictEqual(C.score(C.plan(base), C.totals([]), 0, 0), 0);
assert.ok(C.score(C.plan(base), { k: 4000, f: 200, p: 0, c: 0, fi: 0 }, 0, 0) <= 10);
const ws = [0, 3, 7, 10, 14].map((d, i) => ({ d: '2026-11-' + String(1 + d).padStart(2, '0'), w: 80 - i * 0.25 }));
assert.ok(Math.abs(C.trend(ws).rate + 0.25 * 4 / 2) < 0.1); assert.strictEqual(C.trend(ws.slice(0, 2)), null);
assert.ok(C.coach(C.plan(base), t, { water: 0, ex: 0, swaps: [] }).length > 0);
assert.ok(C.coach(C.plan(base), { k: 1740, f: 40, p: 120, c: 200, fi: 26 }, { water: 2500, ex: 0, swaps: [] }).some(x => /used today/.test(x.h)));
const milk = { id: 'm', name: 'Milk', n: 240, u: 'ml', k: 150, f: 8, p: 8, c: 12, fi: 0 }, rice = { id: 'r', name: 'Chicken', n: 100, u: 'g', k: 165, f: 3.6, p: 31, c: 0, fi: 0 }, roti = { id: 't', name: 'Roti', n: 1, u: 'pc', k: 100, f: 3, p: 3, c: 18, fi: 3 };
assert.strictEqual(C.entry(milk, 1, 'cup').k, 150); assert.strictEqual(C.entry(milk, 120, 'ml').k, 75); assert.strictEqual(C.entry(milk, 2, 'serving').k, 300);
assert.strictEqual(C.entry(rice, 150, 'g').k, 247.5); assert.strictEqual(C.entry(rice, 1, 'cup'), null);        // wrong unit rejected
assert.strictEqual(C.entry(roti, 3, 'pc').k, 300); assert.strictEqual(C.entry(roti, 0, 'pc'), null); assert.strictEqual(C.entry(roti, 'abc', 'pc'), null); assert.strictEqual(C.entry(roti, 500, 'pc'), null);
assert.deepStrictEqual(C.unitsFor(milk), ['serving', 'ml', 'cup']);
const rc = C.recipe([C.entry(roti, 4, 'pc'), C.entry(rice, 200, 'g')], 2); assert.strictEqual(rc.k, 365); assert.strictEqual(C.recipe([], 2), null);
require('./foods.js'); assert.ok(window.FOODS.length > 60); window.FOODS.forEach(a => { assert.ok(a.length >= 9 && a[2] > 0 && ['g', 'ml', 'pc', 'cup', 'serving'].includes(a[3]) && a.slice(4, 9).every(v => typeof v === 'number' && v >= 0)); });
assert.strictEqual(new Set(window.FOODS.map(a => a[0])).size, window.FOODS.length);
console.log('All core tests passed');
