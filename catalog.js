/* ============================================================
   JEEVA TOTE — catalog.js
   Reads products.json → builds category filter tabs
   and product cards dynamically. No products hardcoded.
   ============================================================ */

(() => {
  'use strict';

  /* ── Config ──────────────────────────────────────────────── */
  const CATALOG_URL    = 'products.json';
  const WA_NUMBER      = '919999999999';
  const GRID_ID        = 'productGrid';
  const TABS_ID        = 'filterTabs';
  const COUNT_ID       = 'productCount';
  const NO_RESULTS_ID  = 'noResults';
  const CTA_ID         = 'productsCta';
  const WA_BTN_ID      = 'waCollectionBtn';

  /* ── WA icon SVG (reused in every card) ──────────────────── */
  const WA_ICON = `<svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15
    -.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475
    -.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52
    .149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207
    -.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372
    -.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2
    5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719
    2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347
    m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374
    a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898
    a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884
    m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142
    1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335
    11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>`;

  /* ── Fallback SVG when image is missing / broken ─────────── */
  const FALLBACK_SVG = `
    <svg viewBox="0 0 300 380" xmlns="http://www.w3.org/2000/svg"
         class="product-fallback-svg" aria-hidden="true">
      <rect width="300" height="380" fill="#FBF0F3"/>
      <!-- handles -->
      <path d="M110 115 Q104 62 140 40" stroke="#E0C0CC" stroke-width="10"
            fill="none" stroke-linecap="round"/>
      <path d="M190 115 Q196 62 160 40" stroke="#E0C0CC" stroke-width="10"
            fill="none" stroke-linecap="round"/>
      <!-- bag body -->
      <rect x="75" y="110" width="150" height="195" rx="14"
            fill="#FFF8FA" stroke="#EAC4D3" stroke-width="1.5"/>
      <!-- camera icon (placeholder) -->
      <rect x="116" y="178" width="68" height="54" rx="8"
            fill="none" stroke="#EAC4D3" stroke-width="1.8"/>
      <circle cx="150" cy="205" r="16" fill="none"
              stroke="#EAC4D3" stroke-width="1.8"/>
      <circle cx="150" cy="205" r="8" fill="#EAC4D3" opacity="0.4"/>
      <circle cx="172" cy="186" r="3.5" fill="#EAC4D3"/>
      <!-- label -->
      <text x="150" y="155" text-anchor="middle"
            font-family="Georgia,serif" font-size="9"
            fill="#C090A8" opacity="0.6" letter-spacing="2">image coming soon</text>
    </svg>`;

  /* ── Helpers ─────────────────────────────────────────────── */

  /** Make a URL-safe slug from a string */
  function slugify(str) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /** Build a WhatsApp deep-link with a pre-filled message */
  function waLink(productName, category) {
    const msg = `Hi! I'm interested in the *${productName}* (${category} collection) 🛍️`;
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  /** Category → WhatsApp link for the CTA button */
  function waCollectionLink(category) {
    const msg = category === 'all'
      ? `Hi! I'd love to see your full tote collection 🛍️`
      : `Hi! I'd love to see the *${category}* collection 🛍️`;
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  /** Category label → short display name for the badge */
  function shortCategory(cat) {
    const map = {
      'Abstract Design':    'Abstract',
      'Couple Art':         'Couple Art',
      'Floral Collection':  'Floral',
      'Pet Illustrations':  'Pets',
      'Tooncore Collection':'Tooncore',
    };
    return map[cat] || cat;
  }

  /* ── Skeleton removal ────────────────────────────────────── */
  function clearSkeletons() {
    document.querySelectorAll('.skeleton-card').forEach(s => s.remove());
  }

  /* ── Build one product card ──────────────────────────────── */
  function buildCard(product, delay) {
    const { name, category, image, description } = product;
    const delayClass = delay < 4 ? ` d${delay}` : '';
    const catSlug    = slugify(category);

    // Image element with fallback
    const imgHTML = image
      ? `<img
           src="${image}"
           alt="${name}"
           loading="lazy"
           decoding="async"
           onerror="this.replaceWith(document.createRange()
             .createContextualFragment(\`${FALLBACK_SVG}\`))"
         />`
      : FALLBACK_SVG;

    return `
      <article
        class="product-card fade-up${delayClass}"
        data-category="${catSlug}"
        data-category-name="${category}"
        data-name="${name}"
        role="listitem"
      >
        <div class="product-img-wrap">
          ${imgHTML}
          <span class="product-badge">${shortCategory(category)}</span>
          <div class="product-overlay">
            <a href="${waLink(name, category)}"
               target="_blank"
               rel="noopener noreferrer"
               class="product-wa-btn"
               aria-label="Order ${name} on WhatsApp">
              ${WA_ICON} Order Now
            </a>
          </div>
        </div>
        <div class="product-info">
          <h3>${name}</h3>
          <p>${description}</p>
          <span class="product-cat-tag">${category}</span>
        </div>
      </article>`;
  }

  /* ── Build filter tab bar ────────────────────────────────── */
  function buildTabs(categories, tabsEl) {
    const allBtn = `
      <button class="filter-btn active" data-filter="all" aria-pressed="true">
        All <span class="tab-count"></span>
      </button>`;

    const catBtns = categories.map(cat =>
      `<button class="filter-btn" data-filter="${slugify(cat)}"
               data-category-name="${cat}" aria-pressed="false">
        ${cat} <span class="tab-count"></span>
       </button>`
    ).join('');

    tabsEl.innerHTML = allBtn + catBtns;
  }

  /* ── Attach filter interactivity ─────────────────────────── */
  function attachFilterLogic(tabsEl, gridEl, countEl, noResultsEl, ctaBtn, allProducts) {
    let currentFilter = 'all';

    // Update the count badge on each tab
    function updateTabCounts(activeFilter) {
      tabsEl.querySelectorAll('.filter-btn').forEach(btn => {
        const f = btn.dataset.filter;
        const span = btn.querySelector('.tab-count');
        if (!span) return;
        const n = f === 'all'
          ? allProducts.length
          : allProducts.filter(p => slugify(p.category) === f).length;
        span.textContent = `(${n})`;
      });
    }

    function showProducts(filter) {
      currentFilter = filter;
      const cards = gridEl.querySelectorAll('.product-card');
      let visible = 0;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.style.display = '';
          card.classList.remove('visible');
          visible++;
        } else {
          card.style.display = 'none';
        }
      });

      // Update count label
      const catName = filter === 'all'
        ? 'all collections'
        : tabsEl.querySelector(`[data-filter="${filter}"]`)?.dataset.categoryName || filter;
      countEl.textContent = `Showing ${visible} bag${visible !== 1 ? 's' : ''} — ${catName}`;

      // No results
      noResultsEl.hidden = visible > 0;
      gridEl.style.display = visible > 0 ? '' : 'none';

      // Update CTA WhatsApp link
      if (ctaBtn) {
        const catLabel = filter === 'all'
          ? 'all'
          : tabsEl.querySelector(`[data-filter="${filter}"]`)?.dataset.categoryName || filter;
        ctaBtn.href = waCollectionLink(catLabel);
      }

      // Re-trigger fade animations for visible cards
      requestAnimationFrame(() => {
        let i = 0;
        cards.forEach(card => {
          if (card.style.display !== 'none') {
            const delay = (i % 4) * 80;
            setTimeout(() => card.classList.add('visible'), delay);
            i++;
          }
        });
      });
    }

    tabsEl.addEventListener('click', e => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      tabsEl.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      showProducts(btn.dataset.filter);
    });

    updateTabCounts();
    showProducts('all');
  }

  /* ── Setup IntersectionObserver for newly rendered cards ─── */
  function observeCards(gridEl) {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      }),
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    gridEl.querySelectorAll('.product-card').forEach(c => io.observe(c));
  }

  /* ── Main: fetch JSON and render ─────────────────────────── */
  async function init() {
    const gridEl      = document.getElementById(GRID_ID);
    const tabsEl      = document.getElementById(TABS_ID);
    const countEl     = document.getElementById(COUNT_ID);
    const noResultsEl = document.getElementById(NO_RESULTS_ID);
    const ctaWrap     = document.getElementById(CTA_ID);
    const ctaBtn      = document.getElementById(WA_BTN_ID);

    if (!gridEl || !tabsEl) return;

    try {
      const res      = await fetch(CATALOG_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const catalog  = await res.json();
      const products = catalog.products || [];

      // Derive unique ordered categories
      const categories = [...new Set(products.map(p => p.category))];

      // Build tabs
      buildTabs(categories, tabsEl);

      // Build cards
      clearSkeletons();
      const fragment = document.createDocumentFragment();
      const temp     = document.createElement('div');
      products.forEach((product, i) => {
        temp.innerHTML = buildCard(product, i % 4);
        fragment.appendChild(temp.firstElementChild);
      });
      gridEl.appendChild(fragment);

      // Wire up filtering
      attachFilterLogic(tabsEl, gridEl, countEl, noResultsEl, ctaBtn, products);

      // Observe for scroll fade
      observeCards(gridEl);

      // Show CTA
      if (ctaWrap) {
        ctaWrap.style.opacity = '1';
        ctaWrap.style.transition = 'opacity 0.5s ease 0.3s';
      }

    } catch (err) {
      console.error('[Jeeva Catalog] Failed to load products.json:', err);
      clearSkeletons();

      // Graceful error state
      gridEl.innerHTML = `
        <div class="catalog-error">
          <span>🛍️</span>
          <p>Could not load products. Please check back soon or reach us on WhatsApp.</p>
          <a href="https://wa.me/${WA_NUMBER}" target="_blank"
             rel="noopener noreferrer" class="btn btn-primary" style="margin-top:1rem">
            ${WA_ICON} Message us on WhatsApp
          </a>
        </div>`;

      tabsEl.innerHTML = `<button class="filter-btn active" data-filter="all">All</button>`;
    }
  }

  /* ── Boot ────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
