const colorLayer = document.getElementById('colorLayer');
const shirtImage = document.getElementById('shirtImage');
const shirtContainer = document.getElementById('shirtContainer');
const colorButtons = Array.from(document.querySelectorAll('.color-btn'));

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

const priceElement = document.createElement('p');
priceElement.classList.add('product-price');
document
  .querySelector('.product-details')
  .insertBefore(priceElement, document.querySelector('.add-to-cart'));

function updateProductPrice() {
  const price = basePrices[currentProduct];
  priceElement.textContent = `Price: $${price.toFixed(2)}`;
}

// --- State ---
let currentProduct = 'shirt';
let currentSide = 'front';

// --- Product Toggle Logic ---
productButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const product = btn.dataset.product;
    if (product === currentProduct) return;

    // Update active button
    productButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Update product first, then price
    currentProduct = product;
    updateProductPrice();

    // Fade out
    shirtImage.style.opacity = '0';
    colorLayer.style.opacity = '0';

    setTimeout(() => {
      const newImage = productImages[currentProduct][currentSide];
      shirtImage.src = newImage;

      colorLayer.style.webkitMaskImage = `url(${newImage})`;
      colorLayer.style.maskImage = `url(${newImage})`;

      shirtImage.onload = () => {
        shirtImage.style.opacity = '1';
        colorLayer.style.opacity = '1';
      };
    }, 180);
  });
});

// --- Out-of-stock Setup ---
const outOfStockColors = ['blue']; // list of colors that are currently out of stock

// --- Color Selection ---
let activeName = 'white';
applyColor('white', true);
updateProductPrice();

colorButtons.forEach(btn => {
  const name = btn.dataset.name;
  const hex = btn.dataset.color;
  btn.style.backgroundColor = hex;

  // Apply out-of-stock class if necessary
  if (outOfStockColors.includes(name)) {
    btn.classList.add('out-of-stock');
  }

  btn.addEventListener('click', () => {
    if (btn.classList.contains('out-of-stock')) {
      // Show temporary tooltip
      btn.classList.add('selected');
      setTimeout(() => btn.classList.remove('selected'), 1200);
      return; // prevent selection
    }
    setActiveButton(btn);
    applyColor(name);
  });
});

function setActiveButton(btn) {
  colorButtons.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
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
    shirtImage.style.filter = '';
  } else {
    const filter = fallbackFilters[name] || 'none';
    shirtImage.style.filter = filter;
  }
}

// --- Alpha Detection ---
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
detectAlphaSupport(shirtImage);

// --- Design Selector ---
const designSelect = document.getElementById('designSelect');
let designOverlay = document.createElement('img');
designOverlay.id = 'designOverlay';
designOverlay.className = 'design-overlay';
shirtContainer.appendChild(designOverlay);

designOverlay.src = `assets/images/${designSelect.value}`;
designOverlay.alt = 'Shirt design overlay';
designOverlay.setAttribute('aria-hidden', 'true');

designSelect.addEventListener('change', (e) => {
  const selected = e.target.value;
  designOverlay.style.opacity = '0';
  setTimeout(() => {
    designOverlay.src = `assets/images/${selected}`;
    designOverlay.onload = () => {
      designOverlay.style.opacity = '1';
    };
  }, 150);
});

// --- Side Toggle ---
const sideButtons = Array.from(document.querySelectorAll('.side-btn'));

sideButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const side = btn.dataset.side;
    if (side === currentSide) return;

    // Update button state
    sideButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Fade out
    shirtImage.style.opacity = '0';
    colorLayer.style.opacity = '0';

    setTimeout(() => {
      const newImage = productImages[currentProduct][side];
      shirtImage.src = newImage;

      colorLayer.style.webkitMaskImage = `url(${newImage})`;
      colorLayer.style.maskImage = `url(${newImage})`;

      shirtImage.onload = () => {
        shirtImage.style.opacity = '1';
        colorLayer.style.opacity = '1';
      };

      currentSide = side;
    }, 180);
  });
});
