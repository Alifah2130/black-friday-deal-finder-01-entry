// Friday Finder views: plain string builders, no DOM access here.
// main.js owns the DOM; these functions only turn a deal into HTML.

import { CATEGORIES, STORES, dealScore, discountPct, formatPrice, saleEnds, savings, verdictLabel, VERDICTS } from './filters.js';

export function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function verdictClass(verdict) {
  return `verdict verdict-${verdict}`;
}

function saveButton(deal, saved) {
  const on = saved.has(deal.slug);
  return `<button type="button" class="save${on ? ' saved' : ''}" data-save="${esc(deal.slug)}" aria-pressed="${on}">${on ? 'Saved' : 'Save'}</button>`;
}

export function cardHtml(deal, saved) {
  const pct = discountPct(deal.sale, deal.usual);
  const save = savings(deal.sale, deal.usual);
  const score = dealScore(deal);
  return `<article class="card" data-slug="${esc(deal.slug)}">
  <div class="card-top"><span class="store">${esc(STORES[deal.store] || deal.store)}</span><span class="${verdictClass(deal.verdict)}">${esc(verdictLabel(deal.verdict))}</span></div>
  <h3><a href="#/deal/${esc(deal.slug)}">${esc(deal.name)}</a></h3>
  <p class="meta">${esc(deal.brand)} &middot; ${esc(CATEGORIES[deal.category] || deal.category)}</p>
  <p class="price"><strong>${formatPrice(deal.sale)}</strong> <s>${formatPrice(deal.usual)}</s> <span class="off">-${pct}%</span></p>
  <p class="save-line">You save ${formatPrice(save)} &middot; Deal score ${score}/99 &middot; <span class="ends">Sale ends ${esc(saleEnds(deal.store))}</span></p>
  <div class="score-bar" aria-hidden="true"><span style="width:${score}%"></span></div>
  <div class="card-actions">
    <a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(STORES[deal.store] || deal.store)}</a>
    ${saveButton(deal, saved)}
    <a class="details" href="#/deal/${esc(deal.slug)}">Details</a>
  </div>
</article>`;
}

function compareTable(deal) {
  const rows = [{ store: deal.store, price: deal.sale, url: deal.url }].concat(
    (deal.also || []).map((row) => ({ store: row.store, price: row.price, url: null })),
  );
  rows.sort((a, b) => a.price - b.price);
  const lowest = rows[0].price;
  const body = rows
    .map((row) => {
      const tag = row.price === lowest ? ' <span class="lowest">Lowest</span>' : '';
      const link = row.url
        ? `<a href="${esc(row.url)}" target="_blank" rel="noopener">View</a>`
        : '<span class="muted">Price checked 28 Nov</span>';
      return `<tr><td>${esc(STORES[row.store] || row.store)}${tag}</td><td>${formatPrice(row.price)}</td><td>${formatPrice(savings(row.price, deal.usual))}</td><td>${link}</td></tr>`;
    })
    .join('\n');
  return `<table class="compare">
  <thead><tr><th>Store</th><th>Price</th><th>You save</th><th></th></tr></thead>
  <tbody>${body}</tbody>
</table>`;
}

export function detailHtml(deal, saved) {
  const pct = discountPct(deal.sale, deal.usual);
  const save = savings(deal.sale, deal.usual);
  const score = dealScore(deal);
  const blurb = (VERDICTS[deal.verdict] && VERDICTS[deal.verdict].blurb) || '';
  const compare = deal.also && deal.also.length > 0
    ? `<h3>Price at other stores</h3>${compareTable(deal)}`
    : `<h3>Price at other stores</h3><p class="muted">Only one store checked for this item so far.</p>`;
  return `<section class="detail">
  <a class="back" href="#/">&larr; All deals</a>
  <h2>${esc(deal.name)}</h2>
  <p class="meta">${esc(deal.brand)} &middot; ${esc(CATEGORIES[deal.category] || deal.category)} &middot; ${esc(STORES[deal.store] || deal.store)}</p>
  <p class="price big"><strong>${formatPrice(deal.sale)}</strong> <s>${formatPrice(deal.usual)}</s> <span class="off">-${pct}%</span></p>
  <p class="save-line">You save ${formatPrice(save)} &middot; Deal score ${score}/99 &middot; <span class="ends">Sale ends ${esc(saleEnds(deal.store))}</span></p>
  <div class="score-bar" aria-hidden="true"><span style="width:${score}%"></span></div>
  <p class="verdict-line"><span class="${verdictClass(deal.verdict)}">${esc(verdictLabel(deal.verdict))}</span> ${esc(blurb)}</p>
  <p class="note">${esc(deal.note)}</p>
  ${compare}
  <p class="checked">Checked ${esc(deal.checked)} &middot; Source: ${esc(deal.source)}. Prices move fast on Black Friday weekend; the store page is the final word.</p>
  <div class="card-actions">
    <a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(STORES[deal.store] || deal.store)}</a>
    ${saveButton(deal, saved)}
  </div>
</section>`;
}

export function gridHtml(deals, saved) {
  if (deals.length === 0) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return deals.map((deal) => cardHtml(deal, saved)).join('\n');
}

export function countLine(shown, total) {
  return shown === total ? `${total} deals` : `Showing ${shown} of ${total} deals`;
}
