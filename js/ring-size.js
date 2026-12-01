/**
 * Sheeja Fine Jewellery — Interactive Ring Size Guide & Simulator
 * Real-time visual ring size simulator with diameter slider (14mm to 22mm),
 * calibrated SVG ring preview, and Indian, US, and UK size conversions.
 */

// Comprehensive International Ring Sizing Chart
const RING_SIZE_DATA = [
  { diameter: 14.1, circumference: 44.2, indian: 6, us: 3.0, uk: 'F' },
  { diameter: 14.5, circumference: 45.5, indian: 7, us: 3.5, uk: 'G' },
  { diameter: 14.9, circumference: 46.8, indian: 8, us: 4.0, uk: 'H' },
  { diameter: 15.3, circumference: 48.0, indian: 9, us: 4.5, uk: 'I' },
  { diameter: 15.7, circumference: 49.3, indian: 10, us: 5.0, uk: 'J' },
  { diameter: 16.1, circumference: 50.6, indian: 11, us: 5.5, uk: 'K' },
  { diameter: 16.5, circumference: 51.9, indian: 12, us: 6.0, uk: 'L' },
  { diameter: 16.9, circumference: 53.1, indian: 13, us: 6.5, uk: 'M' },
  { diameter: 17.3, circumference: 54.4, indian: 14, us: 7.0, uk: 'N' },
  { diameter: 17.7, circumference: 55.7, indian: 15, us: 7.5, uk: 'O' },
  { diameter: 18.1, circumference: 57.0, indian: 16, us: 8.0, uk: 'P' },
  { diameter: 18.5, circumference: 58.3, indian: 17, us: 8.5, uk: 'Q' },
  { diameter: 18.9, circumference: 59.5, indian: 18, us: 9.0, uk: 'R' },
  { diameter: 19.4, circumference: 60.8, indian: 19, us: 9.5, uk: 'S' },
  { diameter: 19.8, circumference: 62.1, indian: 20, us: 10.0, uk: 'T' },
  { diameter: 20.2, circumference: 63.4, indian: 21, us: 10.5, uk: 'U' },
  { diameter: 20.6, circumference: 64.6, indian: 22, us: 11.0, uk: 'V' },
  { diameter: 21.0, circumference: 65.9, indian: 23, us: 11.5, uk: 'W' },
  { diameter: 21.4, circumference: 67.2, indian: 24, us: 12.0, uk: 'X' },
  { diameter: 21.8, circumference: 68.5, indian: 25, us: 12.5, uk: 'Y' },
  { diameter: 22.2, circumference: 69.7, indian: 26, us: 13.0, uk: 'Z' }
];

class RingSizeSimulator {
  constructor() {
    this.slider = document.getElementById('ring-diameter-slider');
    this.diameterDisplay = document.getElementById('ring-diameter-val');
    this.circumferenceDisplay = document.getElementById('ring-circumference-val');
    this.indianSizeDisplay = document.getElementById('ring-indian-size');
    this.usSizeDisplay = document.getElementById('ring-us-size');
    this.ukSizeDisplay = document.getElementById('ring-uk-size');
    this.ringCircle = document.getElementById('ring-visual-circle');
    this.tableBody = document.getElementById('ring-size-table-body');
    this.quickButtons = document.querySelectorAll('.ring-preset-btn');
    this.confirmBtn = document.getElementById('ring-confirm-size-btn');

    this.selectedSize = null;
    this.init();
  }

  init() {
    if (!this.slider) return;

    this.renderConversionTable();

    this.slider.addEventListener('input', (e) => {
      this.updateFromDiameter(parseFloat(e.target.value));
    });

    this.quickButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.quickButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const diam = parseFloat(btn.dataset.diameter);
        if (this.slider) this.slider.value = diam;
        if (window.luxuryAudio) window.luxuryAudio.playTink();
        this.updateFromDiameter(diam);
      });
    });

    if (this.confirmBtn) {
      this.confirmBtn.addEventListener('click', () => {
        if (!this.selectedSize) return;
        localStorage.setItem('sheeja_saved_ring_size', JSON.stringify(this.selectedSize));
        if (window.luxuryAudio) window.luxuryAudio.playSparkle();
        if (window.sheejaApp) {
          window.sheejaApp.showToast(`Saved preference: Indian Size ${this.selectedSize.indian} (US ${this.selectedSize.us})!`, 'success');
        }
      });
    }

    // Default to Indian size 14 (17.3mm)
    this.updateFromDiameter(17.3);
  }

  findClosestSize(diameter) {
    let closest = RING_SIZE_DATA[0];
    let minDiff = Math.abs(diameter - closest.diameter);

    for (let i = 1; i < RING_SIZE_DATA.length; i++) {
      const diff = Math.abs(diameter - RING_SIZE_DATA[i].diameter);
      if (diff < minDiff) {
        minDiff = diff;
        closest = RING_SIZE_DATA[i];
      }
    }
    return closest;
  }

  updateFromDiameter(diameter) {
    const size = this.findClosestSize(diameter);
    this.selectedSize = size;

    if (this.diameterDisplay) this.diameterDisplay.textContent = `${diameter.toFixed(1)} mm`;
    if (this.circumferenceDisplay) this.circumferenceDisplay.textContent = `${(diameter * Math.PI).toFixed(1)} mm`;
    if (this.indianSizeDisplay) this.indianSizeDisplay.textContent = size.indian;
    if (this.usSizeDisplay) this.usSizeDisplay.textContent = size.us.toFixed(1);
    if (this.ukSizeDisplay) this.ukSizeDisplay.textContent = size.uk;

    // Scale visual ring circle
    if (this.ringCircle) {
      // Map 14mm-22.2mm to physical pixel scale (approx 120px to 210px for visual clarity)
      const pxSize = 90 + (diameter - 14) * 14;
      this.ringCircle.style.width = `${pxSize}px`;
      this.ringCircle.style.height = `${pxSize}px`;
    }

    // Highlight row in table
    if (this.tableBody) {
      const rows = this.tableBody.querySelectorAll('tr');
      rows.forEach(r => {
        if (r.dataset.indian === String(size.indian)) {
          r.classList.add('table-row-active');
        } else {
          r.classList.remove('table-row-active');
        }
      });
    }
  }

  renderConversionTable() {
    if (!this.tableBody) return;
    this.tableBody.innerHTML = RING_SIZE_DATA.map(item => `
      <tr data-indian="${item.indian}" class="cursor-pointer transition-colors hover:bg-sky-500/10" onclick="window.ringSimulator.updateFromDiameter(${item.diameter}); document.getElementById('ring-diameter-slider').value=${item.diameter};">
        <td class="py-2 px-3 font-semibold text-sky-300">Size ${item.indian}</td>
        <td class="py-2 px-3 text-slate-200">${item.us.toFixed(1)}</td>
        <td class="py-2 px-3 text-slate-200">${item.uk}</td>
        <td class="py-2 px-3 text-slate-300">${item.diameter.toFixed(1)} mm</td>
        <td class="py-2 px-3 text-slate-400">${item.circumference.toFixed(1)} mm</td>
      </tr>
    `).join('');
  }
}

window.RingSizeSimulator = RingSizeSimulator;
