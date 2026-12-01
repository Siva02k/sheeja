/**
 * Sheeja Fine Jewellery — Live Metal Price Calculator
 * Transparent pricing calculation with purity, weight, making charges & statutory 3% GST.
 */

class MetalPriceCalculator {
  constructor() {
    this.puritySelect = document.getElementById('calc-purity');
    this.weightInput = document.getElementById('calc-weight');
    this.weightSlider = document.getElementById('calc-weight-slider');
    this.makingSlider = document.getElementById('calc-making');
    this.makingValueDisplay = document.getElementById('calc-making-val');
    
    // Outputs
    this.ratePerGramOut = document.getElementById('calc-rate-per-gram');
    this.baseMetalOut = document.getElementById('calc-base-metal');
    this.makingChargesOut = document.getElementById('calc-making-charges');
    this.gstOut = document.getElementById('calc-gst');
    this.totalEstimateOut = document.getElementById('calc-total-estimate');

    // Buttons
    this.addToBagBtn = document.getElementById('calc-add-to-bag');
    this.whatsappQuoteBtn = document.getElementById('calc-whatsapp-quote');
    this.presetPills = document.querySelectorAll('.calc-weight-pill');
    this.makingPresetButtons = document.querySelectorAll('.making-preset-btn');

    this.currentQuote = null;
    this.init();
  }

  init() {
    if (!this.puritySelect || !this.weightInput) return;

    // Listeners
    this.puritySelect.addEventListener('change', () => this.calculate());
    
    this.weightInput.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 0;
      if (this.weightSlider) this.weightSlider.value = Math.min(val, 100);
      this.calculate();
    });

    if (this.weightSlider) {
      this.weightSlider.addEventListener('input', (e) => {
        this.weightInput.value = e.target.value;
        this.calculate();
      });
    }

    if (this.makingSlider) {
      this.makingSlider.addEventListener('input', (e) => {
        if (this.makingValueDisplay) {
          this.makingValueDisplay.textContent = `${e.target.value}%`;
        }
        this.calculate();
      });
    }

    // Weight quick pills
    this.presetPills.forEach(pill => {
      pill.addEventListener('click', () => {
        this.presetPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const w = parseFloat(pill.dataset.weight);
        this.weightInput.value = w;
        if (this.weightSlider) this.weightSlider.value = Math.min(w, 100);
        if (window.luxuryAudio) window.luxuryAudio.playTink();
        this.calculate();
      });
    });

    // Craftsmanship preset buttons
    this.makingPresetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.makingPresetButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const pct = parseFloat(btn.dataset.making);
        if (this.makingSlider) this.makingSlider.value = pct;
        if (this.makingValueDisplay) this.makingValueDisplay.textContent = `${pct}%`;
        if (window.luxuryAudio) window.luxuryAudio.playTink();
        this.calculate();
      });
    });

    // Actions
    if (this.addToBagBtn) {
      this.addToBagBtn.addEventListener('click', () => this.addCustomQuoteToCart());
    }

    if (this.whatsappQuoteBtn) {
      this.whatsappQuoteBtn.addEventListener('click', () => this.sendWhatsAppQuote());
    }

    // Initial calculation
    this.calculate();
  }

  getRateForPurity(purityKey) {
    const rates = window.LIVE_BULLION_RATES;
    switch (purityKey) {
      case 'gold24k': return rates.gold24k.ratePerGramINR;
      case 'gold22k': return rates.gold22k.ratePerGramINR;
      case 'gold18k': return rates.gold18k.ratePerGramINR;
      case 'silver925': return rates.silver925.ratePerGramINR;
      case 'silver999': return rates.silver999.ratePerGramINR;
      case 'platinum950': return rates.platinum950.ratePerGramINR;
      default: return rates.gold22k.ratePerGramINR;
    }
  }

  getPurityLabel(purityKey) {
    switch (purityKey) {
      case 'gold24k': return '24K Gold (999.9 Fine)';
      case 'gold22k': return '22K Gold (916 BIS Hallmark)';
      case 'gold18k': return '18K Rose/White Gold (750)';
      case 'silver925': return '925 Sterling Silver';
      case 'silver999': return '999 Fine Pure Silver';
      case 'platinum950': return 'Pt950 Platinum (PGI Certified)';
      default: return '22K Gold';
    }
  }

  calculate() {
    const purityKey = this.puritySelect.value;
    const ratePerGram = this.getRateForPurity(purityKey);
    const weight = Math.max(0, parseFloat(this.weightInput.value) || 0);
    const makingPct = parseFloat(this.makingSlider ? this.makingSlider.value : 12);

    const baseMetalValueINR = weight * ratePerGram;
    const makingChargesINR = baseMetalValueINR * (makingPct / 100);
    const subtotalINR = baseMetalValueINR + makingChargesINR;
    const gstINR = subtotalINR * 0.03;
    const totalEstimateINR = subtotalINR + gstINR;

    this.currentQuote = {
      purityKey,
      purityLabel: this.getPurityLabel(purityKey),
      ratePerGramINR: ratePerGram,
      weight,
      makingPct,
      baseMetalValueINR,
      makingChargesINR,
      gstINR,
      totalEstimateINR
    };

    // Render formatted currency
    const format = (amt) => window.sheejaApp ? window.sheejaApp.formatCurrency(amt) : `₹${Math.round(amt).toLocaleString('en-IN')}`;

    if (this.ratePerGramOut) this.ratePerGramOut.textContent = `${format(ratePerGram)} / gram`;
    if (this.baseMetalOut) this.baseMetalOut.textContent = format(baseMetalValueINR);
    if (this.makingChargesOut) this.makingChargesOut.textContent = `${format(makingChargesINR)} (${makingPct}%)`;
    if (this.gstOut) this.gstOut.textContent = `${format(gstINR)} (3% GST)`;
    if (this.totalEstimateOut) this.totalEstimateOut.textContent = format(totalEstimateINR);
  }

  addCustomQuoteToCart() {
    if (!this.currentQuote || this.currentQuote.weight <= 0) {
      if (window.sheejaApp) window.sheejaApp.showToast('Please enter a valid weight in grams.', 'warning');
      return;
    }

    const customProduct = {
      id: `custom-quote-${Date.now()}`,
      name: `Bespoke ${this.currentQuote.purityLabel} Custom Piece`,
      tagline: `Custom atelier estimate: ${this.currentQuote.weight}g @ ${this.currentQuote.makingPct}% making charges`,
      purity: this.currentQuote.purityLabel,
      grossWeight: this.currentQuote.weight,
      netWeight: this.currentQuote.weight,
      basePriceINR: Math.round(this.currentQuote.totalEstimateINR),
      image: this.getPlaceholderImageForPurity(this.currentQuote.purityKey),
      isCustomQuote: true,
      huid: 'BESPOKE-ATELIER'
    };

    if (window.sheejaApp) {
      window.sheejaApp.addToCart(customProduct);
      window.sheejaApp.showToast('Bespoke estimation added to your Luxury Bag!', 'success');
    }
  }

  getPlaceholderImageForPurity(purityKey) {
    if (purityKey.startsWith('gold')) {
      return 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80';
    } else if (purityKey.startsWith('silver')) {
      return 'https://images.unsplash.com/photo-1598560917505-59a3ad559071?auto=format&fit=crop&w=600&q=80';
    } else {
      return 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=600&q=80';
    }
  }

  sendWhatsAppQuote() {
    if (!this.currentQuote || this.currentQuote.weight <= 0) return;
    const format = (amt) => window.sheejaApp ? window.sheejaApp.formatCurrency(amt) : `₹${Math.round(amt).toLocaleString('en-IN')}`;

    const text = 
`✨ *Sheeja Fine Jewellery — Bespoke Price Estimation* ✨
━━━━━━━━━━━━━━━━━━━━
💎 *Metal Purity:* ${this.currentQuote.purityLabel}
⚖️ *Weight:* ${this.currentQuote.weight} grams
📊 *Bullion Rate:* ${format(this.currentQuote.ratePerGramINR)} / gram
🪙 *Base Metal Value:* ${format(this.currentQuote.baseMetalValueINR)}
🔨 *Artisan Making Charges:* ${format(this.currentQuote.makingChargesINR)} (${this.currentQuote.makingPct}%)
🏛️ *Statutory 3% GST:* ${format(this.currentQuote.gstINR)}
━━━━━━━━━━━━━━━━━━━━
🌟 *Total Estimated Value:* ${format(this.currentQuote.totalEstimateINR)}

Kindly connect me with an Atelier Master Gemmologist for customization and insured delivery details.`;

    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?phone=919876543210&text=${encoded}`, '_blank');
  }
}

window.MetalPriceCalculator = MetalPriceCalculator;
