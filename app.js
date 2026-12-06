/**
 * Aroma Hub — Dark Editorial Interactive Storefront Logic
 * Custom cursor, Apple/Maserati film showcase, bestsellers-first sorting,
 * card Add-to-Cart, and interactive multi-slide bottle/video modal gallery.
 */
(() => {
  "use strict";

  const PRODUCTS = window.AROMA_PRODUCTS || [];
  const BRAND = window.AROMA_BRAND || {};
  const BATCH_SIZE = 24;

  const CATEGORY_TITLES = {
    All: "Home — All Fragrances & Attars",
    Attar: "Pure Concentrated Attars",
    "Women's Fragrance": "Women's Fragrance",
    "Men's Fragrance": "Men's Fragrance",
    "Unisex Fragrance": "Unisex Fragrance",
    "Car Fragrance": "Car Diffusers"
  };

  // App State
  const state = {
    category: "All",
    search: "",
    sort: "featured",
    sizes: new Set(),
    scents: new Set(),
    prices: new Set(),
    occasions: new Set(),
    badges: new Set(),
    visibleCount: BATCH_SIZE,
    filtersVisible: true,
    wishlist: loadStorage("aromahub_wish_v1", []),
    bag: loadStorage("aromahub_bag_v1", []),
    activeModalProduct: null,
    modalSlides: [],
    modalSlideIdx: 0,
    modalQty: 1,
    modalOption: null,
    cinemaPausedByUser: false
  };

  // DOM References
  const els = {
    cursor: document.getElementById("custom-cursor"),
    cursorDot: document.querySelector(".cursor-dot"),
    cursorRing: document.querySelector(".cursor-ring"),
    cursorLabel: document.querySelector(".cursor-label"),

    cinemaVideo: document.getElementById("cinema-video"),
    themeSwatches: document.querySelectorAll(".theme-swatch"),
    activeThemeName: document.getElementById("active-theme-name"),

    searchInput: document.getElementById("search-input"),
    searchClear: document.getElementById("search-clear"),

    navLinks: document.querySelectorAll("[data-nav-cat]"),
    quickCatLinks: document.querySelectorAll(".quick-cat-link"),
    mobileCatPills: document.querySelectorAll(".cat-pill"),

    collectionHeading: document.getElementById("collection-heading"),
    collectionCount: document.getElementById("collection-count"),

    storefrontShell: document.getElementById("storefront-shell"),
    filterSidebar: document.getElementById("filter-sidebar"),
    toggleFiltersBtn: document.getElementById("toggle-filters-btn"),
    toggleFiltersLabel: document.getElementById("toggle-filters-label"),
    collapseSidebarBtn: document.getElementById("collapse-sidebar-btn"),

    sortDropdown: document.getElementById("sort-dropdown"),
    sortToggleBtn: document.getElementById("sort-toggle-btn"),
    sortLabel: document.getElementById("sort-label"),
    sortMenu: document.getElementById("sort-menu"),
    sortOptions: document.querySelectorAll(".sort-option"),

    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),
    activeFilterSummary: document.getElementById("active-filter-summary"),
    activeTagsBar: document.getElementById("active-tags-bar"),

    productGrid: document.getElementById("product-grid"),
    emptyState: document.getElementById("empty-state"),
    paginationBar: document.getElementById("pagination-bar"),
    paginationStatus: document.getElementById("pagination-status"),
    paginationFill: document.getElementById("pagination-progress-fill"),
    loadMoreBtn: document.getElementById("load-more-btn"),

    mobileFilterOpen: document.getElementById("mobile-filter-open"),
    mobileFilterClose: document.getElementById("mobile-filter-close"),
    mobileFilterApply: document.getElementById("mobile-filter-apply"),
    mobileFilterScrim: document.getElementById("mobile-filter-scrim"),
    mobileFilterBadge: document.getElementById("mobile-filter-badge"),

    mobileMenuToggle: document.getElementById("mobile-menu-toggle"),
    mobileNavBackdrop: document.getElementById("mobile-nav-backdrop"),
    mobileNavClose: document.getElementById("mobile-nav-close"),
    mobileEventsLink: document.getElementById("mobile-events-link"),
    mobileContactLink: document.getElementById("mobile-contact-link"),

    wishlistToggle: document.getElementById("wishlist-toggle"),
    wishlistCount: document.getElementById("wishlist-count"),
    wishlistBackdrop: document.getElementById("wishlist-backdrop"),
    wishlistCloseBtn: document.getElementById("wishlist-close-btn"),
    wishlistItemsList: document.getElementById("wishlist-items-list"),
    drawerWishCount: document.getElementById("drawer-wish-count"),

    bagToggle: document.getElementById("bag-toggle"),
    bagCount: document.getElementById("bag-count"),
    bagBackdrop: document.getElementById("bag-backdrop"),
    bagCloseBtn: document.getElementById("bag-close-btn"),
    bagItemsList: document.getElementById("bag-items-list"),
    bagFooter: document.getElementById("bag-footer"),
    drawerBagCount: document.getElementById("drawer-bag-count"),
    bagSubtotal: document.getElementById("bag-subtotal"),
    shippingMsg: document.getElementById("shipping-msg"),
    shippingFill: document.getElementById("shipping-fill"),
    whatsappCheckoutBtn: document.getElementById("whatsapp-checkout-btn"),
    emailCheckoutBtn: document.getElementById("email-checkout-btn"),
    applePayBtn: document.getElementById("apple-pay-btn"),
    applePayBackdrop: document.getElementById("apple-pay-backdrop"),
    applePayCloseBtn: document.getElementById("apple-pay-close-btn"),
    applePayFormView: document.getElementById("apple-pay-form-view"),
    applePayItems: document.getElementById("apple-pay-items"),
    applePayShipping: document.getElementById("apple-pay-shipping"),
    applePayTotal: document.getElementById("apple-pay-total"),
    applePayConfirmBtn: document.getElementById("apple-pay-confirm-btn"),
    applePayReceipt: document.getElementById("apple-pay-receipt"),
    applePayRef: document.getElementById("apple-pay-ref"),
    applePayDoneBtn: document.getElementById("apple-pay-done-btn"),

    productModalBackdrop: document.getElementById("product-modal-backdrop"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalStage: document.getElementById("modal-stage"),
    modalImg: document.getElementById("modal-img"),
    modalNotesOverlay: document.getElementById("modal-notes-overlay"),
    modalSlideCaption: document.getElementById("modal-slide-caption"),
    modalPrevBtn: document.getElementById("modal-prev-btn"),
    modalNextBtn: document.getElementById("modal-next-btn"),

    modalBadge: document.getElementById("modal-badge"),
    modalTitle: document.getElementById("modal-title"),
    modalSubtitle: document.getElementById("modal-subtitle"),
    modalPrice: document.getElementById("modal-price"),
    modalInspiration: document.getElementById("modal-inspiration"),
    modalInspValue: document.getElementById("modal-insp-value"),
    modalDesc: document.getElementById("modal-desc"),
    modalOptionsWrap: document.getElementById("modal-options-wrap"),
    modalOptionsGrid: document.getElementById("modal-options-grid"),
    modalSize: document.getElementById("modal-size"),
    modalFamilies: document.getElementById("modal-families"),
    modalLongevity: document.getElementById("modal-longevity"),
    modalQtyMinus: document.getElementById("modal-qty-minus"),
    modalQtyPlus: document.getElementById("modal-qty-plus"),
    modalQtyVal: document.getElementById("modal-qty-val"),
    modalAddBtn: document.getElementById("modal-add-btn"),
    modalWishBtn: document.getElementById("modal-wish-btn"),

    inquiryModalBackdrop: document.getElementById("inquiry-modal-backdrop"),
    inquiryCloseBtn: document.getElementById("inquiry-close-btn"),
    openEventModalBtn: document.getElementById("open-event-modal-btn"),
    openContactBtn: document.getElementById("open-contact-btn"),
    footerContactBtn: document.getElementById("footer-contact-btn"),
    inquiryForm: document.getElementById("inquiry-form"),
    inquirySuccess: document.getElementById("inquiry-success"),
    eventCards: document.querySelectorAll(".event-card"),
    nozzleSteps: document.querySelectorAll(".nozzle-step"),
    nozzleVisualFrame: document.getElementById("nozzle-visual-frame"),
    nozzleVisualImg: document.getElementById("nozzle-visual-img"),
    nozzleVisualTag: document.getElementById("nozzle-visual-tag"),
    nozzleVisualText: document.getElementById("nozzle-visual-text"),
    toggleMachineVideoBtn: document.getElementById("toggle-machine-video-btn"),
    closeMachineVideoBtn: document.getElementById("close-machine-video-btn"),
    machineDemoFrame: document.getElementById("machine-demo-frame"),
    machineYoutubeIframe: document.getElementById("machine-youtube-iframe"),

    toast: document.getElementById("toast")
  };

  /* ========================================================================
     Storage & Formatting Helpers
     ======================================================================== */

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatPrice(amount) {
    return `${BRAND.currency || "CA$"}${Number(amount).toFixed(2)}`;
  }

  let toastTimer = null;
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
     Custom Interactive Cursor & Product Card Spotlight
     ======================================================================== */

  function initCustomCursor() {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktopWidth = window.innerWidth > 960;
    if (!finePointer || reducedMotion || !isDesktopWidth || !els.cursor) return;

    document.body.classList.add("has-custom-cursor");

    window.addEventListener(
      "touchstart",
      () => {
        document.body.classList.remove("has-custom-cursor");
        els.cursor.classList.remove("is-visible");
      },
      { once: true, passive: true }
    );

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;

    const lerp = (a, b, n) => a + (b - a) * n;

    function tick() {
      ringX = lerp(ringX, targetX, 0.22);
      ringY = lerp(ringY, targetY, 0.22);
      els.cursorDot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      els.cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    document.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = targetX;
        ringY = targetY;
        els.cursor.classList.add("is-visible");
      }

      const media = e.target.closest(".product-media");
      if (media) {
        const rect = media.getBoundingClientRect();
        media.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        media.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }

      updateCursorState(e.target);
    });

    document.addEventListener("mouseleave", () => {
      visible = false;
      els.cursor.classList.remove("is-visible");
    });

    document.addEventListener("mousedown", () => {
      els.cursor.classList.add("is-pressed");
    });

    document.addEventListener("mouseup", () => {
      els.cursor.classList.remove("is-pressed");
    });
  }

  function updateCursorState(target) {
    if (!target || !els.cursor) return;

    const onLightStudio = Boolean(
      target.closest(".product-media") ||
      target.closest(".modal-media-col") ||
      target.closest(".drawer-item-img") ||
      target.closest(".btn-light")
    );
    els.cursor.classList.toggle("is-light-surface", onLightStudio);

    const isInteractiveChild = target.closest(
      'button, a, input, select, textarea, label, [data-cursor="interactive"]'
    );
    const productMedia = target.closest(".product-media");

    if (productMedia && !isInteractiveChild) {
      els.cursor.classList.add("is-product");
      els.cursor.classList.remove("is-interactive");
      els.cursorLabel.textContent = "View";
    } else if (isInteractiveChild || target.closest(".product-card")) {
      els.cursor.classList.remove("is-product");
      els.cursor.classList.add("is-interactive");
      els.cursorLabel.textContent = "";
    } else {
      els.cursor.classList.remove("is-product", "is-interactive");
      els.cursorLabel.textContent = "";
    }
  }

  /* ========================================================================
     Continuous Campaign Video Hero (Always Playing, Static Frame on Scroll)
     ======================================================================== */

  function initCinemaShowcase() {
    if (!els.cinemaVideo) return;
    els.cinemaVideo.play().catch(() => {});
  }

  /* ========================================================================
     UI Color Palette Switcher (Obsidian Dark Default)
     ======================================================================== */

  function applyTheme(themeId) {
    const swatches = Array.from(els.themeSwatches || []);
    const target = swatches.find((s) => s.dataset.themeId === themeId) || swatches[0];
    if (!target) return;

    const id = target.dataset.themeId;
    const tone = target.dataset.themeTone || "dark";
    const name = target.dataset.themeName || id;

    document.documentElement.setAttribute("data-theme", id);
    document.documentElement.setAttribute("data-theme-tone", tone);

    swatches.forEach((s) => s.classList.toggle("is-active", s.dataset.themeId === id));
    if (els.activeThemeName) els.activeThemeName.textContent = name;
    saveStorage("aromahub_ui_theme_v1", id);
  }

  function initThemeSwitcher() {
    const saved = loadStorage("aromahub_ui_theme_v1", "obsidian");
    applyTheme(saved);
    (els.themeSwatches || []).forEach((swatch) => {
      swatch.addEventListener("click", () => applyTheme(swatch.dataset.themeId));
    });
  }

  function initScrollHeader() {
    let lastY = window.scrollY;
    const threshold = 90;

    window.addEventListener(
      "scroll",
      () => {
        const currentY = window.scrollY;
        if (currentY <= threshold) {
          document.body.classList.remove("is-scrolled-down", "is-scrolled-up");
        } else if (currentY > lastY + 6) {
          document.body.classList.add("is-scrolled-down");
          document.body.classList.remove("is-scrolled-up");
        } else if (currentY < lastY - 6) {
          document.body.classList.remove("is-scrolled-down");
          document.body.classList.add("is-scrolled-up");
        }
        lastY = currentY;
      },
      { passive: true }
    );
  }

  /* ========================================================================
     Filtering, Searching & Bestsellers-First Sorting
     ======================================================================== */

  function getFilteredProducts() {
    const query = state.search.trim().toLowerCase();

    const filtered = PRODUCTS.filter((item) => {
      if (state.category !== "All" && !item.categories.includes(state.category)) {
        return false;
      }

      if (query) {
        const haystack = [
          item.name,
          item.primaryCategory,
          item.inspiration || "",
          item.description,
          item.scentFamilies.join(" "),
          item.categories.join(" ")
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (state.sizes.size > 0 && !state.sizes.has(item.size)) {
        return false;
      }

      if (state.scents.size > 0) {
        const matchesScent = item.scentFamilies.some((f) => state.scents.has(f));
        if (!matchesScent) return false;
      }

      if (state.prices.size > 0) {
        const matchesPrice = Array.from(state.prices).some((bucket) => {
          if (bucket === "under-20") return item.price < 20;
          if (bucket === "20-55") return item.price >= 20 && item.price < 55;
          if (bucket === "55-plus") return item.price >= 55;
          return true;
        });
        if (!matchesPrice) return false;
      }

      if (state.occasions.size > 0) {
        const matchesOcc = item.occasions.some((o) => state.occasions.has(o));
        if (!matchesOcc) return false;
      }

      if (state.badges.size > 0 && !state.badges.has(item.badge)) {
        return false;
      }

      return true;
    });

    const isAttar = (p) => p.categories.includes("Attar");
    const isCarDiffuser = (p) => p.categories.includes("Car Fragrance");
    const groupRank = (p) => (isAttar(p) ? 0 : isCarDiffuser(p) ? 1 : 2);

    const sorted = [...filtered];
    switch (state.sort) {
      case "newest":
        sorted.sort((a, b) => {
          const gDiff = groupRank(b) - groupRank(a);
          if (gDiff !== 0) return gDiff;
          const aNew = a.badge === "New Arrival" ? 1 : 0;
          const bNew = b.badge === "New Arrival" ? 1 : 0;
          return bNew - aNew || a.id - b.id;
        });
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price || a.id - b.id);
        break;
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price || a.id - b.id);
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        // Bottles first (50ml EDPs -> Car Diffuser), then Attars last; Bestsellers lead within each group
        sorted.sort((a, b) => {
          const gDiff = groupRank(b) - groupRank(a);
          if (gDiff !== 0) return gDiff;
          const weight = (p) =>
            p.badge === "Bestseller"
              ? 4
              : p.badge === "Unisex Icon"
                ? 3
                : p.badge === "New Arrival"
                  ? 2
                  : p.badge === "Car Essential"
                    ? 1
                    : 0;
          return weight(b) - weight(a) || a.id - b.id;
        });
        break;
    }

    return sorted;
  }

  function countActiveFilters() {
    return (
      state.sizes.size +
      state.scents.size +
      state.prices.size +
      state.occasions.size +
      state.badges.size +
      (state.search.trim() ? 1 : 0)
    );
  }

  function renderCatalog() {
    const allMatches = getFilteredProducts();
    const total = allMatches.length;
    const isFiltering = countActiveFilters() > 0 || state.category !== "All";
    const itemsToShow = isFiltering ? allMatches : allMatches.slice(0, state.visibleCount);

    els.collectionHeading.textContent = CATEGORY_TITLES[state.category] || "All Fragrances & Attars";
    els.collectionCount.textContent = `(${total})`;

    const activeCount = countActiveFilters();
    els.resetFiltersBtn.disabled = activeCount === 0 && state.category === "All";
    els.activeFilterSummary.textContent = activeCount > 0 ? `${activeCount} active` : "";
    els.mobileFilterBadge.textContent = activeCount;
    els.mobileFilterBadge.hidden = activeCount === 0;
    els.mobileFilterApply.textContent = `Show ${total} Result${total === 1 ? "" : "s"}`;

    renderActiveFilterTags();

    if (total === 0) {
      els.productGrid.innerHTML = "";
      els.emptyState.hidden = false;
      els.paginationBar.hidden = true;
      return;
    }

    els.emptyState.hidden = true;
    els.productGrid.innerHTML = itemsToShow.map(createProductCardHTML).join("");

    if (!isFiltering && total > itemsToShow.length) {
      els.paginationBar.hidden = false;
      const pct = Math.round((itemsToShow.length / total) * 100);
      els.paginationStatus.textContent = `Showing ${itemsToShow.length} of ${total} fragrances`;
      els.paginationFill.style.width = `${pct}%`;
      const remaining = total - itemsToShow.length;
      els.loadMoreBtn.textContent = `Load More (${Math.min(BATCH_SIZE, remaining)} more)`;
    } else {
      els.paginationBar.hidden = true;
    }
  }

  function getProductBagQty(productId) {
    return state.bag.reduce((sum, entry) => (entry.id === productId ? sum + entry.qty : sum), 0);
  }

  function renderCardCartRowInner(productId) {
    const bagQty = getProductBagQty(productId);
    if (bagQty <= 0) {
      return `
        <button type="button" class="card-add-btn" data-action="quick-add" data-cursor="interactive">
          Add to Cart
        </button>
      `;
    }

    return `
      <div class="card-qty-control" aria-label="Cart quantity">
        <button type="button" class="card-qty-btn" data-action="card-qty-dec" aria-label="Decrease quantity" data-cursor="interactive">&minus;</button>
        <span class="card-qty-val">${bagQty}</span>
        <button type="button" class="card-qty-btn" data-action="card-qty-inc" aria-label="Increase quantity" data-cursor="interactive">+</button>
      </div>
      <button type="button" class="card-add-btn is-added" data-action="open-bag" data-cursor="interactive">
        Added (${bagQty}) \u2713
      </button>
    `;
  }

  function syncCardCartControls() {
    if (!els.productGrid) return;
    els.productGrid.querySelectorAll(".product-card").forEach((card) => {
      const id = Number(card.dataset.productId);
      const row = card.querySelector(".card-cart-row");
      if (!row) return;
      const isAdded = getProductBagQty(id) > 0;
      row.classList.toggle("is-in-cart", isAdded);
      row.innerHTML = renderCardCartRowInner(id);
    });
  }

  function createProductCardHTML(item) {
    const isSaved = state.wishlist.includes(item.id);
    const cornerBadgeHTML =
      item.badge === "Bestseller"
        ? `<span class="card-corner-badge">Bestseller</span>`
        : "";

    const bottleStyle = item.bottleScale ? ` style="--img-scale: ${item.bottleScale};"` : "";

    const topMetaHTML = item.inspiration
      ? `<div class="product-inspired" title="Inspiration: ${escapeHTML(item.inspiration)}"><span class="inspired-prefix">Inspiration:</span><span class="inspired-highlight">${escapeHTML(item.inspiration)}</span></div>`
      : `<p class="product-minimal-tag">${escapeHTML(item.size)} · ${item.categories.includes("Attar") ? "Pure Concentrated Oil" : "Signature Blend"}</p>`;

    const isAdded = getProductBagQty(item.id) > 0;

    return `
      <article class="product-card" data-product-id="${item.id}" tabindex="0">
        <div class="product-media" data-action="quick-view">
          <div class="product-spotlight" aria-hidden="true"></div>
          ${cornerBadgeHTML}
          <img
            src="${item.image}"
            alt="${escapeHTML(item.name)}${item.inspiration ? ` — Inspiration: ${escapeHTML(item.inspiration)}` : ""}"
            class="product-img"${bottleStyle}
            loading="lazy"
          />
          <button
            type="button"
            class="card-wish-btn ${isSaved ? "is-saved" : ""}"
            data-action="toggle-wish"
            aria-label="${isSaved ? "Remove from wishlist" : "Save to wishlist"}"
            aria-pressed="${isSaved}"
          >
            <svg viewBox="0 0 24 24" stroke-width="1.75" aria-hidden="true">
              <path d="M12 20.4s-7.5-4.7-9.6-9.1C.8 7.9 2.7 4.2 6.4 4.2c2.1 0 3.9 1.1 5.6 3.1 1.7-2 3.5-3.1 5.6-3.1 3.7 0 5.6 3.7 4 7.1-2.1 4.4-9.6 9.1-9.6 9.1z" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
        <div class="product-meta">
          <div class="product-info-click" data-action="quick-view">
            ${topMetaHTML}
            <div class="card-head-row">
              <h3 class="product-title">${escapeHTML(item.name)}</h3>
              <p class="product-price">${formatPrice(item.price)}</p>
            </div>
          </div>
          <div class="card-cart-row ${isAdded ? "is-in-cart" : ""}">
            ${renderCardCartRowInner(item.id)}
          </div>
        </div>
      </article>
    `;
  }

  function renderActiveFilterTags() {
    const tags = [];
    if (state.search.trim()) {
      tags.push({ type: "search", value: state.search.trim(), label: `Search: "${state.search.trim()}"` });
    }
    state.sizes.forEach((v) => tags.push({ type: "size", value: v, label: v }));
    state.scents.forEach((v) => tags.push({ type: "scent", value: v, label: v }));
    state.prices.forEach((v) => {
      const map = { "under-20": "Under CA$20", "20-55": "CA$20 – CA$54.99", "55-plus": "CA$55+" };
      tags.push({ type: "price", value: v, label: map[v] || v });
    });
    state.occasions.forEach((v) => tags.push({ type: "occasion", value: v, label: v }));
    state.badges.forEach((v) => tags.push({ type: "badge", value: v, label: v }));

    if (tags.length === 0) {
      els.activeTagsBar.hidden = true;
      els.activeTagsBar.innerHTML = "";
      return;
    }

    els.activeTagsBar.hidden = false;
    els.activeTagsBar.innerHTML = tags
      .map(
        (t) =>
          `<button type="button" class="active-tag-chip" data-remove-type="${t.type}" data-remove-val="${escapeHTML(t.value)}" data-cursor="interactive">
            <span>${escapeHTML(t.label)}</span>
            <span aria-hidden="true">&times;</span>
          </button>`
      )
      .join("");
  }

  /* ========================================================================
     Category, Facet & Reset Synchronization
     ======================================================================== */

  function setCategory(cat) {
    state.category = cat;
    state.visibleCount = BATCH_SIZE;

    els.navLinks.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.navCat === cat);
    });
    els.quickCatLinks.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.cat === cat);
    });
    els.mobileCatPills.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.cat === cat);
    });

    renderCatalog();
  }

  function resetAllFilters() {
    state.category = "All";
    state.search = "";
    state.sizes.clear();
    state.scents.clear();
    state.prices.clear();
    state.occasions.clear();
    state.badges.clear();
    state.visibleCount = BATCH_SIZE;

    els.searchInput.value = "";
    els.searchClear.hidden = true;

    document.querySelectorAll(".size-chip.is-active, .swatch-filter-btn.is-active").forEach((el) => {
      el.classList.remove("is-active");
    });
    document.querySelectorAll('.check-item input[type="checkbox"]').forEach((cb) => {
      cb.checked = false;
    });

    setCategory("All");
  }

  /* ========================================================================
     Compact Side-by-Side Quick View Modal
     ======================================================================== */

  function renderModalSlide(idx) {
    const slides = state.modalSlides;
    if (!slides.length) return;
    state.modalSlideIdx = (idx + slides.length) % slides.length;
    const activeSlide = slides[state.modalSlideIdx];
    const src = typeof activeSlide === "string" ? activeSlide : activeSlide.src;
    const isNotes = typeof activeSlide === "object" && Boolean(activeSlide.isNotes);
    const notesList = typeof activeSlide === "object" && Array.isArray(activeSlide.notesList) ? activeSlide.notesList : [];

    els.modalImg.src = src;
    els.modalImg.alt = state.activeModalProduct
      ? isNotes
        ? `${state.activeModalProduct.name} fragrance notes`
        : `${state.activeModalProduct.name} bottle`
      : "";
    els.modalImg.classList.toggle("is-notes-slide", isNotes);

    if (els.modalNotesOverlay) {
      if (isNotes && notesList.length > 0) {
        els.modalNotesOverlay.innerHTML =
          `<span class="notes-overlay-eyebrow">Notes</span>` +
          notesList.map((n) => `<span class="notes-overlay-line">${escapeHTML(n)}</span>`).join("");
        els.modalNotesOverlay.hidden = false;
      } else {
        els.modalNotesOverlay.hidden = true;
        els.modalNotesOverlay.innerHTML = "";
      }
    }

    if (els.modalSlideCaption) {
      if (slides.length > 1) {
        els.modalSlideCaption.textContent = `${state.modalSlideIdx + 1} / ${slides.length}`;
        els.modalSlideCaption.hidden = false;
      } else {
        els.modalSlideCaption.hidden = true;
      }
    }
  }

  function initModalStageInteractions() {
    if (!els.modalStage) return;

    els.modalStage.addEventListener("mousemove", (e) => {
      if (els.modalImg.classList.contains("is-notes-slide")) {
        els.modalImg.style.transform = "";
        return;
      }
      const rect = els.modalStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const rotY = (nx - 0.5) * 14;
      const rotX = (0.5 - ny) * 12;
      els.modalImg.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(1.04)`;
    });

    els.modalStage.addEventListener("mouseleave", () => {
      els.modalImg.style.transform = "";
    });

    els.modalPrevBtn.addEventListener("click", () => renderModalSlide(state.modalSlideIdx - 1));
    els.modalNextBtn.addEventListener("click", () => renderModalSlide(state.modalSlideIdx + 1));
  }

  function openProductModal(productId) {
    const item = PRODUCTS.find((p) => p.id === productId);
    if (!item) return;

    state.activeModalProduct = item;
    state.modalQty = 1;
    state.modalOption = item.options ? item.options[0] : null;
    if (Array.isArray(item.gallery) && item.gallery.length > 1) {
      state.modalSlides = item.gallery.map((src) => ({
        src,
        isNotes: false,
        notesList: []
      }));
    } else if (item.notesImage) {
      const notesList = (item.notesLabel || item.scentFamilies.join(" · "))
        .split("·")
        .map((s) => s.trim())
        .filter(Boolean);
      state.modalSlides = [
        {
          src: item.image,
          isNotes: false,
          notesList: []
        },
        {
          src: item.notesImage,
          isNotes: true,
          notesList
        }
      ];
    } else {
      state.modalSlides = [{ src: item.image, isNotes: false, notesList: [] }];
    }

    const hasMultiple = state.modalSlides.length > 1;
    els.modalPrevBtn.hidden = !hasMultiple;
    els.modalNextBtn.hidden = !hasMultiple;
    renderModalSlide(0);

    els.modalTitle.textContent = item.name;
    els.modalSubtitle.textContent = item.primaryCategory;
    els.modalPrice.textContent = formatPrice(item.price);
    els.modalDesc.textContent = item.description;
    els.modalSize.textContent = item.size;
    els.modalFamilies.textContent = item.scentFamilies.join(", ");
    els.modalLongevity.textContent =
      item.size === "12ml" ? "10–12 hrs (Extrait Oil)" : item.size === "Diffuser" ? "30–45 days" : "8–10 hrs (EDP)";

    if (item.badge) {
      els.modalBadge.textContent = item.badge;
      els.modalBadge.hidden = false;
    } else {
      els.modalBadge.hidden = true;
    }

    if (item.inspiration) {
      els.modalInspValue.textContent = item.inspiration;
      els.modalInspiration.hidden = false;
    } else {
      els.modalInspiration.hidden = true;
    }

    if (item.options && item.options.length > 0) {
      els.modalOptionsWrap.hidden = false;
      els.modalOptionsGrid.innerHTML = item.options
        .map(
          (opt, idx) =>
            `<button type="button" class="modal-option-pill ${idx === 0 ? "is-selected" : ""}" data-opt="${escapeHTML(opt)}" data-cursor="interactive">${escapeHTML(opt)}</button>`
        )
        .join("");
    } else {
      els.modalOptionsWrap.hidden = true;
      els.modalOptionsGrid.innerHTML = "";
    }

    updateModalActionLabels();
    els.productModalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProductModal() {
    els.productModalBackdrop.hidden = true;
    state.activeModalProduct = null;
    document.body.style.overflow = "";
  }

  function updateModalActionLabels() {
    const item = state.activeModalProduct;
    if (!item) return;
    els.modalQtyVal.textContent = String(state.modalQty);
    els.modalAddBtn.textContent = state.modalQty > 1 ? `Add ${state.modalQty} to Cart` : "Add to Cart";
    const isSaved = state.wishlist.includes(item.id);
    els.modalWishBtn.textContent = isSaved ? "Saved in Wishlist" : "Save to Wishlist";
  }

  /* ========================================================================
     Bag & Wishlist Logic
     ======================================================================== */

  function addToBag(productId, qty = 1, option = null) {
    const item = PRODUCTS.find((p) => p.id === productId);
    if (!item) return;

    const chosenOpt = option || (item.options ? item.options[0] : null);
    const existing = state.bag.find((entry) => entry.id === productId && entry.option === chosenOpt);

    if (existing) {
      existing.qty += qty;
    } else {
      state.bag.push({ id: productId, qty, option: chosenOpt });
    }

    saveStorage("aromahub_bag_v1", state.bag);
    renderBag();
    const totalForProduct = getProductBagQty(productId);
    showToast(
      qty > 1
        ? `Added ${qty} \u00d7 ${item.name} to cart (${totalForProduct} in cart)`
        : `Added ${item.name} to cart (${totalForProduct} in cart)`
    );
  }

  function adjustBagProductQty(productId, delta) {
    const item = PRODUCTS.find((p) => p.id === productId);
    if (!item) return;
    const idx = state.bag.findIndex((entry) => entry.id === productId);

    if (delta > 0) {
      if (idx >= 0) {
        state.bag[idx].qty += delta;
      } else {
        const chosenOpt = item.options ? item.options[0] : null;
        state.bag.push({ id: productId, qty: delta, option: chosenOpt });
      }
    } else if (delta < 0 && idx >= 0) {
      state.bag[idx].qty += delta;
      if (state.bag[idx].qty <= 0) {
        state.bag.splice(idx, 1);
      }
    }

    saveStorage("aromahub_bag_v1", state.bag);
    renderBag();
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    const item = PRODUCTS.find((p) => p.id === productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      if (item) showToast(`Saved ${item.name} to wishlist`);
    } else {
      state.wishlist.splice(idx, 1);
      if (item) showToast(`Removed ${item.name} from wishlist`);
    }

    saveStorage("aromahub_wish_v1", state.wishlist);
    renderWishlist();
    renderCatalog();
    if (state.activeModalProduct && state.activeModalProduct.id === productId) {
      updateModalActionLabels();
    }
  }

  function renderBag() {
    const totalCount = state.bag.reduce((sum, entry) => sum + entry.qty, 0);
    els.bagCount.textContent = String(totalCount);
    els.bagCount.hidden = totalCount === 0;
    els.drawerBagCount.textContent = `(${totalCount})`;

    let subtotal = 0;

    if (state.bag.length === 0) {
      els.bagItemsList.innerHTML = `<div class="drawer-empty">Your cart is currently empty.<br />Explore our 12ml attars and 50ml luxury fragrances.</div>`;
      els.bagFooter.hidden = true;
    } else {
      els.bagFooter.hidden = false;
      els.bagItemsList.innerHTML = state.bag
        .map((entry, index) => {
          const product = PRODUCTS.find((p) => p.id === entry.id);
          if (!product) return "";
          const lineTotal = product.price * entry.qty;
          subtotal += lineTotal;
          const subLabel = entry.option
            ? `${product.size} · ${entry.option}`
            : product.inspiration
              ? `Inspiration: ${product.inspiration}`
              : `${product.size} · ${product.primaryCategory}`;
          return `
            <div class="drawer-item">
              <div class="drawer-item-img">
                <img src="${product.image}" alt="${escapeHTML(product.name)}" />
              </div>
              <div class="drawer-item-info">
                <div class="drawer-item-top">
                  <span>${escapeHTML(product.name)}</span>
                  <span>${formatPrice(lineTotal)}</span>
                </div>
                <span class="drawer-item-sub">${escapeHTML(subLabel)}</span>
                <div class="drawer-item-actions">
                  <div class="mini-stepper">
                    <button type="button" data-bag-dec="${index}" aria-label="Decrease quantity">&minus;</button>
                    <span>${entry.qty}</span>
                    <button type="button" data-bag-inc="${index}" aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="remove-link" data-bag-remove="${index}">Remove</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    els.bagSubtotal.textContent = formatPrice(subtotal);

    const threshold = BRAND.freeShippingThreshold || 75;
    const progress = Math.min(100, Math.round((subtotal / threshold) * 100));
    els.shippingFill.style.width = `${progress}%`;
    if (subtotal >= threshold) {
      els.shippingMsg.textContent = "You unlocked complimentary Canadian shipping.";
    } else {
      const remaining = threshold - subtotal;
      els.shippingMsg.textContent = `Add ${formatPrice(remaining)} more for complimentary Canadian shipping.`;
    }

    const summaryLines = state.bag
      .map((entry) => {
        const p = PRODUCTS.find((item) => item.id === entry.id);
        if (!p) return "";
        const optText = entry.option ? ` (${entry.option})` : "";
        return `• ${entry.qty}x ${p.name} [${p.size}]${optText} — ${formatPrice(p.price * entry.qty)}`;
      })
      .filter(Boolean);
    const waText = encodeURIComponent(
      `Hi Aroma Hub! I'd like to place an order:\n\n${summaryLines.join("\n")}\n\nSubtotal: ${formatPrice(subtotal)}`
    );
    els.whatsappCheckoutBtn.href = `${BRAND.whatsappBase}?text=${waText}`;
    syncCardCartControls();
  }

  function renderWishlist() {
    const count = state.wishlist.length;
    els.wishlistCount.textContent = String(count);
    els.wishlistCount.hidden = count === 0;
    els.drawerWishCount.textContent = `(${count})`;

    if (count === 0) {
      els.wishlistItemsList.innerHTML = `<div class="drawer-empty">No saved fragrances yet.<br />Tap the heart icon on any scent to build your shortlist.</div>`;
      return;
    }

    els.wishlistItemsList.innerHTML = state.wishlist
      .map((id) => {
        const product = PRODUCTS.find((p) => p.id === id);
        if (!product) return "";
        const subLabel = product.inspiration
          ? `Inspiration: ${product.inspiration}`
          : `${product.size} · ${product.primaryCategory}`;
        return `
          <div class="drawer-item">
            <div class="drawer-item-img">
              <img src="${product.image}" alt="${escapeHTML(product.name)}" />
            </div>
            <div class="drawer-item-info">
              <div class="drawer-item-top">
                <span>${escapeHTML(product.name)}</span>
                <span>${formatPrice(product.price)}</span>
              </div>
              <span class="drawer-item-sub">${escapeHTML(subLabel)}</span>
              <div class="drawer-item-actions">
                <button type="button" class="remove-link" data-wish-move="${product.id}">Move to Cart</button>
                <button type="button" class="remove-link" data-wish-remove="${product.id}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* ========================================================================
     Event Listeners Wiring
     ======================================================================== */

  function bindEvents() {
    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      els.searchClear.hidden = !state.search;
      renderCatalog();
    });

    els.searchClear.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      renderCatalog();
    });

    els.navLinks.forEach((link) => {
      if (link.dataset.navCat) {
        link.addEventListener("click", () => {
          setCategory(link.dataset.navCat);
          if (link.dataset.navHome) {
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else {
            els.storefrontShell.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      } else if (link.dataset.navSection === "events") {
        link.addEventListener("click", () => {
          els.navLinks.forEach((l) => l.classList.toggle("is-active", l === link));
        });
      }
    });

    els.quickCatLinks.forEach((btn) => {
      btn.addEventListener("click", () => setCategory(btn.dataset.cat));
    });

    els.mobileCatPills.forEach((btn) => {
      btn.addEventListener("click", () => setCategory(btn.dataset.cat));
    });

    const applySidebarVisibility = (visible) => {
      state.filtersVisible = Boolean(visible);
      els.storefrontShell.classList.toggle("filters-hidden", !state.filtersVisible);
      els.toggleFiltersBtn.setAttribute("aria-expanded", String(state.filtersVisible));
      els.toggleFiltersLabel.textContent = state.filtersVisible ? "Hide Left Panel" : "Show Left Panel";
      saveStorage("aromahub_filters_panel_v1", state.filtersVisible ? "1" : "0");
    };

    els.toggleFiltersBtn.addEventListener("click", () => {
      applySidebarVisibility(!state.filtersVisible);
    });

    if (els.collapseSidebarBtn) {
      els.collapseSidebarBtn.addEventListener("click", () => {
        applySidebarVisibility(false);
      });
    }

    applySidebarVisibility(loadStorage("aromahub_filters_panel_v1", "1") !== "0");

    els.sortToggleBtn.addEventListener("click", () => {
      const open = els.sortMenu.hidden;
      els.sortMenu.hidden = !open;
      els.sortDropdown.classList.toggle("is-open", open);
      els.sortToggleBtn.setAttribute("aria-expanded", String(open));
    });

    els.sortOptions.forEach((opt) => {
      opt.addEventListener("click", () => {
        state.sort = opt.dataset.sort;
        els.sortOptions.forEach((o) => {
          const selected = o === opt;
          o.classList.toggle("is-selected", selected);
          o.setAttribute("aria-selected", String(selected));
        });
        els.sortLabel.textContent = opt.textContent;
        els.sortMenu.hidden = true;
        els.sortDropdown.classList.remove("is-open");
        renderCatalog();
      });
    });

    document.addEventListener("click", (e) => {
      if (!els.sortDropdown.contains(e.target)) {
        els.sortMenu.hidden = true;
        els.sortDropdown.classList.remove("is-open");
      }
    });

    document.querySelectorAll(".facet-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const group = trigger.closest(".facet-group");
        const isOpen = group.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
      });
    });

    document.querySelectorAll("[data-filter='size'], [data-filter='scent']").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.filter;
        const val = btn.dataset.value;
        const set = kind === "size" ? state.sizes : state.scents;
        if (set.has(val)) {
          set.delete(val);
          btn.classList.remove("is-active");
        } else {
          set.add(val);
          btn.classList.add("is-active");
        }
        renderCatalog();
      });
    });

    document.querySelectorAll('.check-item input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        const kind = cb.dataset.filter;
        const map = { price: state.prices, occasion: state.occasions, badge: state.badges };
        const set = map[kind];
        if (!set) return;
        if (cb.checked) set.add(cb.value);
        else set.delete(cb.value);
        renderCatalog();
      });
    });

    els.activeTagsBar.addEventListener("click", (e) => {
      const chip = e.target.closest(".active-tag-chip");
      if (!chip) return;
      const type = chip.dataset.removeType;
      const val = chip.dataset.removeVal;

      if (type === "search") {
        state.search = "";
        els.searchInput.value = "";
        els.searchClear.hidden = true;
      } else if (type === "size" || type === "scent") {
        (type === "size" ? state.sizes : state.scents).delete(val);
        const btn = document.querySelector(`[data-filter="${type}"][data-value="${CSS.escape(val)}"]`);
        if (btn) btn.classList.remove("is-active");
      } else {
        const map = { price: state.prices, occasion: state.occasions, badge: state.badges };
        if (map[type]) map[type].delete(val);
        const cb = document.querySelector(`.check-item input[data-filter="${type}"][value="${CSS.escape(val)}"]`);
        if (cb) cb.checked = false;
      }
      renderCatalog();
    });

    els.resetFiltersBtn.addEventListener("click", resetAllFilters);
    els.emptyResetBtn.addEventListener("click", resetAllFilters);

    els.loadMoreBtn.addEventListener("click", () => {
      state.visibleCount += BATCH_SIZE;
      renderCatalog();
    });

    // Product Grid Interactions (Quick View, Wishlist, Direct Add to Cart)
    els.productGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".product-card");
      if (!card) return;
      const productId = Number(card.dataset.productId);
      const actionEl = e.target.closest("[data-action]");
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      if (action === "toggle-wish") {
        e.stopPropagation();
        toggleWishlist(productId);
      } else if (action === "card-qty-dec") {
        e.stopPropagation();
        adjustBagProductQty(productId, -1);
      } else if (action === "card-qty-inc") {
        e.stopPropagation();
        adjustBagProductQty(productId, 1);
      } else if (action === "quick-add") {
        e.stopPropagation();
        addToBag(productId, 1);
      } else if (action === "open-bag") {
        e.stopPropagation();
        els.bagBackdrop.hidden = false;
        document.body.style.overflow = "hidden";
      } else if (action === "quick-view") {
        openProductModal(productId);
      }
    });

    els.productGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.classList.contains("product-card")) {
        openProductModal(Number(e.target.dataset.productId));
      }
    });

    // Mobile Filter Sheet
    const openMobileFilters = () => {
      els.storefrontShell.classList.add("is-mobile-filters-open");
      els.filterSidebar.classList.add("is-mobile-open");
      els.mobileFilterScrim.hidden = false;
      document.body.style.overflow = "hidden";
    };
    const closeMobileFilters = () => {
      els.filterSidebar.classList.remove("is-mobile-open");
      els.storefrontShell.classList.remove("is-mobile-filters-open");
      els.mobileFilterScrim.hidden = true;
      document.body.style.overflow = "";
    };
    els.mobileFilterOpen.addEventListener("click", openMobileFilters);
    els.mobileFilterClose.addEventListener("click", closeMobileFilters);
    els.mobileFilterApply.addEventListener("click", closeMobileFilters);
    els.mobileFilterScrim.addEventListener("click", closeMobileFilters);

    // Mobile Nav Drawer
    els.mobileMenuToggle.addEventListener("click", () => {
      els.mobileNavBackdrop.hidden = false;
      document.body.style.overflow = "hidden";
    });
    const closeMobileNav = () => {
      els.mobileNavBackdrop.hidden = true;
      document.body.style.overflow = "";
    };
    els.mobileNavClose.addEventListener("click", closeMobileNav);
    els.mobileNavBackdrop.addEventListener("click", (e) => {
      if (e.target === els.mobileNavBackdrop) closeMobileNav();
    });
    els.mobileNavBackdrop.querySelectorAll("[data-nav-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCategory(btn.dataset.navCat);
        closeMobileNav();
        els.storefrontShell.scrollIntoView({ behavior: "smooth" });
      });
    });
    els.mobileEventsLink.addEventListener("click", closeMobileNav);
    els.mobileContactLink.addEventListener("click", () => {
      closeMobileNav();
      openInquiryModal();
    });

    // Quick View Modal Controls
    els.modalCloseBtn.addEventListener("click", closeProductModal);
    els.productModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.productModalBackdrop) closeProductModal();
    });
    els.modalQtyMinus.addEventListener("click", () => {
      if (state.modalQty > 1) {
        state.modalQty -= 1;
        updateModalActionLabels();
      }
    });
    els.modalQtyPlus.addEventListener("click", () => {
      state.modalQty += 1;
      updateModalActionLabels();
    });
    els.modalOptionsGrid.addEventListener("click", (e) => {
      const pill = e.target.closest(".modal-option-pill");
      if (!pill) return;
      state.modalOption = pill.dataset.opt;
      els.modalOptionsGrid.querySelectorAll(".modal-option-pill").forEach((p) => {
        p.classList.toggle("is-selected", p === pill);
      });
    });
    els.modalAddBtn.addEventListener("click", () => {
      if (!state.activeModalProduct) return;
      addToBag(state.activeModalProduct.id, state.modalQty, state.modalOption);
      closeProductModal();
      openBagDrawer();
    });
    els.modalWishBtn.addEventListener("click", () => {
      if (!state.activeModalProduct) return;
      toggleWishlist(state.activeModalProduct.id);
    });

    // Bag Drawer
    const openBagDrawer = () => {
      els.bagBackdrop.hidden = false;
      document.body.style.overflow = "hidden";
    };
    const closeBagDrawer = () => {
      els.bagBackdrop.hidden = true;
      document.body.style.overflow = "";
    };
    els.bagToggle.addEventListener("click", openBagDrawer);
    els.bagCloseBtn.addEventListener("click", closeBagDrawer);
    els.bagBackdrop.addEventListener("click", (e) => {
      if (e.target === els.bagBackdrop) closeBagDrawer();
    });
    els.bagItemsList.addEventListener("click", (e) => {
      const dec = e.target.closest("[data-bag-dec]");
      const inc = e.target.closest("[data-bag-inc]");
      const rem = e.target.closest("[data-bag-remove]");

      if (dec) {
        const idx = Number(dec.dataset.bagDec);
        if (state.bag[idx].qty > 1) state.bag[idx].qty -= 1;
        else state.bag.splice(idx, 1);
      } else if (inc) {
        const idx = Number(inc.dataset.bagInc);
        state.bag[idx].qty += 1;
      } else if (rem) {
        state.bag.splice(Number(rem.dataset.bagRemove), 1);
      } else {
        return;
      }

      saveStorage("aromahub_bag_v1", state.bag);
      renderBag();
    });

    els.emailCheckoutBtn.addEventListener("click", () => {
      const lines = state.bag.map((entry) => {
        const p = PRODUCTS.find((item) => item.id === entry.id);
        return p ? `${entry.qty}x ${p.name} (${p.size}${entry.option ? `, ${entry.option}` : ""}) - ${formatPrice(p.price * entry.qty)}` : "";
      });
      const body = encodeURIComponent(
        `Hello Aroma Hub,\n\nPlease prepare an order invoice for:\n${lines.join("\n")}\n\nSubtotal: ${els.bagSubtotal.textContent}`
      );
      window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent("Aroma Hub Order Inquiry")}&body=${body}`;
    });

    // Apple Pay Express Checkout Sheet
    const closeApplePaySheet = () => {
      if (!els.applePayBackdrop) return;
      els.applePayBackdrop.hidden = true;
      document.body.style.overflow = "";
    };

    const openApplePaySheet = () => {
      if (!state.bag.length || !els.applePayBackdrop) return;

      let subtotal = 0;
      const itemRows = state.bag
        .map((entry) => {
          const p = PRODUCTS.find((item) => item.id === entry.id);
          if (!p) return "";
          const lineTotal = p.price * entry.qty;
          subtotal += lineTotal;
          const label = entry.option ? `${p.name} (${entry.option})` : p.name;
          return `<div class="apple-pay-summary-row"><span>${entry.qty} &times; ${escapeHTML(label)}</span><span>${formatPrice(lineTotal)}</span></div>`;
        })
        .join("");

      const threshold = BRAND.freeShippingThreshold || 75;
      const shippingCost = subtotal >= threshold ? 0 : 9.99;
      const grandTotal = subtotal + shippingCost;

      els.applePayItems.innerHTML = itemRows;
      els.applePayShipping.textContent = shippingCost === 0 ? "Complimentary" : formatPrice(shippingCost);
      els.applePayTotal.textContent = formatPrice(grandTotal);
      els.applePayFormView.hidden = false;
      els.applePayReceipt.hidden = true;

      closeBagDrawer();
      els.applePayBackdrop.hidden = false;
      document.body.style.overflow = "hidden";
    };

    if (els.applePayBtn) {
      els.applePayBtn.addEventListener("click", openApplePaySheet);
    }
    if (els.applePayCloseBtn) {
      els.applePayCloseBtn.addEventListener("click", closeApplePaySheet);
    }
    if (els.applePayDoneBtn) {
      els.applePayDoneBtn.addEventListener("click", closeApplePaySheet);
    }
    if (els.applePayBackdrop) {
      els.applePayBackdrop.addEventListener("click", (e) => {
        if (e.target === els.applePayBackdrop) closeApplePaySheet();
      });
    }
    if (els.applePayConfirmBtn) {
      els.applePayConfirmBtn.addEventListener("click", () => {
        const refId = `#AH-${String(Date.now()).slice(-6)}`;
        els.applePayRef.textContent = `Reference ${refId} · ${els.applePayTotal.textContent}`;
        els.applePayFormView.hidden = true;
        els.applePayReceipt.hidden = false;
        state.bag = [];
        saveStorage("aromahub_bag_v1", state.bag);
        renderBag();
      });
    }

    // Wishlist Drawer
    const openWishDrawer = () => {
      els.wishlistBackdrop.hidden = false;
      document.body.style.overflow = "hidden";
    };
    const closeWishDrawer = () => {
      els.wishlistBackdrop.hidden = true;
      document.body.style.overflow = "";
    };
    els.wishlistToggle.addEventListener("click", openWishDrawer);
    els.wishlistCloseBtn.addEventListener("click", closeWishDrawer);
    els.wishlistBackdrop.addEventListener("click", (e) => {
      if (e.target === els.wishlistBackdrop) closeWishDrawer();
    });
    els.wishlistItemsList.addEventListener("click", (e) => {
      const moveBtn = e.target.closest("[data-wish-move]");
      const remBtn = e.target.closest("[data-wish-remove]");
      if (moveBtn) {
        const id = Number(moveBtn.dataset.wishMove);
        addToBag(id, 1);
        closeWishDrawer();
        openBagDrawer();
      } else if (remBtn) {
        toggleWishlist(Number(remBtn.dataset.wishRemove));
      }
    });

    // Inquiry Modal
    const openInquiryModal = (topic) => {
      els.inquirySuccess.hidden = true;
      els.inquiryForm.hidden = false;
      if (topic) {
        const select = document.getElementById("inq-topic");
        if (select) select.value = topic;
      }
      els.inquiryModalBackdrop.hidden = false;
      document.body.style.overflow = "hidden";
    };
    const closeInquiryModal = () => {
      els.inquiryModalBackdrop.hidden = true;
      document.body.style.overflow = "";
    };
    els.openEventModalBtn.addEventListener("click", () => openInquiryModal("Event Perfume Machine"));
    els.openContactBtn.addEventListener("click", () => openInquiryModal());
    els.footerContactBtn.addEventListener("click", () => openInquiryModal());
    els.inquiryCloseBtn.addEventListener("click", closeInquiryModal);
    els.inquiryModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.inquiryModalBackdrop) closeInquiryModal();
    });
    els.eventCards.forEach((card, i) => {
      const topics = ["Event Perfume Machine", "Wedding Fragrance Station", "Gym / Club Scent Solution"];
      card.addEventListener("click", () => openInquiryModal(topics[i] || "Event Perfume Machine"));
    });

    // Interactive 4-Step Nozzle Experience (Unified Image + Process) & Machine Demo
    els.nozzleSteps.forEach((step) => {
      step.addEventListener("click", () => {
        els.nozzleSteps.forEach((s) => {
          const active = s === step;
          s.classList.toggle("is-active", active);
          s.setAttribute("aria-selected", String(active));
        });
        if (els.nozzleVisualImg && step.dataset.img) {
          els.nozzleVisualImg.src = step.dataset.img;
        }
        if (els.nozzleVisualFrame && step.dataset.mode) {
          els.nozzleVisualFrame.dataset.mode = step.dataset.mode;
        }
        if (els.nozzleVisualTag && step.dataset.tag) {
          els.nozzleVisualTag.textContent = step.dataset.tag;
        }
        if (els.nozzleVisualText && step.dataset.caption) {
          els.nozzleVisualText.textContent = step.dataset.caption;
        }
      });
    });

    if (els.toggleMachineVideoBtn && els.machineDemoFrame && els.machineYoutubeIframe) {
      const openMachineDemo = () => {
        els.machineDemoFrame.hidden = false;
        if (!els.machineYoutubeIframe.getAttribute("src")) {
          els.machineYoutubeIframe.setAttribute("src", els.machineYoutubeIframe.dataset.src);
        }
        els.toggleMachineVideoBtn.textContent = "Hide Demo";
      };

      const closeMachineDemo = () => {
        els.machineDemoFrame.hidden = true;
        els.machineYoutubeIframe.setAttribute("src", "");
        els.toggleMachineVideoBtn.textContent = "Watch Demo";
      };

      els.toggleMachineVideoBtn.addEventListener("click", () => {
        if (els.machineDemoFrame.hidden) openMachineDemo();
        else closeMachineDemo();
      });

      if (els.closeMachineVideoBtn) {
        els.closeMachineVideoBtn.addEventListener("click", closeMachineDemo);
      }
    }

    els.inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      els.inquiryForm.hidden = true;
      els.inquirySuccess.hidden = false;
      showToast("Inquiry prepared for Aroma Hub Concierge");
    });

    // Keyboard navigation for modals & drawers
    document.addEventListener("keydown", (e) => {
      if (!els.productModalBackdrop.hidden) {
        if (e.key === "ArrowLeft") {
          renderModalSlide(state.modalSlideIdx - 1);
          return;
        }
        if (e.key === "ArrowRight") {
          renderModalSlide(state.modalSlideIdx + 1);
          return;
        }
      }
      if (!els.productModalBackdrop.hidden && state.modalSlides.length > 1) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          renderModalSlide(state.modalSlideIdx - 1);
          return;
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          renderModalSlide(state.modalSlideIdx + 1);
          return;
        }
      }
      if (e.key !== "Escape") return;
      if (!els.productModalBackdrop.hidden) closeProductModal();
      if (!els.bagBackdrop.hidden) closeBagDrawer();
      if (!els.wishlistBackdrop.hidden) closeWishDrawer();
      if (!els.inquiryModalBackdrop.hidden) closeInquiryModal();
      if (els.applePayBackdrop && !els.applePayBackdrop.hidden) closeApplePaySheet();
      if (!els.mobileNavBackdrop.hidden) closeMobileNav();
      if (els.filterSidebar.classList.contains("is-mobile-open")) closeMobileFilters();
      els.sortMenu.hidden = true;
      els.sortDropdown.classList.remove("is-open");
    });
  }

  /* ========================================================================
     Boot
     ======================================================================== */

  function init() {
    initThemeSwitcher();
    initCustomCursor();
    initCinemaShowcase();
    initScrollHeader();
    initModalStageInteractions();
    bindEvents();
    renderCatalog();
    renderBag();
    renderWishlist();
  }

  init();
})();
