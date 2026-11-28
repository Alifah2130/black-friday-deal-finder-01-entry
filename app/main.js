// Friday Finder app wiring: state, toolbar, hash routing, saved deals.
// The page is static; this file only reacts to the person using it.

import { DEALS, findDeal } from './deals.js';
import { filterDeals, sortDeals } from './filters.js';
import { countLine, detailHtml, gridHtml } from './render.js';

const SAVE_KEY = 'friday-finder-saved';
const results = document.getElementById('results');
const count = document.getElementById('count');

const state = {
  q: '',
  category: '',
  store: '',
  minDiscount: 0,
  verdict: '',
  sort: 'score',
  savedOnly: false,
  saved: new Set(loadSaved()),
};

function loadSaved() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((slug) => typeof slug === 'string') : [];
  } catch {
    return [];
  }
}

function storeSaved() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify([...state.saved]));
  } catch {
    // Private mode or blocked storage: saving just does not stick.
  }
}

// The toolbar lives in index.html; keep its controls in step with state.
function syncToolbar() {
  const q = document.getElementById('q');
  if (q && q.value !== state.q) q.value = state.q;
  document.querySelectorAll('[data-category]').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.category === state.category);
    chip.setAttribute('aria-pressed', String(chip.dataset.category === state.category));
  });
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.value = value;
  };
  set('store', state.store);
  set('minDiscount', String(state.minDiscount));
  set('verdict', state.verdict);
  set('sort', state.sort);
  const savedOnly = document.getElementById('savedOnly');
  if (savedOnly) savedOnly.checked = state.savedOnly;
}

function currentDeals() {
  const filtered = filterDeals(DEALS, {
    q: state.q,
    category: state.category,
    store: state.store,
    minDiscount: state.minDiscount,
    verdict: state.verdict,
    savedOnly: state.savedOnly,
    saved: [...state.saved],
  });
  return sortDeals(filtered, state.sort);
}

function renderGrid() {
  const deals = currentDeals();
  results.innerHTML = gridHtml(deals, state.saved);
  count.textContent = countLine(deals.length, DEALS.length);
  syncToolbar();
}

function renderDetail(slug) {
  const deal = findDeal(slug);
  if (!deal) {
    results.innerHTML = `<p class="empty">That deal is not on this page. <a href="#/">Back to all deals</a>.</p>`;
    count.textContent = '';
    return;
  }
  results.innerHTML = detailHtml(deal, state.saved);
  count.textContent = '';
  syncToolbar();
}

// Hash routes: "#/" is the grid, "#/deal/<slug>" is one deal, and
// "#/?category=audio" opens the grid with that filter applied.
function route() {
  const raw = window.location.hash.replace(/^#/, '');
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  if (params.has('category')) state.category = params.get('category') || '';
  if (params.has('store')) state.store = params.get('store') || '';
  if (params.has('q')) state.q = params.get('q') || '';
  const path = (pathPart || '/').replace(/^\/+/, '');
  if (path.startsWith('deal/')) {
    renderDetail(path.slice('deal/'.length));
  } else {
    renderGrid();
  }
}

document.getElementById('q').addEventListener('input', (event) => {
  state.q = event.target.value;
  renderGrid();
});

document.querySelectorAll('[data-category]').forEach((chip) => {
  chip.addEventListener('click', () => {
    state.category = chip.dataset.category;
    renderGrid();
  });
});

document.getElementById('store').addEventListener('change', (event) => {
  state.store = event.target.value;
  renderGrid();
});

document.getElementById('minDiscount').addEventListener('change', (event) => {
  state.minDiscount = Number(event.target.value);
  renderGrid();
});

document.getElementById('verdict').addEventListener('change', (event) => {
  state.verdict = event.target.value;
  renderGrid();
});

document.getElementById('sort').addEventListener('change', (event) => {
  state.sort = event.target.value;
  renderGrid();
});

document.getElementById('savedOnly').addEventListener('change', (event) => {
  state.savedOnly = event.target.checked;
  renderGrid();
});

// Save buttons are re-created on every render, so listen once on the parent.
results.addEventListener('click', (event) => {
  const button = event.target.closest('[data-save]');
  if (!button) return;
  const slug = button.dataset.save;
  if (state.saved.has(slug)) {
    state.saved.delete(slug);
  } else {
    state.saved.add(slug);
  }
  storeSaved();
  route();
});

window.addEventListener('hashchange', route);
route();
