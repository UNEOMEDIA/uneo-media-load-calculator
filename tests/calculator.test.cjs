const test = require('node:test');
const assert = require('node:assert/strict');
const calculate = require('../assets/calculator.js');
const model = require('../loads.json');
const run = (rows, capacity = model.capacityWh) => calculate(rows, capacity, model.voltages);
const row = (watts, quantity, hours) => ({ watts, quantity, hours });
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test('empty selection produces zero energy and no current readout', () => {
    assert.deepEqual(run([]), { rowEnergy: [], energy: 0, batteries: 0, watts: 0, current: [null, null] });
});
test('preset and custom defaults, normalized as browser inputs, produce zero demand', () => {
    const rows = model.groups.flatMap(group => group.rows);
    assert.equal(rows.length, 25);
    assert.equal(rows.filter(load => load.custom).length, 2);
    // Blank custom wattages become zero in the UI before arithmetic is called.
    const inputs = rows.map(load => row(load.watts ?? 0, load.quantity ?? 0, load.hours ?? 0));
    assert.equal(run(inputs).energy, 0);
    assert.equal(run(inputs).batteries, 0);
});
test('a 4 kWh load requires two 3.98 kWh batteries', () => {
    const result = run([row(500, 1, 8)]);
    assert.equal(result.energy, 4);
    assert.equal(result.batteries, 2);
    assert.equal(result.watts, 500);
});
test('exactly one battery capacity does not round up to two', () => {
    assert.equal(run([row(3980, 1, 1)]).batteries, 1);
});
test('just above one capacity boundary requires another battery', () => {
    assert.equal(run([row(3980.01, 1, 1)]).batteries, 2);
});
test('just below one capacity boundary requires one battery', () => {
    assert.equal(run([row(3979.99, 1, 1)]).batteries, 1);
});
test('decimal runtime at an exact capacity boundary avoids floating-point overcount', () => {
    assert.equal(run([row(1000, 1, 3.98)]).batteries, 1);
    assert.equal(run([row(0.1, 1, 39800)]).batteries, 1);
});
test('mixed loads combine energy, simultaneous draw and voltage-specific current', () => {
    const result = run([row(120, 2, 5), row(60, 3, 2)]);
    assert.deepEqual(result.rowEnergy, [1.2, 0.36]);
    close(result.energy, 1.56);
    assert.equal(result.batteries, 1);
    assert.equal(result.watts, 420);
    assert.deepEqual(result.current, [3.5, 1.75]);
});
test('fractional-hour appliance runtimes are preserved', () => {
    const result = run([row(1100, 1, 0.25), row(40, 1, 0.05)]);
    close(result.energy, 0.277);
    assert.equal(result.batteries, 1);
});
test('user-entered custom watts and quantities participate in totals', () => {
    const result = run([row(250, 3, 2)]);
    assert.equal(result.energy, 1.5);
    assert.equal(result.watts, 750);
    assert.equal(result.batteries, 1);
});
test('zero runtime contributes no energy but remains part of maximum potential draw', () => {
    const result = run([row(500, 2, 0)]);
    assert.equal(result.energy, 0);
    assert.equal(result.batteries, 0);
    assert.equal(result.watts, 1000);
    close(result.current[0], 1000 / 120);
});
test('an exact multiple of capacity returns the exact battery count', () => {
    assert.equal(run([row(3980, 3, 1)]).batteries, 3);
});
