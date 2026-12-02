import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcFinance, maxPriceForMonthly } from './finance';

test('poster example: 6,495 at 30% over 12 months', () => {
  const f = calcFinance(6495, 30, 12);
  assert.equal(f.deposit, 1949); // 1,948.50 rounds half up
  assert.equal(f.balance, 4546); // balance uses the rounded deposit
  assert.equal(f.monthly, 378.83);
  assert.equal(f.monthlyPence, 37883);
});

test('defaults are 30% over 12 months', () => {
  const f = calcFinance(10000);
  assert.deepEqual([f.depositPercent, f.deposit, f.balance, f.months, f.monthly], [30, 3000, 7000, 12, 583.33]);
});

test('half-up rounding on deposit and on pence', () => {
  assert.equal(calcFinance(1005, 50).deposit, 503); // 502.5 -> 503
  assert.equal(calcFinance(2500, 10).deposit, 250);
  // balance 1 / 12 = 0.0833 -> 0.08
  assert.equal(calcFinance(1, 10).monthly, 0.08);
});

test('deposit percentage is clamped to 10..50', () => {
  assert.equal(calcFinance(10000, 5).depositPercent, 10);
  assert.equal(calcFinance(10000, 90).depositPercent, 50);
});

test('maxPriceForMonthly never exceeds the budget', () => {
  for (const budget of [100, 150, 200, 378.83, 400]) {
    const price = maxPriceForMonthly(budget, 30);
    assert.ok(calcFinance(price, 30).monthly <= budget);
    assert.ok(calcFinance(price + 1, 30).monthly > budget);
  }
});

test('sweep: monthly x 12 is within 6p of the balance', () => {
  for (let price = 500; price <= 60000; price += 137) {
    for (const pct of [10, 25, 30, 45, 50]) {
      const f = calcFinance(price, pct);
      assert.ok(Math.abs(f.monthlyPence * 12 - f.balance * 100) <= 6, `${price} @ ${pct}`);
    }
  }
});
