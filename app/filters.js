// Pure deal logic for Friday Finder: no DOM, no network, no side effects.
// Every function here takes plain values and returns plain values, so the
// same file runs in the browser and under node:test without any setup.

export const VERDICTS = {
  'new-low': { label: 'New low', bonus: 20, blurb: 'The lowest price we have seen for this item.' },
  strong: { label: 'Strong price', bonus: 12, blurb: 'A big cut on a good item, though not its all-time low.' },
  routine: { label: 'Routine sale', bonus: 4, blurb: 'A real discount, but a small one for this item.' },
};

export const CATEGORIES = {
  tv: 'TVs & Streaming',
  audio: 'Audio',
  gaming: 'Gaming',
  phones: 'Phones & Wearables',
  computers: 'Computers & Tablets',
};

export const STORES = {
  'best-buy': 'Best Buy',
  walmart: 'Walmart',
  amazon: 'Amazon',
  target: 'Target',
};

export function discountPct(sale, usual) {
  if (!usual || usual <= 0 || sale >= usual) return 0;
  return Math.round(((usual - sale) / usual) * 100);
}

export function savings(sale, usual) {
  return Math.round((usual - sale) * 100) / 100;
}

// Deal score, 0 to 99: the discount percentage, plus a bonus for the
// verdict, plus up to 10 points for how many dollars the cut is worth.
// A huge percentage off a cheap item and a modest percentage off an
// expensive one can both score well; a small cut on a new item cannot.
export function dealScore(deal) {
  const pct = discountPct(deal.sale, deal.usual);
  const verdict = VERDICTS[deal.verdict] ?? { bonus: 0 };
  const cashBonus = Math.min(10, Math.floor(savings(deal.sale, deal.usual) / 200));
  return Math.min(99, pct + verdict.bonus + cashBonus);
}

export function formatPrice(value) {
  const cents = Math.round(value * 100);
  const dollars = Math.floor(cents / 100);
  const rem = cents % 100;
  const grouped = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return rem === 0 ? `$${grouped}` : `$${grouped}.${String(rem).padStart(2, '0')}`;
}

export function verdictLabel(verdict) {
  return (VERDICTS[verdict] && VERDICTS[verdict].label) || verdict;
}

function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    deal.name,
    deal.brand,
    deal.category,
    CATEGORIES[deal.category] || '',
    deal.store,
    STORES[deal.store] || '',
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

export function filterDeals(deals, criteria = {}) {
  const { q = '', category = '', store = '', minDiscount = 0, verdict = '', savedOnly = false, saved = [] } = criteria;
  const savedSet = new Set(saved);
  return deals.filter((deal) => {
    if (category && deal.category !== category) return false;
    if (store && deal.store !== store) return false;
    if (verdict && deal.verdict !== verdict) return false;
    if (minDiscount && discountPct(deal.sale, deal.usual) < minDiscount) return false;
    if (savedOnly && !savedSet.has(deal.slug)) return false;
    if (!matchesQuery(deal, q)) return false;
    return true;
  });
}

const SORTERS = {
  score: (a, b) => dealScore(b) - dealScore(a),
  discount: (a, b) => discountPct(b.sale, b.usual) - discountPct(a.sale, a.usual),
  savings: (a, b) => savings(b.sale, b.usual) - savings(a.sale, a.usual),
  'price-asc': (a, b) => a.sale - b.sale,
  'price-desc': (a, b) => b.sale - a.sale,
};

export function sortDeals(deals, key = 'score') {
  const sort = SORTERS[key] || SORTERS.score;
  return [...deals].sort((a, b) => sort(a, b) || (a.slug < b.slug ? -1 : 1));
}

// When each store's Black Friday sale ends, as published in The
// Shortcut's Black Friday roundup on 28 Nov 2026: Best Buy's doorbusters
// end Saturday 28 Nov, Walmart's and Target's sales end Sunday 29 Nov,
// and Amazon's sale runs through Cyber Monday, 30 Nov.
export const SALE_ENDS = {
  'best-buy': 'Sat 28 Nov',
  walmart: 'Sun 29 Nov',
  amazon: 'Mon 30 Nov',
  target: 'Sun 29 Nov',
};

export function saleEnds(store) {
  return SALE_ENDS[store] || '';
}
