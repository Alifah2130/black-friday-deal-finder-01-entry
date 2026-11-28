import test from 'node:test';
import assert from 'node:assert/strict';
import {
  discountPct,
  savings,
  dealScore,
  formatPrice,
  verdictLabel,
  filterDeals,
  sortDeals,
  saleEnds,
} from '../app/filters.js';

const sample = [
  { slug: 'a', name: 'Alpha TV', brand: 'Alpha', category: 'tv', store: 'best-buy', sale: 799.99, usual: 2499.99, verdict: 'new-low' },
  { slug: 'b', name: 'Beta Buds', brand: 'Beta', category: 'audio', store: 'amazon', sale: 149, usual: 249, verdict: 'new-low' },
  { slug: 'c', name: 'Gamma Pad', brand: 'Gamma', category: 'computers', store: 'target', sale: 379.99, usual: 449.99, verdict: 'strong' },
  { slug: 'd', name: 'Delta Console', brand: 'Delta', category: 'gaming', store: 'walmart', sale: 499, usual: 549.99, verdict: 'routine' },
];

test('discountPct rounds to a whole percent', () => {
  assert.equal(discountPct(149, 249), 40);
  assert.equal(discountPct(799.99, 2499.99), 68);
  assert.equal(discountPct(499, 549.99), 9);
  assert.equal(discountPct(100, 100), 0);
});

test('savings is the usual price minus the sale price', () => {
  assert.equal(savings(149, 249), 100);
  assert.equal(savings(799.99, 2499.99), 1700);
  assert.equal(savings(379.99, 449.99), 70);
});

test('dealScore rewards a big cut, a new low, and big cash savings', () => {
  const big = dealScore(sample[0]);
  const small = dealScore(sample[3]);
  assert.ok(big > small);
  assert.ok(big <= 99);
  assert.ok(big >= 85);
  assert.equal(dealScore(sample[1]), 60);
});

test('formatPrice shows dollars with commas and no trailing zeros', () => {
  assert.equal(formatPrice(149), '$149');
  assert.equal(formatPrice(799.99), '$799.99');
  assert.equal(formatPrice(1399.99), '$1,399.99');
  assert.equal(formatPrice(19.99), '$19.99');
});

test('verdictLabel names each verdict in plain words', () => {
  assert.equal(verdictLabel('new-low'), 'New low');
  assert.equal(verdictLabel('strong'), 'Strong price');
  assert.equal(verdictLabel('routine'), 'Routine sale');
});

test('filterDeals narrows by category', () => {
  const out = filterDeals(sample, { category: 'audio' });
  assert.deepEqual(out.map((d) => d.slug), ['b']);
});

test('filterDeals narrows by store', () => {
  const out = filterDeals(sample, { store: 'walmart' });
  assert.deepEqual(out.map((d) => d.slug), ['d']);
});

test('filterDeals narrows by minimum discount', () => {
  const out = filterDeals(sample, { minDiscount: 40 });
  assert.deepEqual(out.map((d) => d.slug), ['a', 'b']);
});

test('filterDeals narrows by verdict', () => {
  const out = filterDeals(sample, { verdict: 'routine' });
  assert.deepEqual(out.map((d) => d.slug), ['d']);
});

test('filterDeals matches a search query against name, brand, and category', () => {
  assert.deepEqual(filterDeals(sample, { q: 'buds' }).map((d) => d.slug), ['b']);
  assert.deepEqual(filterDeals(sample, { q: 'ALPHA' }).map((d) => d.slug), ['a']);
  assert.deepEqual(filterDeals(sample, { q: 'gaming' }).map((d) => d.slug), ['d']);
  assert.deepEqual(filterDeals(sample, { q: 'zzz' }).map((d) => d.slug), []);
});

test('filterDeals with no criteria returns every deal', () => {
  assert.equal(filterDeals(sample, {}).length, 4);
});

test('filterDeals can show saved deals only', () => {
  const out = filterDeals(sample, { savedOnly: true, saved: ['b', 'd'] });
  assert.deepEqual(out.map((d) => d.slug), ['b', 'd']);
});

test('saleEnds names the day each store sale ends', () => {
  assert.equal(saleEnds('best-buy'), 'Sat 28 Nov');
  assert.equal(saleEnds('walmart'), 'Sun 29 Nov');
  assert.equal(saleEnds('target'), 'Sun 29 Nov');
  assert.equal(saleEnds('amazon'), 'Mon 30 Nov');
  assert.equal(saleEnds('unknown-store'), '');
});

test('sortDeals orders by score, discount, savings, and price', () => {
  assert.deepEqual(sortDeals(sample, 'score').map((d) => d.slug), ['a', 'b', 'c', 'd']);
  assert.deepEqual(sortDeals(sample, 'discount').map((d) => d.slug), ['a', 'b', 'c', 'd']);
  assert.deepEqual(sortDeals(sample, 'savings').map((d) => d.slug), ['a', 'b', 'c', 'd']);
  assert.deepEqual(sortDeals(sample, 'price-asc').map((d) => d.slug), ['b', 'c', 'd', 'a']);
  assert.deepEqual(sortDeals(sample, 'price-desc').map((d) => d.slug), ['a', 'd', 'c', 'b']);
});
