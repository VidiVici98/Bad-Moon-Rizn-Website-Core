// Full product JS - complete copy-paste
const colorLayer = document.getElementById('colorLayer');
const shirtImage = document.getElementById('shirtImage');
const shirtContainer = document.getElementById('shirtContainer');
const colorButtons = Array.from(document.querySelectorAll('.color-btn'));

// Color map
const colorMap = {
  white: '#ffffff',
  black: '#111111',
  grey: '#505050',
  charcoal: '#252525',
  lightGrey: '#757575',
  blue: '#3c83f6',
  lightBlue: '#8cb7f2',
  garnet: '#7D2935',
  green: '#205C40',
  odGreen: '#4B5320'
};

// Optional small filter fallbacks for non-alpha images
const fallbackFilters = {
  white: 'none',
  black: 'brightness(0) saturate(100%)',
  blue: 'sepia(0.4) saturate(3) hue-rotate(190deg) brightness(.95)',
  red: 'sepia(1) saturate(6) hue-rotate(-10deg) brightness(.94)',
  green: 'sepia(0.4) saturate(3) hue-rotate(90deg) brightness(.95)'
};

// --- Product Type Toggle ---
const productButtons = Array.from(document.querySelectorAll('.product-btn'));
const productImages = {
  shirt: {
    front: '/assets/images/shirt-test.webp',
    back: '/assets/images/shirt-test-back.webp'
  },
  hoodie: {
    front: '/assets/images/hoodie-test.webp',
    back: '/assets/images/hoodie-test-back.webp'
  }
};

// --- Pricing Setup ---
const basePrices = {
  shirt: 14.99,
  hoodie: 29.99
};

// Insert price element
const priceElement = document.createElement('p');
priceElement.classList.add('product-price');
const detailsEl = document.querySelector('.product-details');
const addToCartBtn = document.querySelector('.add-to-cart');
if (detailsEl && addToCartBtn) {
  detailsEl.insertBefore(priceElement, addToCartBtn);
}
function updateProductPrice() {
  const price = basePrices[currentProduct];
  if (priceElement) priceElement.textContent = `Price: $${price.toFixed(2)}`;
}

// --- State ---
let currentProduct = 'shirt';
let currentSide = 'front';
let activeName = 'white';

// --- Overlays Setup (hood back + front strings + design overlay) ---
let hoodOverlay = document.createElement('img');
hoodOverlay.id = 'hoodOverlay';
hoodOverlay.className = 'hood-overlay';
hoodOverlay.style.display = 'none';
hoodOverlay.style.opacity = '0';
shirtContainer.appendChild(hoodOverlay);

let frontStringsOverlay = document.createElement('img');
frontStringsOverlay.id = 'frontStringsOverlay';
frontStringsOverlay.className = 'front-strings-overlay';
frontStringsOverlay.style.display = 'none';
frontStringsOverlay.style.opacity = '0';
shirtContainer.appendChild(frontStringsOverlay);

let designOverlay = document.createElement('img');
designOverlay.id = 'designOverlay';
designOverlay.className = 'design-overlay';
designOverlay.style.opacity = '0';
shirtContainer.appendChild(designOverlay);

// Preload hood & strings images to reduce flicker
const _preload = (src) => { const i = new Image(); i.src = src; };
_preload('/assets/images/hoodie-test-back-hood.webp');
_preload('/assets/images/hoodie-test-strings.webp');

// --- Alpha detection (keeps fallback behavior) ---
function detectAlphaSupport(imgEl, sampleStep = 10) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = imgEl.src;
  img.onload = () => {
    try {
      const w = img.width;
      const h = img.height;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      let hasAlpha = false;
      for (let y = 0; y < h; y += sampleStep) {
        for (let x = 0; x < w; x += sampleStep) {
          const idx = (y * w + x) * 4;
          const alpha = data[idx + 3];
          if (alpha < 250) {
            hasAlpha = true;
            break;
          }
        }
        if (hasAlpha) break;
      }
      if (!hasAlpha) {
        shirtContainer.classList.add('no-alpha');
        console.warn('Shirt image appears to lack transparency. Using filter-based tint.');
        applyColor(activeName);
      } else {
        shirtContainer.classList.remove('no-alpha');
        applyColor(activeName);
      }
    } catch (err) {
      console.warn('Alpha check failed. Assuming transparency.', err);
      shirtContainer.classList.remove('no-alpha');
      applyColor(activeName);
    }
  };
  img.onerror = () => {
    console.warn('Could not load shirt image for alpha detection.', img.src);
    shirtContainer.classList.remove('no-alpha');
    applyColor(activeName);
  };
}

// Run initial alpha detection for the default image
detectAlphaSupport(shirtImage);

// --- Color selection & out-of-stock setup ---
const outOfStockColors = ['blue']; // mark blue OOS

function setActiveButton(btn) {
  colorButtons.forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

function pulseColorLayer() {
  colorLayer.classList.add('color-change');
  const overlayLayer = document.querySelector('.overlay-layer');
  if (overlayLayer) overlayLayer.classList.add('color-change');
  setTimeout(() => {
    colorLayer.classList.remove('color-change');
    if (overlayLayer) overlayLayer.classList.remove('color-change');
  }, 320);
}

function applyColor(name, initial = false) {
  const hex = colorMap[name] || '#ffffff';
  activeName = name;
  if (!shirtContainer.classList.contains('no-alpha')) {
    colorLayer.style.backgroundColor = hex;
    if (!initial) pulseColorLayer();
    // clear filter fallback
    shirtImage.style.filter = '';
  } else {
    // fallback for non-alpha images
    const filter = fallbackFilters[name] || 'none';
    shirtImage.style.filter = filter;
  }
}

// initialize color buttons
colorButtons.forEach(btn => {
  const name = btn.dataset.name;
  const hex = btn.dataset.color;
  if (hex) btn.style.backgroundColor = hex;

  if (outOfStockColors.includes(name)) {
    btn.classList.add('out-of-stock');
  }

  btn.addEventListener('click', (e) => {
    if (btn.classList.contains('out-of-stock')) {
      // quick feedback
      btn.classList.add('selected');
      setTimeout(() => btn.classList.remove('selected'), 1200);
      return;
    }
    setActiveButton(btn);
    applyColor(name);
  });
});

// set initial active color button if present
const initialBtn = document.querySelector(`.color-btn[data-name="${activeName}"]`);
if (initialBtn) setActiveButton(initialBtn);
applyColor(activeName, true);

// --- Design selector setup ---
const designSelect = document.getElementById('designSelect');
if (designSelect) {
  designOverlay.src = `/assets/images/${designSelect.value}`;
  designOverlay.alt = 'Shirt design overlay';
  designOverlay.setAttribute('aria-hidden', 'true');
  designOverlay.style.opacity = '1'; // show by default after load
  designOverlay.onload = () => { designOverlay.style.opacity = '1'; };

  designSelect.addEventListener('change', (e) => {
    const selected = e.target.value;
    // fade design out, then change, then fade in
    designOverlay.style.opacity = '0';
    setTimeout(() => {
      designOverlay.src = `/assets/images/${selected}`;
      designOverlay.onload = () => {
        designOverlay.style.opacity = '1';
      };
    }, 150);
  });
}

// --- Product toggle logic (shirt vs hoodie) ---
productButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const product = btn.dataset.product;
    if (!product || product === currentProduct) return;

    // update active visual
    productButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // set product, update price right away
    currentProduct = product;
    updateProductPrice();

    // fade out everything that should toggle
    [shirtImage, colorLayer, designOverlay, hoodOverlay, frontStringsOverlay].forEach(el => {
      if (el) el.style.opacity = '0';
    });

    // small timeout to let fade play
    setTimeout(() => {
      const newImage = productImages[currentProduct][currentSide];
      shirtImage.src = newImage;

      // update mask on color layer to new image (so color mask matches)
      colorLayer.style.webkitMaskImage = `url(${newImage})`;
      colorLayer.style.maskImage = `url(${newImage})`;

      // re-check alpha for the new apparel image
      detectAlphaSupport(shirtImage);

      shirtImage.onload = () => {
        // fade apparel layers and design back in
        [shirtImage, colorLayer, designOverlay].forEach(el => {
          if (el) el.style.opacity = '1';
        });

        // Show/hide overlays depending on product + side
        if (currentProduct === 'hoodie') {
          if (currentSide === 'back') {
            hoodOverlay.src = '/assets/images/hoodie-test-back-hood.webp';
            hoodOverlay.style.display = 'block';
            // small timeout gives display change a chance before opacity transition
            setTimeout(() => hoodOverlay.style.opacity = '1', 10);
            frontStringsOverlay.style.display = 'none';
          } else if (currentSide === 'front') {
            frontStringsOverlay.src = '/assets/images/hoodie-test-strings.webp';
            frontStringsOverlay.style.display = 'block';
            setTimeout(() => frontStringsOverlay.style.opacity = '1', 10);
            hoodOverlay.style.display = 'none';
          }
        } else {
          // hide hoodie-specific overlays
          hoodOverlay.style.opacity = '0';
          frontStringsOverlay.style.opacity = '0';
          // remove after fade to avoid pointer/stack problems
          setTimeout(() => {
            hoodOverlay.style.display = 'none';
            frontStringsOverlay.style.display = 'none';
          }, 310);
        }
      };
    }, 180);
  });
});

// --- Side toggle (front/back) ---
const sideButtons = Array.from(document.querySelectorAll('.side-btn'));
sideButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const side = btn.dataset.side;
    if (!side || side === currentSide) return;

    sideButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // fade out layers
    [shirtImage, colorLayer, designOverlay, hoodOverlay, frontStringsOverlay].forEach(el => {
      if (el) el.style.opacity = '0';
    });

    setTimeout(() => {
      const newImage = productImages[currentProduct][side];
      shirtImage.src = newImage;

      colorLayer.style.webkitMaskImage = `url(${newImage})`;
      colorLayer.style.maskImage = `url(${newImage})`;

      // re-check alpha for the new apparel image
      detectAlphaSupport(shirtImage);

      shirtImage.onload = () => {
        // fade apparel & design back in
        [shirtImage, colorLayer, designOverlay].forEach(el => {
          if (el) el.style.opacity = '1';
        });

        // handle overlays for hoodie
        if (currentProduct === 'hoodie') {
          if (side === 'back') {
            hoodOverlay.src = '/assets/images/hoodie-test-back-hood.webp';
            hoodOverlay.style.display = 'block';
            setTimeout(() => hoodOverlay.style.opacity = '1', 10);
            frontStringsOverlay.style.opacity = '0';
            frontStringsOverlay.style.display = 'none';
          } else if (side === 'front') {
            frontStringsOverlay.src = '/assets/images/hoodie-test-strings.webp';
            frontStringsOverlay.style.display = 'block';
            setTimeout(() => frontStringsOverlay.style.opacity = '1', 10);
            hoodOverlay.style.opacity = '0';
            setTimeout(() => hoodOverlay.style.display = 'none', 310);
          }
        } else {
          // hide any hoodie overlays when not hoodie
          hoodOverlay.style.opacity = '0';
          frontStringsOverlay.style.opacity = '0';
          setTimeout(() => {
            hoodOverlay.style.display = 'none';
            frontStringsOverlay.style.display = 'none';
          }, 310);
        }
      };

      currentSide = side;
    }, 180);
  });
});

// --- Request Modal (inline request button previously added in HTML) ---
const modalHTML = `
<div id="requestModal" class="request-modal" aria-hidden="true">
  <div class="request-modal-content">
    <span id="closeRequestModal" class="request-modal-close" role="button" aria-label="Close">&times;</span>
    <h3>Request a New Color or Design</h3>
    <form id="requestForm">
      <label>
        Your Name (optional):
        <input type="text" name="name" placeholder="John Doe">
      </label>
      <label>
        Email (optional):
        <input type="email" name="email" placeholder="you@example.com">
      </label>
      <label>
        Product Type:
        <select name="product">
          <option value="shirt">Shirt</option>
          <option value="hoodie">Hoodie</option>
        </select>
      </label>
      <label>
        Desired Color/Design:
        <input type="text" name="request" placeholder="e.g., Purple / New Goat Design">
      </label>
      <button type="submit">Submit Request</button>
    </form>
  </div>
</div>
`;
document.body.insertAdjacentHTML('beforeend', modalHTML);

// Hook modal buttons (assumes a #requestOptionBtn exists in your page)
const requestBtn = document.getElementById('requestOptionBtn');
if (requestBtn) {
  requestBtn.addEventListener('click', () => {
    const modal = document.getElementById('requestModal');
    if (modal) {
      modal.style.display = 'flex';
      modal.setAttribute('aria-hidden', 'false');
    }
  });
}
const closeRequestModalBtn = document.getElementById('closeRequestModal');
if (closeRequestModalBtn) {
  closeRequestModalBtn.addEventListener('click', () => {
    const modal = document.getElementById('requestModal');
    if (modal) {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
    }
  });
}
const requestModal = document.getElementById('requestModal');
if (requestModal) {
  requestModal.addEventListener('click', (e) => {
    if (e.target.id === 'requestModal') {
      requestModal.style.display = 'none';
      requestModal.setAttribute('aria-hidden', 'true');
    }
  });
}
const requestForm = document.getElementById('requestForm');
if (requestForm) {
  requestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert("Thanks! We'll consider your request.");
    if (requestModal) {
      requestModal.style.display = 'none';
      requestModal.setAttribute('aria-hidden', 'true');
    }
    e.target.reset();
  });
}

// expose some things for debugging in console if needed
window._productState = () => ({ currentProduct, currentSide, activeName });
