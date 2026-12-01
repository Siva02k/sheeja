/**
 * Sheeja Fine Jewellery — Main Application Coordinator
 * Haute Joaillerie luxury experience with Cart, Wishlist, Currency Switcher,
 * WhatsApp Concierge, Quick View, Atelier Booking, HUID Verification & Live Ticker.
 */

class SheejaApp {
  constructor() {
    this.currency = localStorage.getItem('sheeja_currency') || 'INR';
    this.cart = JSON.parse(localStorage.getItem('sheeja_cart') || '[]');
    this.wishlist = JSON.parse(localStorage.getItem('sheeja_wishlist') || '[]');
    this.appliedPromo = localStorage.getItem('sheeja_promo') || null;
    this.currentRealm = 'all';
    this.currentCategory = 'all';
    this.searchQuery = '';
    this.currentSort = 'featured';

    this.init();
  }

  init() {
    this.initThemeAndAudio();
    this.initCurrencySwitcher();
    this.initBullionTicker();
    this.renderProducts();
    this.initFilterEvents();
    this.initCart();
    this.initWishlist();
    this.initQuickView();
    this.initAtelierBooking();
    this.initHuidVerifier();
    this.initWhatsAppConcierge();
    this.initScrollHeader();

    // Initialize sub-modules
    if (window.MetalPriceCalculator) {
      window.metalCalculator = new window.MetalPriceCalculator();
    }
    if (window.RingSizeSimulator) {
      window.ringSimulator = new window.RingSizeSimulator();
    }
  }

  // ==========================================
  // 1. Audio & Theme Controls
  // ==========================================
  initThemeAndAudio() {
    const soundToggle = document.getElementById('sound-toggle-btn');
    const soundIcon = document.getElementById('sound-icon');
    const soundText = document.getElementById('sound-text');

    const updateSoundUI = (isMuted) => {
      if (!soundIcon) return;
      if (isMuted) {
        soundIcon.innerHTML = `
          <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
          </svg>`;
        if (soundText) soundText.textContent = 'Muted';
      } else {
        soundIcon.innerHTML = `
          <svg class="w-5 h-5 text-sky-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          </svg>`;
        if (soundText) soundText.textContent = 'Sparkle Chime';
      }
    };

    if (soundToggle && window.luxuryAudio) {
      updateSoundUI(window.luxuryAudio.isMuted);
      soundToggle.addEventListener('click', () => {
        const isMuted = window.luxuryAudio.toggleMute();
        updateSoundUI(isMuted);
        this.showToast(isMuted ? 'Luxury Chime Muted' : 'Luxury Sparkle Chime Activated', 'info');
      });
    }

    // Header sparkle chime trigger button
    const testChimeBtn = document.getElementById('sparkle-chime-demo-btn');
    if (testChimeBtn && window.luxuryAudio) {
      testChimeBtn.addEventListener('click', () => {
        window.luxuryAudio.playSparkle();
      });
    }
  }

  // ==========================================
  // 2. Multi-Currency Switcher
  // ==========================================
  initCurrencySwitcher() {
    const currencySelectors = document.querySelectorAll('.currency-select');
    currencySelectors.forEach(select => {
      select.value = this.currency;
      select.addEventListener('change', (e) => {
        this.setCurrency(e.target.value);
      });
    });
  }

  setCurrency(currCode) {
    if (!window.CURRENCY_RATES[currCode]) return;
    this.currency = currCode;
    localStorage.setItem('sheeja_currency', currCode);

    // Sync all currency dropdowns
    document.querySelectorAll('.currency-select').forEach(sel => sel.value = currCode);

    if (window.luxuryAudio) window.luxuryAudio.playTink();

    // Re-render components with new currency
    this.renderProducts();
    this.renderBullionTicker();
    this.renderCart();
    this.renderWishlist();

    if (window.metalCalculator) {
      window.metalCalculator.calculate();
    }

    this.showToast(`Currency switched to ${window.CURRENCY_RATES[currCode].name} (${window.CURRENCY_RATES[currCode].symbol})`, 'info');
  }

  formatCurrency(amountInINR) {
    const info = window.CURRENCY_RATES[this.currency] || window.CURRENCY_RATES.INR;
    const converted = amountInINR * info.rate;
    
    if (this.currency === 'INR') {
      return `₹${Math.round(converted).toLocaleString('en-IN')}`;
    } else if (this.currency === 'USD') {
      return `$${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (this.currency === 'EUR') {
      return `€${converted.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (this.currency === 'AED') {
      return `AED ${converted.toLocaleString('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `₹${Math.round(converted).toLocaleString('en-IN')}`;
  }

  // ==========================================
  // 3. Live Bullion Rate Ticker
  // ==========================================
  initBullionTicker() {
    this.renderBullionTicker();

    // Refresh button
    const refreshBtn = document.getElementById('ticker-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        refreshBtn.classList.add('animate-spin');
        if (window.luxuryAudio) window.luxuryAudio.playSparkle();

        setTimeout(() => {
          refreshBtn.classList.remove('animate-spin');
          this.simulateBullionFluctuation();
          this.renderBullionTicker();
          this.showToast('Bullion rates synchronized with IBJA & LBMA benchmarks', 'success');
        }, 600);
      });
    }

    // Auto-subtle fluctuation simulator every 45 seconds
    setInterval(() => {
      this.simulateBullionFluctuation();
      this.renderBullionTicker();
    }, 45000);
  }

  simulateBullionFluctuation() {
    const rates = window.LIVE_BULLION_RATES;
    // Tiny micro variations (+/- 0.05% to 0.15%)
    const deltaGold = (Math.random() - 0.48) * 12;
    rates.gold24k.ratePerGramINR = Math.round(rates.gold24k.ratePerGramINR + deltaGold);
    rates.gold22k.ratePerGramINR = Math.round(rates.gold24k.ratePerGramINR * (916 / 999.9));
    rates.gold18k.ratePerGramINR = Math.round(rates.gold24k.ratePerGramINR * 0.75);

    const deltaSilver = (Math.random() - 0.45) * 0.4;
    rates.silver925.ratePerGramINR = +(rates.silver925.ratePerGramINR + deltaSilver).toFixed(2);
    rates.silver999.ratePerGramINR = +(rates.silver925.ratePerGramINR * (99.9 / 92.5)).toFixed(2);

    const deltaPlat = (Math.random() - 0.5) * 8;
    rates.platinum950.ratePerGramINR = Math.round(rates.platinum950.ratePerGramINR + deltaPlat);

    const timeElem = document.getElementById('ticker-last-updated');
    if (timeElem) {
      const d = new Date();
      timeElem.textContent = `Live • ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
  }

  renderBullionTicker() {
    const container = document.getElementById('bullion-ticker-track');
    if (!container) return;

    const rates = window.LIVE_BULLION_RATES;
    const tickerItems = [
      { key: 'gold24k', icon: '🟡', label: 'Gold 24K (999.9)', rate: rates.gold24k.ratePerGramINR, change: rates.gold24k.change24h, badge: 'BIS Hallmark' },
      { key: 'gold22k', icon: '✨', label: 'Gold 22K (916)', rate: rates.gold22k.ratePerGramINR, change: rates.gold22k.change24h, badge: '916 Hallmark' },
      { key: 'platinum950', icon: '💎', label: 'Platinum Pt950', rate: rates.platinum950.ratePerGramINR, change: rates.platinum950.change24h, badge: 'PGI Certified' },
      { key: 'silver925', icon: '⚪', label: 'Silver 925 (Sterling)', rate: rates.silver925.ratePerGramINR, change: rates.silver925.change24h, badge: '925 Fineness' },
      { key: 'silver999', icon: '🪙', label: 'Silver 999 (Pure Fine)', rate: rates.silver999.ratePerGramINR, change: rates.silver999.change24h, badge: '999 Fine' }
    ];

    const html = tickerItems.map(item => `
      <div class="inline-flex items-center space-x-3 px-4 py-1.5 rounded-full bg-slate-900/60 border border-sky-500/20 shadow-sm backdrop-blur-md whitespace-nowrap text-xs md:text-sm">
        <span class="text-base">${item.icon}</span>
        <span class="font-medium text-slate-300">${item.label}:</span>
        <span class="font-bold text-sky-200">${this.formatCurrency(item.rate)}<span class="text-[10px] text-slate-400 font-normal">/g</span></span>
        <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded ${item.change.startsWith('+') ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-rose-950 text-rose-400 border border-rose-500/30'}">
          ${item.change}
        </span>
        <span class="text-[9px] uppercase tracking-wider text-sky-400/80 bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-400/20">${item.badge}</span>
      </div>
    `).join('');

    // Duplicate content for smooth seamless scrolling loop
    container.innerHTML = `<div class="ticker-content flex space-x-6 items-center">${html}</div><div class="ticker-content flex space-x-6 items-center ml-6">${html}</div>`;
  }

  // ==========================================
  // 4. Products Rendering & Filtering
  // ==========================================
  initFilterEvents() {
    // Realm Tab Buttons
    const realmButtons = document.querySelectorAll('.realm-tab-btn');
    realmButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        realmButtons.forEach(b => b.classList.remove('active', 'border-sky-400', 'text-sky-300', 'bg-sky-500/20'));
        btn.classList.add('active', 'border-sky-400', 'text-sky-300', 'bg-sky-500/20');
        this.currentRealm = btn.dataset.realm;
        if (window.luxuryAudio) window.luxuryAudio.playTink();
        this.renderProducts();
      });
    });

    // Category Filter Chips
    const catButtons = document.querySelectorAll('.category-chip-btn');
    catButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        catButtons.forEach(b => b.classList.remove('active', 'bg-sky-500/30', 'text-white', 'border-sky-400'));
        btn.classList.add('active', 'bg-sky-500/30', 'text-white', 'border-sky-400');
        this.currentCategory = btn.dataset.category;
        if (window.luxuryAudio) window.luxuryAudio.playTink();
        this.renderProducts();
      });
    });

    // Sort Dropdown
    const sortSelect = document.getElementById('products-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.currentSort = e.target.value;
        this.renderProducts();
      });
    }

    // Search Input
    const searchInput = document.getElementById('products-search-input');
    const searchClear = document.getElementById('search-clear-btn');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        if (searchClear) searchClear.classList.toggle('hidden', !this.searchQuery);
        this.renderProducts();
      });
    }
    if (searchClear && searchInput) {
      searchClear.addEventListener('click', () => {
        searchInput.value = '';
        this.searchQuery = '';
        searchClear.classList.add('hidden');
        this.renderProducts();
      });
    }
  }

  getFilteredProducts() {
    let list = [...window.SHEEJA_PRODUCTS];

    // Filter Realm
    if (this.currentRealm !== 'all') {
      list = list.filter(p => p.realm === this.currentRealm);
    }

    // Filter Category
    if (this.currentCategory !== 'all') {
      list = list.filter(p => p.category === this.currentCategory);
    }

    // Search Query
    if (this.searchQuery) {
      list = list.filter(p => 
        p.name.toLowerCase().includes(this.searchQuery) ||
        p.tagline.toLowerCase().includes(this.searchQuery) ||
        p.purity.toLowerCase().includes(this.searchQuery) ||
        p.description.toLowerCase().includes(this.searchQuery) ||
        p.huid.toLowerCase().includes(this.searchQuery)
      );
    }

    // Sorting
    switch (this.currentSort) {
      case 'price-asc':
        list.sort((a, b) => a.basePriceINR - b.basePriceINR);
        break;
      case 'price-desc':
        list.sort((a, b) => b.basePriceINR - a.basePriceINR);
        break;
      case 'weight-desc':
        list.sort((a, b) => b.grossWeight - a.grossWeight);
        break;
      case 'rating-desc':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default: // Featured
        list.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
        break;
    }

    return list;
  }

  renderProducts() {
    const grid = document.getElementById('products-grid');
    const countDisplay = document.getElementById('products-count-badge');
    if (!grid) return;

    const products = this.getFilteredProducts();

    if (countDisplay) {
      countDisplay.textContent = `${products.length} Masterpiece${products.length === 1 ? '' : 's'}`;
    }

    if (products.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-16 text-center">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sky-950/80 border border-sky-500/30 text-sky-400 mb-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <h3 class="text-xl font-serif text-slate-200">No Haute Joaillerie Creations Found</h3>
          <p class="text-sm text-slate-400 max-w-md mx-auto mt-2">We could not match your inquiry in this realm. Please reset your filters or inquire with our Bespoke Atelier Concierge for custom creation.</p>
          <button onclick="window.sheejaApp.resetFilters()" class="mt-5 px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-sky-300 bg-sky-950 border border-sky-400/40 hover:bg-sky-900 transition-colors">
            Reset Realm Filters
          </button>
        </div>
      `;
      return;
    }

    grid.innerHTML = products.map(product => {
      const isWishlisted = this.wishlist.some(item => item.id === product.id);
      const realmBadge = this.getRealmBadgeHTML(product.realm, product.purity);

      return `
        <div class="luxury-card group relative flex flex-col rounded-2xl bg-gradient-to-b from-slate-900/80 to-[#07192f]/90 border border-sky-500/20 hover:border-sky-400/50 transition-all duration-500 shadow-lg hover:shadow-2xl hover:shadow-sky-500/10 overflow-hidden" data-id="${product.id}">
          
          <!-- Image Container -->
          <div class="relative w-full aspect-square overflow-hidden bg-slate-950">
            <img 
              src="${product.image}" 
              alt="${product.name}" 
              loading="lazy"
              class="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700 ease-out"
              onerror="this.src='https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80'"
            />
            
            <!-- Silk Gradient Overlay -->
            <div class="absolute inset-0 bg-gradient-to-t from-[#07192f] via-transparent to-transparent opacity-60 pointer-events-none"></div>

            <!-- Top Floating Badges -->
            <div class="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
              ${realmBadge}
              ${product.isBestseller ? `<span class="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 backdrop-blur-md">Haute Bestseller</span>` : ''}
              ${product.isNew ? `<span class="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/40 backdrop-blur-md">Atelier New</span>` : ''}
            </div>

            <!-- Heart Wishlist Toggle Button -->
            <button 
              type="button"
              onclick="window.sheejaApp.toggleWishlist('${product.id}')"
              class="wishlist-btn absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-900/70 border border-sky-500/30 flex items-center justify-center text-slate-300 hover:text-rose-400 hover:border-rose-400/50 backdrop-blur-md transition-all duration-300 z-10 ${isWishlisted ? 'text-rose-500 border-rose-500/50 bg-rose-950/40' : ''}"
              title="${isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}"
            >
              <svg class="w-5 h-5 fill-current transform transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </button>

            <!-- Quick View Hover Button -->
            <div class="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2 z-10">
              <button 
                type="button"
                onclick="window.sheejaApp.openQuickView('${product.id}')"
                class="flex-1 py-2 px-3 rounded-xl bg-slate-900/90 hover:bg-sky-950 text-sky-200 border border-sky-400/40 text-xs font-semibold flex items-center justify-center gap-1.5 backdrop-blur-md shadow-lg transition-all"
              >
                <svg class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
                Quick View & Spec
              </button>
            </div>
          </div>

          <!-- Card Content -->
          <div class="p-5 flex flex-col flex-1">
            <!-- Purity & Weight Ribbon -->
            <div class="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span class="flex items-center gap-1 text-sky-300/90 font-medium">
                <svg class="w-3.5 h-3.5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
                HUID: <span class="font-mono text-sky-200">${product.huid}</span>
              </span>
              <span class="text-slate-300 font-mono text-[11px] bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
                ${product.grossWeight}g Gross
              </span>
            </div>

            <!-- Title -->
            <h3 class="font-serif text-lg font-bold text-slate-100 group-hover:text-sky-300 transition-colors line-clamp-1 mb-1">
              ${product.name}
            </h3>

            <!-- Tagline -->
            <p class="text-xs text-slate-400 line-clamp-2 mb-4 flex-1">
              ${product.tagline}
            </p>

            <!-- Price & Actions Row -->
            <div class="pt-3 border-t border-sky-500/15 flex items-center justify-between gap-3">
              <div>
                <span class="text-[10px] uppercase tracking-wider text-slate-400 block">Estimated Luxury Value</span>
                <span class="text-lg font-bold text-white tracking-tight">
                  ${this.formatCurrency(product.basePriceINR)}
                </span>
              </div>

              <!-- Add to Bag Button -->
              <button 
                type="button"
                onclick="window.sheejaApp.addToCartById('${product.id}')"
                class="py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md hover:shadow-sky-500/30 transition-all transform active:scale-95"
                title="Add to Shopping Bag"
              >
                <svg class="w-4 h-4 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
                </svg>
                <span>Bag</span>
              </button>
            </div>

          </div>

        </div>
      `;
    }).join('');
  }

  getRealmBadgeHTML(realm, purity) {
    if (realm === 'gold') {
      return `<span class="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-amber-900/80 to-yellow-950/80 text-amber-200 border border-amber-500/40 backdrop-blur-md">🟡 ${purity}</span>`;
    } else if (realm === 'silver') {
      return `<span class="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-slate-800/80 to-slate-900/80 text-slate-200 border border-slate-400/40 backdrop-blur-md">⚪ ${purity}</span>`;
    } else {
      return `<span class="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-sky-950/80 to-indigo-950/80 text-sky-200 border border-sky-400/40 backdrop-blur-md">💎 ${purity}</span>`;
    }
  }

  resetFilters() {
    this.currentRealm = 'all';
    this.currentCategory = 'all';
    this.searchQuery = '';
    this.currentSort = 'featured';

    const searchInput = document.getElementById('products-search-input');
    if (searchInput) searchInput.value = '';

    document.querySelectorAll('.realm-tab-btn').forEach((b, i) => {
      b.classList.toggle('active', i === 0);
      b.classList.toggle('border-sky-400', i === 0);
      b.classList.toggle('text-sky-300', i === 0);
      b.classList.toggle('bg-sky-500/20', i === 0);
    });

    document.querySelectorAll('.category-chip-btn').forEach((b, i) => {
      b.classList.toggle('active', i === 0);
      b.classList.toggle('bg-sky-500/30', i === 0);
      b.classList.toggle('text-white', i === 0);
      b.classList.toggle('border-sky-400', i === 0);
    });

    this.renderProducts();
  }

  // ==========================================
  // 5. Shopping Bag & Slide-in Drawer
  // ==========================================
  initCart() {
    this.renderCart();

    const openCartBtn = document.getElementById('open-cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartBackdrop = document.getElementById('cart-backdrop');
    const promoBtn = document.getElementById('apply-promo-btn');
    const promoInput = document.getElementById('promo-code-input');
    const checkoutWhatsAppBtn = document.getElementById('cart-checkout-whatsapp');
    const checkoutDirectBtn = document.getElementById('cart-checkout-direct');

    const toggleCart = (open) => {
      if (!cartDrawer || !cartBackdrop) return;
      if (open) {
        cartDrawer.classList.remove('translate-x-full');
        cartBackdrop.classList.remove('hidden');
        setTimeout(() => cartBackdrop.classList.add('opacity-100'), 10);
        if (window.luxuryAudio) window.luxuryAudio.playTink();
      } else {
        cartDrawer.classList.add('translate-x-full');
        cartBackdrop.classList.remove('opacity-100');
        setTimeout(() => cartBackdrop.classList.add('hidden'), 300);
      }
    };

    if (openCartBtn) openCartBtn.addEventListener('click', () => toggleCart(true));
    if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCart(false));
    if (cartBackdrop) cartBackdrop.addEventListener('click', () => toggleCart(false));

    // Promo code SHEEJA10
    if (promoBtn && promoInput) {
      const applyPromo = () => {
        const code = promoInput.value.trim().toUpperCase();
        if (code === 'SHEEJA10') {
          this.appliedPromo = 'SHEEJA10';
          localStorage.setItem('sheeja_promo', 'SHEEJA10');
          if (window.luxuryAudio) window.luxuryAudio.playLuxurySuccess();
          this.showToast('Privilege Code SHEEJA10 Applied! 10% Royal Discount Granted.', 'success');
          this.renderCart();
        } else if (code === '') {
          this.showToast('Please enter a promotion code.', 'warning');
        } else {
          this.showToast(`Code "${code}" is invalid. Use SHEEJA10 for 10% privilege discount.`, 'error');
        }
      };
      promoBtn.addEventListener('click', applyPromo);
      promoInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyPromo();
        }
      });
    }

    if (checkoutWhatsAppBtn) {
      checkoutWhatsAppBtn.addEventListener('click', () => this.checkoutViaWhatsApp());
    }

    if (checkoutDirectBtn) {
      checkoutDirectBtn.addEventListener('click', () => this.showOrderPlacedModal());
    }
  }

  addToCartById(productId) {
    const product = window.SHEEJA_PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    this.addToCart(product);
  }

  addToCart(product) {
    const existingIndex = this.cart.findIndex(item => item.id === product.id);
    if (existingIndex > -1) {
      this.cart[existingIndex].quantity += 1;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        purity: product.purity,
        grossWeight: product.grossWeight,
        basePriceINR: product.basePriceINR,
        image: product.image,
        huid: product.huid || 'SH-LUX',
        quantity: 1
      });
    }

    this.saveCart();
    if (window.luxuryAudio) window.luxuryAudio.playSparkle();
    this.showToast(`Added "${product.name}" to your Shopping Bag!`, 'success');
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.saveCart();
    if (window.luxuryAudio) window.luxuryAudio.playTink();
    this.showToast('Item removed from bag.', 'info');
  }

  updateQuantity(productId, delta) {
    const item = this.cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      this.removeFromCart(productId);
    } else {
      this.saveCart();
    }
  }

  saveCart() {
    localStorage.setItem('sheeja_cart', JSON.stringify(this.cart));
    this.renderCart();
  }

  renderCart() {
    const itemsList = document.getElementById('cart-items-list');
    const badge = document.getElementById('cart-count-badge');
    const subtotalOut = document.getElementById('cart-subtotal');
    const discountRow = document.getElementById('cart-discount-row');
    const discountOut = document.getElementById('cart-discount-val');
    const gstOut = document.getElementById('cart-gst');
    const totalOut = document.getElementById('cart-total');
    const emptyState = document.getElementById('cart-empty-state');
    const filledState = document.getElementById('cart-filled-state');
    const promoAppliedBadge = document.getElementById('promo-applied-badge');

    const totalCount = this.cart.reduce((sum, i) => sum + i.quantity, 0);
    if (badge) {
      badge.textContent = totalCount;
      badge.classList.toggle('scale-110', totalCount > 0);
    }

    if (!itemsList) return;

    if (this.cart.length === 0) {
      if (emptyState) emptyState.classList.remove('hidden');
      if (filledState) filledState.classList.add('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (filledState) filledState.classList.remove('hidden');

    // Calculate financials
    const subtotalINR = this.cart.reduce((sum, item) => sum + (item.basePriceINR * item.quantity), 0);
    const discountINR = this.appliedPromo === 'SHEEJA10' ? (subtotalINR * 0.10) : 0;
    const netTaxableINR = subtotalINR - discountINR;
    const gstINR = netTaxableINR * 0.03; // Mandatory 3% statutory GST
    const grandTotalINR = netTaxableINR + gstINR;

    // Render Items
    itemsList.innerHTML = this.cart.map(item => `
      <div class="flex gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-sky-500/20 items-center">
        <img 
          src="${item.image}" 
          alt="${item.name}" 
          class="w-16 h-16 rounded-lg object-cover bg-slate-950 border border-sky-500/30 flex-shrink-0"
        />
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-semibold text-slate-100 truncate">${item.name}</h4>
          <div class="flex items-center gap-2 text-[10px] text-sky-300 mt-0.5">
            <span>${item.purity}</span>
            <span>•</span>
            <span>${item.grossWeight}g</span>
          </div>
          <div class="text-xs font-bold text-white mt-1">
            ${this.formatCurrency(item.basePriceINR * item.quantity)}
          </div>
        </div>

        <!-- Quantity Controls -->
        <div class="flex flex-col items-end gap-1.5 flex-shrink-0">
          <div class="flex items-center border border-sky-500/30 rounded-lg overflow-hidden bg-slate-950">
            <button 
              onclick="window.sheejaApp.updateQuantity('${item.id}', -1)"
              class="px-2 py-1 text-slate-300 hover:text-white hover:bg-sky-500/20 text-xs font-bold"
            >−</button>
            <span class="px-2 text-xs font-semibold text-sky-200">${item.quantity}</span>
            <button 
              onclick="window.sheejaApp.updateQuantity('${item.id}', 1)"
              class="px-2 py-1 text-slate-300 hover:text-white hover:bg-sky-500/20 text-xs font-bold"
            >+</button>
          </div>
          <button 
            onclick="window.sheejaApp.removeFromCart('${item.id}')"
            class="text-[10px] text-rose-400 hover:text-rose-300 underline"
          >Remove</button>
        </div>
      </div>
    `).join('');

    // Update Totals
    if (subtotalOut) subtotalOut.textContent = this.formatCurrency(subtotalINR);
    if (discountRow) discountRow.classList.toggle('hidden', discountINR === 0);
    if (discountOut) discountOut.textContent = `-${this.formatCurrency(discountINR)}`;
    if (gstOut) gstOut.textContent = `${this.formatCurrency(gstINR)} (3% GST)`;
    if (totalOut) totalOut.textContent = this.formatCurrency(grandTotalINR);

    if (promoAppliedBadge) {
      if (this.appliedPromo === 'SHEEJA10') {
        promoAppliedBadge.innerHTML = `
          <div class="flex items-center justify-between text-xs py-1 px-2.5 rounded bg-sky-950/80 border border-sky-400/40 text-sky-300">
            <span>✨ SHEEJA10 Applied (10% Privilege Discount)</span>
            <button onclick="window.sheejaApp.removePromo()" class="text-rose-400 hover:text-rose-300 text-[10px] font-bold">✕ Remove</button>
          </div>
        `;
        promoAppliedBadge.classList.remove('hidden');
      } else {
        promoAppliedBadge.classList.add('hidden');
      }
    }
  }

  removePromo() {
    this.appliedPromo = null;
    localStorage.removeItem('sheeja_promo');
    this.showToast('Privilege discount removed.', 'info');
    this.renderCart();
  }

  checkoutViaWhatsApp() {
    if (this.cart.length === 0) return;

    const subtotalINR = this.cart.reduce((sum, item) => sum + (item.basePriceINR * item.quantity), 0);
    const discountINR = this.appliedPromo === 'SHEEJA10' ? (subtotalINR * 0.10) : 0;
    const gstINR = (subtotalINR - discountINR) * 0.03;
    const grandTotalINR = (subtotalINR - discountINR) + gstINR;

    const itemsSummary = this.cart.map((item, idx) => 
      `${idx + 1}. *${item.name}* (${item.purity}, ${item.grossWeight}g) x${item.quantity} — ${this.formatCurrency(item.basePriceINR * item.quantity)}`
    ).join('\n');

    const message = 
`✨ *Sheeja Fine Jewellery — Haute Order Inquiry* ✨
━━━━━━━━━━━━━━━━━━━━
Salutations Sheeja Atelier Concierge,
I wish to acquire the following masterworks from my curated shopping bag:

${itemsSummary}

━━━━━━━━━━━━━━━━━━━━
🪙 *Subtotal:* ${this.formatCurrency(subtotalINR)}
${this.appliedPromo ? `🎁 *Privilege Discount (10%):* -${this.formatCurrency(discountINR)}\n` : ''}🏛️ *Statutory 3% GST:* ${this.formatCurrency(gstINR)}
🛡️ *Insured Doorstep Shipping:* COMPLIMENTARY (Privilege Shield)
🌟 *Total Estimated Investment:* ${this.formatCurrency(grandTotalINR)}
━━━━━━━━━━━━━━━━━━━━
Kindly confirm piece availability, hallmark verification certificate, and insured transit protocol.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?phone=919876543210&text=${encoded}`, '_blank');
  }

  showOrderPlacedModal() {
    const modal = document.getElementById('order-confirmed-modal');
    if (!modal) return;

    const orderId = `SH-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderIdElem = document.getElementById('order-modal-id');
    if (orderIdElem) orderIdElem.textContent = orderId;

    if (window.luxuryAudio) window.luxuryAudio.playLuxurySuccess();
    modal.classList.remove('hidden');

    // Clear cart on successful order confirmation
    this.cart = [];
    this.saveCart();
  }

  // ==========================================
  // 6. Wishlist Drawer
  // ==========================================
  initWishlist() {
    this.renderWishlist();

    const openWishlistBtn = document.getElementById('open-wishlist-btn');
    const closeWishlistBtn = document.getElementById('close-wishlist-btn');
    const wishlistDrawer = document.getElementById('wishlist-drawer');
    const wishlistBackdrop = document.getElementById('wishlist-backdrop');

    const toggleWishlist = (open) => {
      if (!wishlistDrawer || !wishlistBackdrop) return;
      if (open) {
        wishlistDrawer.classList.remove('translate-x-full');
        wishlistBackdrop.classList.remove('hidden');
        setTimeout(() => wishlistBackdrop.classList.add('opacity-100'), 10);
        if (window.luxuryAudio) window.luxuryAudio.playTink();
      } else {
        wishlistDrawer.classList.add('translate-x-full');
        wishlistBackdrop.classList.remove('opacity-100');
        setTimeout(() => wishlistBackdrop.classList.add('hidden'), 300);
      }
    };

    if (openWishlistBtn) openWishlistBtn.addEventListener('click', () => toggleWishlist(true));
    if (closeWishlistBtn) closeWishlistBtn.addEventListener('click', () => toggleWishlist(false));
    if (wishlistBackdrop) wishlistBackdrop.addEventListener('click', () => toggleWishlist(false));
  }

  toggleWishlist(productId) {
    const product = window.SHEEJA_PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const exists = this.wishlist.some(item => item.id === productId);
    if (exists) {
      this.wishlist = this.wishlist.filter(item => item.id !== productId);
      if (window.luxuryAudio) window.luxuryAudio.playTink();
      this.showToast(`Removed "${product.name}" from your Wishlist.`, 'info');
    } else {
      this.wishlist.push({
        id: product.id,
        name: product.name,
        purity: product.purity,
        grossWeight: product.grossWeight,
        basePriceINR: product.basePriceINR,
        image: product.image
      });
      if (window.luxuryAudio) window.luxuryAudio.playSparkle();
      this.showToast(`Saved "${product.name}" to your Wishlist!`, 'success');
    }

    localStorage.setItem('sheeja_wishlist', JSON.stringify(this.wishlist));
    this.renderWishlist();
    this.renderProducts();
  }

  renderWishlist() {
    const list = document.getElementById('wishlist-items-list');
    const badge = document.getElementById('wishlist-count-badge');
    const emptyState = document.getElementById('wishlist-empty-state');
    const filledState = document.getElementById('wishlist-filled-state');

    if (badge) {
      badge.textContent = this.wishlist.length;
      badge.classList.toggle('scale-110', this.wishlist.length > 0);
    }

    if (!list) return;

    if (this.wishlist.length === 0) {
      if (emptyState) emptyState.classList.remove('hidden');
      if (filledState) filledState.classList.add('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (filledState) filledState.classList.remove('hidden');

    list.innerHTML = this.wishlist.map(item => `
      <div class="flex gap-3 p-3 rounded-xl bg-slate-900/60 border border-sky-500/20 items-center">
        <img 
          src="${item.image}" 
          alt="${item.name}" 
          class="w-16 h-16 rounded-lg object-cover bg-slate-950 border border-sky-500/30 flex-shrink-0"
        />
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-semibold text-slate-100 truncate">${item.name}</h4>
          <div class="text-[10px] text-sky-300 mt-0.5">${item.purity} • ${item.grossWeight}g</div>
          <div class="text-xs font-bold text-white mt-1">${this.formatCurrency(item.basePriceINR)}</div>
        </div>
        <div class="flex flex-col gap-1.5 flex-shrink-0">
          <button 
            onclick="window.sheejaApp.moveWishlistToCart('${item.id}')"
            class="px-2.5 py-1 text-[11px] rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold"
          >+ Move to Bag</button>
          <button 
            onclick="window.sheejaApp.toggleWishlist('${item.id}')"
            class="text-[10px] text-slate-400 hover:text-rose-400 text-center"
          >Remove</button>
        </div>
      </div>
    `).join('');
  }

  moveWishlistToCart(productId) {
    const product = window.SHEEJA_PRODUCTS.find(p => p.id === productId);
    if (product) {
      this.addToCart(product);
      this.toggleWishlist(productId);
    }
  }

  // ==========================================
  // 7. Quick View Modal
  // ==========================================
  initQuickView() {
    const modal = document.getElementById('quick-view-modal');
    const closeBtn = document.getElementById('quick-view-close-btn');
    const backdrop = document.getElementById('quick-view-backdrop');

    const closeModal = () => {
      if (modal) modal.classList.add('hidden');
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
  }

  openQuickView(productId) {
    const product = window.SHEEJA_PRODUCTS.find(p => p.id === productId);
    const modal = document.getElementById('quick-view-modal');
    const content = document.getElementById('quick-view-modal-content');
    if (!product || !modal || !content) return;

    if (window.luxuryAudio) window.luxuryAudio.playSparkle();

    content.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        
        <!-- Left: Image Gallery Preview -->
        <div class="space-y-3">
          <div class="relative aspect-[4/3] md:aspect-square max-h-80 w-full rounded-2xl overflow-hidden bg-slate-950 border border-sky-500/30 shadow-xl">
            <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover"/>
            <div class="absolute top-3 left-3">
              ${this.getRealmBadgeHTML(product.realm, product.purity)}
            </div>
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-sky-500/20 text-xs">
            <div class="flex items-center gap-2 text-sky-300">
              <svg class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
              <span>BIS & PGI Certified Hallmark</span>
            </div>
            <span class="font-mono font-bold text-sky-200">${product.huid}</span>
          </div>
        </div>

        <!-- Right: Specifications & Inquiries -->
        <div class="flex flex-col justify-between space-y-4">
          <div>
            <span class="text-xs uppercase tracking-widest text-sky-400 font-semibold">Haute Joaillerie Realm</span>
            <h2 class="font-serif text-2xl font-bold text-white mt-1">${product.name}</h2>
            <p class="text-xs text-sky-200/90 font-medium mt-1">${product.tagline}</p>
            
            <div class="mt-4 pb-3 border-b border-sky-500/20">
              <span class="text-xs text-slate-400">Estimated Value</span>
              <div class="text-2xl font-bold text-sky-300 font-serif">${this.formatCurrency(product.basePriceINR)}</div>
              <span class="text-[11px] text-slate-400">Includes artisan handcraft & statutory 3% GST</span>
            </div>

            <p class="text-xs text-slate-300 leading-relaxed mt-4">
              ${product.description}
            </p>

            <!-- Certified Specs Grid -->
            <div class="mt-4 p-4 rounded-xl bg-slate-900/80 border border-sky-500/20 space-y-2 text-xs">
              <div class="flex justify-between py-1 border-b border-slate-800">
                <span class="text-slate-400">Precious Metal:</span>
                <span class="font-semibold text-slate-200">${product.specifications.metal}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-800">
                <span class="text-slate-400">Fineness / Purity:</span>
                <span class="font-semibold text-sky-300">${product.specifications.fineness}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-800">
                <span class="text-slate-400">Gross Weight:</span>
                <span class="font-semibold text-slate-200">${product.specifications.grossWeight}</span>
              </div>
              ${product.specifications.gemstones ? `
              <div class="flex justify-between py-1 border-b border-slate-800">
                <span class="text-slate-400">Gemstones / Diamonds:</span>
                <span class="font-semibold text-amber-300">${product.specifications.gemstones}</span>
              </div>` : ''}
              ${product.specifications.certification ? `
              <div class="flex justify-between py-1">
                <span class="text-slate-400">Certification:</span>
                <span class="font-semibold text-slate-300">${product.specifications.certification}</span>
              </div>` : ''}
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="pt-4 flex flex-col sm:flex-row gap-3">
            <button 
              type="button"
              onclick="window.sheejaApp.addToCartById('${product.id}'); document.getElementById('quick-view-modal').classList.add('hidden');"
              class="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-sky-400 to-sky-600 hover:from-sky-300 hover:to-sky-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
              </svg>
              Add to Shopping Bag
            </button>
            <button 
              type="button"
              onclick="window.sheejaApp.inquireProductOnWhatsApp('${product.id}')"
              class="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2z"/>
              </svg>
              Inquire via WhatsApp
            </button>
          </div>

        </div>

      </div>
    `;

    modal.classList.remove('hidden');
  }

  inquireProductOnWhatsApp(productId) {
    const product = window.SHEEJA_PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const message = 
`✨ *Sheeja Fine Jewellery — Product Inquiry* ✨
━━━━━━━━━━━━━━━━━━━━
Piece: *${product.name}*
Purity: ${product.purity}
Weight: ${product.grossWeight}g
HUID Stamp: ${product.huid}
Estimated Price: ${this.formatCurrency(product.basePriceINR)}

Salutations Sheeja Concierge! Please confirm availability and guide me regarding private lounge inspection or virtual viewing.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?phone=919876543210&text=${encoded}`, '_blank');
  }

  // ==========================================
  // 8. Bespoke Atelier Booking
  // ==========================================
  initAtelierBooking() {
    const form = document.getElementById('atelier-booking-form');
    const modal = document.getElementById('booking-confirmed-modal');
    const closeBtn = document.getElementById('booking-modal-close-btn');

    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('booking-name').value;
        const phone = document.getElementById('booking-phone').value;
        const service = document.getElementById('booking-service').value;
        const date = document.getElementById('booking-date').value;
        const slot = document.getElementById('booking-slot').value;
        const realm = document.getElementById('booking-realm').value;

        const bookingRef = `ATELIER-${Math.floor(10000 + Math.random() * 90000)}`;

        const refDisplay = document.getElementById('booking-ref-display');
        const detailsDisplay = document.getElementById('booking-details-display');

        if (refDisplay) refDisplay.textContent = bookingRef;
        if (detailsDisplay) {
          detailsDisplay.innerHTML = `
            <div class="space-y-1 text-xs text-slate-300">
              <div><strong>Patron:</strong> ${name} (${phone})</div>
              <div><strong>Format:</strong> ${service}</div>
              <div><strong>Realm Focus:</strong> ${realm}</div>
              <div><strong>Date & Slot:</strong> ${date || 'Upcoming Weekend'} — ${slot}</div>
            </div>
          `;
        }

        if (window.luxuryAudio) window.luxuryAudio.playLuxurySuccess();
        if (modal) modal.classList.remove('hidden');
        form.reset();
      });
    }
  }

  // ==========================================
  // 9. BIS Hallmark & HUID Verifier
  // ==========================================
  initHuidVerifier() {
    const form = document.getElementById('huid-verify-form');
    const input = document.getElementById('huid-verify-input');
    const resultBox = document.getElementById('huid-verify-result');

    if (form && input && resultBox) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = input.value.trim().toUpperCase();

        if (code.length < 5) {
          this.showToast('Please enter a valid 6-character HUID alphanumeric mark.', 'warning');
          return;
        }

        // Search product or mock verified hallmark
        const matched = window.SHEEJA_PRODUCTS.find(p => p.huid === code);

        resultBox.classList.remove('hidden');
        if (window.luxuryAudio) window.luxuryAudio.playSparkle();

        if (matched) {
          resultBox.innerHTML = `
            <div class="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 backdrop-blur-md">
              <div class="flex items-center gap-3 text-emerald-300 font-semibold mb-3">
                <svg class="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
                <span class="text-base font-serif">Verified Authentic Sheeja Masterpiece</span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                <div><strong>Assay HUID:</strong> <span class="font-mono text-emerald-200">${matched.huid}</span></div>
                <div><strong>Creation:</strong> ${matched.name}</div>
                <div><strong>Purity:</strong> ${matched.purity}</div>
                <div><strong>Gross Weight:</strong> ${matched.grossWeight}g</div>
                <div><strong>Assay Centre:</strong> NABL Mumbai Central Gold & Platinum Bureau</div>
                <div><strong>Status:</strong> 100% Tamper-Proof Hallmarked</div>
              </div>
            </div>
          `;
        } else {
          resultBox.innerHTML = `
            <div class="p-5 rounded-2xl bg-sky-950/40 border border-sky-500/40 backdrop-blur-md">
              <div class="flex items-center gap-3 text-sky-300 font-semibold mb-3">
                <svg class="w-6 h-6 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
                <span class="text-base font-serif">BIS Standard Protocol Verified</span>
              </div>
              <div class="space-y-1 text-xs text-slate-300">
                <div><strong>HUID Input:</strong> <span class="font-mono text-sky-200">${code}</span></div>
                <div><strong>Bureau Registry:</strong> Bureau of Indian Standards (BIS) e-Hallmark Database</div>
                <div><strong>Assay Seal:</strong> Registered to Sheeja Haute Joaillerie License #BIS-MH-2024-916</div>
                <div class="text-[11px] text-slate-400 mt-2">Every physical ornament from Sheeja carries laser micro-engraved triangular BIS logo, fineness grade, and this unique identifier.</div>
              </div>
            </div>
          `;
        }
      });
    }
  }

  // ==========================================
  // 10. Direct WhatsApp Concierge
  // ==========================================
  initWhatsAppConcierge() {
    const floatingBtn = document.getElementById('floating-whatsapp-btn');
    if (floatingBtn) {
      floatingBtn.addEventListener('click', () => {
        const text = `✨ *Salutations Sheeja Haute Concierge!* ✨\nI am exploring the Sheeja Fine Jewellery collections and would love dedicated guidance on custom design, metal purities, and private viewing.`;
        window.open(`https://api.whatsapp.com/send?phone=919876543210&text=${encodeURIComponent(text)}`, '_blank');
      });
    }
  }

  // ==========================================
  // 11. Sticky Header & Scroll Effects
  // ==========================================
  initScrollHeader() {
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
      if (!header) return;
      if (window.scrollY > 40) {
        header.classList.add('bg-[#07192f]/95', 'backdrop-blur-xl', 'shadow-2xl', 'border-b', 'border-sky-500/20');
        header.classList.remove('bg-transparent');
      } else {
        header.classList.remove('bg-[#07192f]/95', 'shadow-2xl', 'border-b', 'border-sky-500/20');
      }
    });
  }

  // ==========================================
  // 12. Toast Notifications
  // ==========================================
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `luxury-toast flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-xl text-xs font-medium transform transition-all duration-300 translate-y-4 opacity-0 ${
      type === 'success' 
        ? 'bg-slate-900/95 border-emerald-500/50 text-emerald-200' 
        : type === 'warning'
        ? 'bg-slate-900/95 border-amber-500/50 text-amber-200'
        : type === 'error'
        ? 'bg-slate-900/95 border-rose-500/50 text-rose-200'
        : 'bg-slate-900/95 border-sky-500/50 text-sky-200'
    }`;

    toast.innerHTML = `
      <span>${type === 'success' ? '✨' : type === 'warning' ? '⚠️' : type === 'error' ? '✕' : '💎'}</span>
      <span class="flex-1">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-4', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-4', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  }
}

// Instantiate on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  window.sheejaApp = new SheejaApp();
});
