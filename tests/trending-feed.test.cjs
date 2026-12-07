const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('async function renderFeed(');
const end = html.indexOf('function buildPost(', start);

async function renderWith(rows) {
  const calls = [];
  const box = { innerHTML: '', textContent: '' };
  const products = [{ id: 'a' }, { id: 'b' }];
  const api = {
    from(value) { calls.push(['from', value]); return this; },
    select(value) { calls.push(['select', value]); return this; },
    order(column, options) { calls.push(['order', column, options.ascending]); return this; },
    async limit(value) { calls.push(['limit', value]); return { data: rows, error: null }; }
  };
  const context = vm.createContext({
    currentFeedPosts: null, feedVersion: 0, homeTab: 2,
    POSTS_STORE: [{ text: 'not a trending product' }],
    document: { getElementById: () => box }, getAllProducts: () => products,
    getSB: () => api, buildHomeSocialCard: () => 'social',
    buildProdCard: (product) => '[' + product.id + ']', console
  });
  assert.ok(start >= 0 && end > start);
  vm.runInContext(html.slice(start, end), context);
  await context.renderFeed([]);
  return { calls, box };
}

test('Tendencias usa solo identificadores y posiciones y mantiene el orden', async () => {
  const { calls, box } = await renderWith([
    { product_id: 'b', rank: 1 }, { product_id: 'unknown', rank: 2 },
    { product_id: 'a', rank: 3 }
  ]);
  assert.deepEqual(calls, [
    ['from', 'trending_product_rank'], ['select', 'product_id,rank'],
    ['order', 'rank', true], ['limit', 30]
  ]);
  assert.equal(box.innerHTML, '<div class="pgrid-inner">[b][a]</div>');
});

test('Tendencias conserva el estado vacío cuando no hay productos', async () => {
  const { box } = await renderWith([]);
  assert.equal(box.textContent, 'Todavía no hay productos con ventas pagadas este mes.');
});
