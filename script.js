/*
  Behavior:
  - Uses a masked colored overlay to recolor the shirt image (recommended; preserves texture).
  - If the PNG lacks alpha (no transparent background), JS detects that and falls back by
    applying console guidance and using a simple filter-based tint on the image.
*/

const colorLayer = document.getElementById('colorLayer');
const shirtImage = document.getElementById('shirtImage');
const shirtContainer = document.getElementById('shirtContainer');
const colorButtons = Array.from(document.querySelectorAll('.color-btn'));

// color map (hex) - easy to expand
const colorMap = {
  white: '#ffffff',
  black: '#111111',
  blue: '#3b82f6',
  red: '#ef4444',
  green: '#16a34a'
};

// Optional small filter fallbacks for non-alpha images (not perfect; varies by image)
const fallbackFilters = {
  white: 'none',
  black: 'brightness(0) saturate(100%)',
  blue: 'sepia(0.4) saturate(3) hue-rotate(190deg) brightness(.95)',
  red: 'sepia(1) saturate(6) hue-rotate(-10deg) brightness(.94)',
  green: 'sepia(0.4) saturate(3) hue-rotate(90deg) brightness(.95)'
};

// set initial color
let activeName = 'white';
applyColor('white', true);

// button events
colorButtons.forEach(btn => {
  const name = btn.dataset.name;
  const hex = btn.dataset.color;

  // paint the button to match its color
  btn.style.backgroundColor = hex;

  btn.addEventListener('click', () => {
    setActiveButton(btn);
    applyColor(name);
  });
});

function setActiveButton(btn) {
  colorButtons.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// small "pop" visual for the overlay
function pulseColorLayer() {
  colorLayer.classList.add('color-change');
  setTimeout(() => colorLayer.classList.remove('color-change'), 320);
}

/* Primary function: apply color using the mask-overlay method.
   If the container has the `.no-alpha` fallback class, we apply CSS filters instead. */
function applyColor(name, initial = false) {
  const hex = colorMap[name] || '#ffffff';
  activeName = name;

  // If mask overlay is available, just change its background color
  if (!shirtContainer.classList.contains('no-alpha')) {
    colorLayer.style.backgroundColor = hex;
    if (!initial) pulseColorLayer();
    // remove any image filters if previously applied
    shirtImage.style.filter = '';
  } else {
    // fallback: colorizing via filters (not as accurate; depends on source image)
    const filter = fallbackFilters[name] || 'none';
    shirtImage.style.filter = filter;
  }
}

/* Detect whether the PNG has transparency (alpha).
   If *no* alpha channel is found we add `.no-alpha` to the container (fallback mode).
   We sample pixels on a canvas (safest for same-origin images).
*/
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

      // sample pixels at an interval to avoid heavy loops
      let hasAlpha = false;
      for (let y = 0; y < h; y += sampleStep) {
        for (let x = 0; x < w; x += sampleStep) {
          const idx = (y * w + x) * 4;
          const alpha = data[idx + 3]; // alpha 0..255
          if (alpha < 250) { // some images may have near-opaque anti-aliased edges
            hasAlpha = true;
            break;
          }
        }
        if (hasAlpha) break;
      }

      if (!hasAlpha) {
        shirtContainer.classList.add('no-alpha');
        console.warn('Shirt image appears to lack transparency (alpha). The mask-based recolor needs a PNG with transparent background. Falling back to a filter-based tint. For best results: export your shirt PNG with a transparent background (PNG-24, alpha).');
        // re-apply currently active color to use fallback filters
        applyColor(activeName);
      } else {
        // good: we can use the mask overlay approach
        shirtContainer.classList.remove('no-alpha');
        applyColor(activeName);
      }

    } catch (err) {
      // CORS or other errors when drawing to canvas
      console.warn('Could not check image alpha (CORS or security restriction). Assuming image has transparency. If colorization fails, ensure the PNG is same-origin and has transparent background.', err);
      shirtContainer.classList.remove('no-alpha');
      applyColor(activeName);
    }
  };

  img.onerror = () => {
    console.warn('Could not load shirt image for alpha detection. Make sure the path is correct: ', img.src);
    shirtContainer.classList.remove('no-alpha');
    applyColor(activeName);
  };
}

// run detection (no-op if CORS blocks it — handled in catch)
detectAlphaSupport(shirtImage);
