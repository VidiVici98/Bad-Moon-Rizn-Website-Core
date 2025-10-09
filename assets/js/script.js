// ===============================
// Full Product JS - Complete Copy-Paste
// ===============================
const colorLayer = document.getElementById('colorLayer');
const shirtImage = document.getElementById('shirtImage');
const shirtContainer = document.getElementById('shirtContainer');
const colorButtons = Array.from(document.querySelectorAll('.color-btn'));

// --- Color Map ---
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

// --- Fallback filters for non-alpha images ---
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

// --- Pricing ---
const basePrices = {
  shirt: 14.99,
  hoodie: 29.99
};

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

// --- Overlays (hood, strings, design) ---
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

// Preload images
['/assets/images/hoodie-test-back-hood.webp', '/assets/images/hoodie-test-strings.webp']
  .forEach(src => { const i = new Image(); i.src = src; });

// --- Alpha detection ---
function detectAlphaSupport(imgEl, sampleStep = 10) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = imgEl.src;
  img.onload = () => {
    try {
      const w = img.width, h = img.height;
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      let hasAlpha = false;
      for (let y = 0; y < h; y += sampleStep) {
        for (let x = 0; x < w; x += sampleStep) {
          if (data[(y * w + x) * 4 + 3] < 250) { hasAlpha = true; break; }
        }
        if (hasAlpha) break;
      }
      if (!hasAlpha) {
        shirtContainer.classList.add('no-alpha');
        console.warn('Image has no transparency. Using filters.');
      } else {
        shirtContainer.classList.remove('no-alpha');
      }
      applyColor(activeName);
    } catch (err) {
      console.warn('Alpha check failed, assuming transparency.', err);
      shirtContainer.classList.remove('no-alpha');
      applyColor(activeName);
    }
  };
}

// Initial alpha detection
detectAlphaSupport(shirtImage);

// --- Color selection setup ---
const outOfStockColors = ['blue']; // Example OOS
function setActiveButton(btn) {
  colorButtons.forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}
function pulseColorLayer() {
  colorLayer.classList.add('color-change');
  setTimeout(() => colorLayer.classList.remove('color-change'), 320);
}
function applyColor(name, initial = false) {
  const hex = colorMap[name] || '#fff';
  activeName = name;
  if (!shirtContainer.classList.contains('no-alpha')) {
    colorLayer.style.backgroundColor = hex;
    if (!initial) pulseColorLayer();
    shirtImage.style.filter = '';
  } else {
    shirtImage.style.filter = fallbackFilters[name] || 'none';
  }
}
colorButtons.forEach(btn => {
  const name = btn.dataset.name;
  const hex = btn.dataset.color;
  if (hex) btn.style.backgroundColor = hex;
  if (outOfStockColors.includes(name)) btn.classList.add('out-of-stock');
  btn.addEventListener('click', () => {
    if (btn.classList.contains('out-of-stock')) {
      btn.classList.add('selected');
      setTimeout(() => btn.classList.remove('selected'), 1200);
      return;
    }
    setActiveButton(btn);
    applyColor(name);
  });
});
const initialBtn = document.querySelector(`.color-btn[data-name="${activeName}"]`);
if (initialBtn) setActiveButton(initialBtn);
applyColor(activeName, true);

// --- Design selector ---
const designSelect = document.getElementById('designSelect');
if (designSelect) {
  const updateDesign = (src) => {
    designOverlay.style.opacity = '0';
    setTimeout(() => {
      designOverlay.src = `/assets/images/${src}`;
      designOverlay.onload = () => { designOverlay.style.opacity = '1'; };
    }, 150);
  };
  designOverlay.src = `/assets/images/${designSelect.value}`;
  designOverlay.onload = () => (designOverlay.style.opacity = '1');
  designSelect.addEventListener('change', (e) => updateDesign(e.target.value));
}

// --- Product type toggle (shirt/hoodie) ---
productButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const product = btn.dataset.product;
    if (!product || product === currentProduct) return;
    productButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentProduct = product;
    updateProductPrice();
    [shirtImage, colorLayer, designOverlay, hoodOverlay, frontStringsOverlay].forEach(el => el.style.opacity = '0');
    setTimeout(() => {
      const newImage = productImages[currentProduct][currentSide];
      shirtImage.src = newImage;
      colorLayer.style.webkitMaskImage = `url(${newImage})`;
      colorLayer.style.maskImage = `url(${newImage})`;
      detectAlphaSupport(shirtImage);
      shirtImage.onload = () => {
        [shirtImage, colorLayer, designOverlay].forEach(el => el.style.opacity = '1');
        if (currentProduct === 'hoodie') {
          if (currentSide === 'back') {
            hoodOverlay.src = '/assets/images/hoodie-test-back-hood.webp';
            hoodOverlay.style.display = 'block';
            setTimeout(() => hoodOverlay.style.opacity = '1', 10);
            frontStringsOverlay.style.display = 'none';
          } else {
            frontStringsOverlay.src = '/assets/images/hoodie-test-strings.webp';
            frontStringsOverlay.style.display = 'block';
            setTimeout(() => frontStringsOverlay.style.opacity = '1', 10);
            hoodOverlay.style.display = 'none';
          }
        } else {
          hoodOverlay.style.opacity = '0';
          frontStringsOverlay.style.opacity = '0';
          setTimeout(() => {
            hoodOverlay.style.display = 'none';
            frontStringsOverlay.style.display = 'none';
          }, 300);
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
    [shirtImage, colorLayer, designOverlay, hoodOverlay, frontStringsOverlay].forEach(el => el.style.opacity = '0');
    setTimeout(() => {
      const newImage = productImages[currentProduct][side];
      shirtImage.src = newImage;
      colorLayer.style.webkitMaskImage = `url(${newImage})`;
      colorLayer.style.maskImage = `url(${newImage})`;
      detectAlphaSupport(shirtImage);
      shirtImage.onload = () => {
        [shirtImage, colorLayer, designOverlay].forEach(el => el.style.opacity = '1');
        if (currentProduct === 'hoodie') {
          if (side === 'back') {
            hoodOverlay.src = '/assets/images/hoodie-test-back-hood.webp';
            hoodOverlay.style.display = 'block';
            setTimeout(() => hoodOverlay.style.opacity = '1', 10);
            frontStringsOverlay.style.display = 'none';
          } else {
            frontStringsOverlay.src = '/assets/images/hoodie-test-strings.webp';
            frontStringsOverlay.style.display = 'block';
            setTimeout(() => frontStringsOverlay.style.opacity = '1', 10);
            hoodOverlay.style.display = 'none';
          }
        } else {
          hoodOverlay.style.opacity = '0';
          frontStringsOverlay.style.opacity = '0';
          setTimeout(() => {
            hoodOverlay.style.display = 'none';
            frontStringsOverlay.style.display = 'none';
          }, 300);
        }
      };
      currentSide = side;
    }, 180);
  });
});

// --- Add to Cart ---
if (addToCartBtn) {
  addToCartBtn.addEventListener('click', () => {
    const selectedDesign = designSelect?.value || 'default-design.webp';
    const title = document.querySelector('.product-title')?.innerText.trim() || 'Unnamed Product';
    const price = basePrices[currentProduct] || 0;

    const item = {
      id: `${currentProduct}-${activeName}-${selectedDesign}-${currentSide}`,
      title,
      type: currentProduct,
      color: activeName,
      side: currentSide,
      design: selectedDesign,
      quantity: 1,
      price,
      image: `/assets/images/${currentProduct}-test-${currentSide}.webp`
    };

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = cart.find(i => i.id === item.id);
    if (existing) existing.quantity++;
    else cart.push(item);

    localStorage.setItem('cart', JSON.stringify(cart));

    addToCartBtn.textContent = 'Added!';
    addToCartBtn.disabled = true;
    setTimeout(() => {
      addToCartBtn.textContent = 'Add to Cart';
      addToCartBtn.disabled = false;
    }, 1500);
  });
}

// --- Request Modal ---
const modalHTML = `
<div id="requestModal" class="request-modal" aria-hidden="true">
  <div class="request-modal-content">
    <span id="closeRequestModal" class="request-modal-close" role="button" aria-label="Close">&times;</span>
    <h3>Request a New Color or Design</h3>
    <form id="requestForm">
      <label>Your Name (optional): <input type="text" name="name" placeholder="John Doe"></label>
      <label>Email (optional): <input type="email" name="email" placeholder="you@example.com"></label>
      <label>Product Type:
        <select name="product">
          <option value="shirt">Shirt</option>
          <option value="hoodie">Hoodie</option>
        </select>
      </label>
      <label>Desired Color/Design:
        <input type="text" name="request" placeholder="e.g., Purple / New Goat Design">
      </label>
      <button type="submit">Submit Request</button>
    </form>
  </div>
</div>`;
document.body.insertAdjacentHTML('beforeend', modalHTML);

const requestBtn = document.getElementById('requestOptionBtn');
if (requestBtn) {
  requestBtn.addEventListener('click', () => {
    const modal = document.getElementById('requestModal');
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
  });
}
const closeRequestModalBtn = document.getElementById('closeRequestModal');
if (closeRequestModalBtn) {
  closeRequestModalBtn.addEventListener('click', () => {
    const modal = document.getElementById('requestModal');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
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
    requestModal.style.display = 'none';
    requestModal.setAttribute('aria-hidden', 'true');
    e.target.reset();
  });
}

// Debug helper
window._productState = () => ({ currentProduct, currentSide, activeName });
