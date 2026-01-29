// ===============================
// Full Product JS with Inventory & Sizes
// ===============================

// Configuration for WordPress integration
const CONFIG = {
  useWordPress: false, // Set to true to enable WordPress integration
  wordPressURL: 'https://your-wordpress-site.com/wp-json/wp/v2'
};

// Data loaded from JSON files
let colorsData = [];
let designsData = [];

// Load data from JSON files
async function loadProductData() {
  try {
    const [colorsRes, designsRes, inventoryRes] = await Promise.all([
      fetch('./data/colors.json'),
      fetch('./data/designs.json'),
      fetch('./data/inventory.json').catch(() => null)
    ]);
    
    const colorsJSON = await colorsRes.json();
    const designsJSON = await designsRes.json();
    
    colorsData = colorsJSON.colors || [];
    designsData = designsJSON.designs || [];
    
    // Load inventory if available
    if (inventoryRes && inventoryRes.ok) {
      const inventoryJSON = await inventoryRes.json();
      if (inventoryJSON.inventory) {
        Object.assign(inventory, inventoryJSON.inventory);
        console.log('Loaded inventory from JSON');
      }
    }
    
    console.log('Loaded colors:', colorsData.length);
    console.log('Loaded designs:', designsData.length);
    
    // Populate UI with loaded data
    populateDesignDropdown();
    populateColorButtons();
  } catch (error) {
    console.error('Error loading product data:', error);
  }
}

// Populate design dropdown from designs.json
function populateDesignDropdown() {
  const designSelect = document.getElementById('designSelect');
  if (!designSelect || designsData.length === 0) return;
  
  // Clear existing options
  designSelect.innerHTML = '';
  
  // Add options from designsData
  designsData.forEach(design => {
    const option = document.createElement('option');
    option.value = design.image;
    option.textContent = design.title;
    designSelect.appendChild(option);
  });
  
  console.log('Populated design dropdown with', designsData.length, 'designs');
}

// Populate color buttons from colors.json
function populateColorButtons() {
  const colorSelector = document.querySelector('.color-selector');
  if (!colorSelector || colorsData.length === 0) return;
  
  // Clear existing buttons
  colorSelector.innerHTML = '';
  
  // Add buttons from colorsData
  colorsData.forEach(color => {
    const button = document.createElement('button');
    button.className = 'color-btn';
    button.setAttribute('data-color', color['data-color']);
    button.setAttribute('data-name', color['data-name']);
    button.setAttribute('title', color.title);
    button.setAttribute('aria-label', color.title);
    button.style.backgroundColor = color['data-color'];
    colorSelector.appendChild(button);
  });
  
  console.log('Populated color buttons with', colorsData.length, 'colors');
  
  // Re-initialize color button listeners after population
  initializeColorButtons();
}

const colorLayer = document.getElementById('colorLayer');
const shirtImage = document.getElementById('shirtImage');
const shirtContainer = document.getElementById('shirtContainer');
const productButtons = Array.from(document.querySelectorAll('.product-btn'));
const sideButtons = Array.from(document.querySelectorAll('.side-btn'));
const sizeButtons = Array.from(document.querySelectorAll('.size-btn'));
const addToCartBtn = document.querySelector('.add-to-cart');
const detailsEl = document.querySelector('.product-details');

// --- Inventory ---
// product -> color -> size -> stock count
const inventory = {
  shirt: {
    white: { S: 5, M: 5, L: 5, XL: 5 },
    black: { S: 5, M: 5, L: 5, XL: 5 },
    grey: { S: 5, M: 5, L: 5, XL: 5 },
    charcoal: { S: 5, M: 5, L: 5, XL: 5 },
    lightGrey: { S: 5, M: 5, L: 5, XL: 5 },
    blue: { S: 5, M: 5, L: 5, XL: 5 },
    lightBlue: { S: 5, M: 5, L: 5, XL: 5 },
    garnet: { S: 5, M: 5, L: 5, XL: 5 },
    green: { S: 5, M: 5, L: 5, XL: 5 },
    odGreen: { S: 5, M: 5, L: 5, XL: 5 }
  },
  hoodie: {
    white: { S: 5, M: 5, L: 5, XL: 5 },
    black: { S: 5, M: 5, L: 5, XL: 5 },
    grey: { S: 5, M: 5, L: 5, XL: 5 },
    charcoal: { S: 5, M: 5, L: 5, XL: 5 },
    lightGrey: { S: 5, M: 5, L: 5, XL: 5 },
    blue: { S: 5, M: 5, L: 5, XL: 5 },
    lightBlue: { S: 5, M: 5, L: 5, XL: 5 },
    garnet: { S: 5, M: 5, L: 5, XL: 5 },
    green: { S: 5, M: 5, L: 5, XL: 5 },
    odGreen: { S: 5, M: 5, L: 5, XL: 5 }
  }
};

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

// --- Product Images ---
const productImages = {
  shirt: { front: 'assets/images/shirt-test.webp', back: 'assets/images/shirt-test-back.webp' },
  hoodie: { front: 'assets/images/hoodie-test.webp', back: 'assets/images/hoodie-test-back.webp' }
};

// --- Base Pricing ---
const basePrices = { shirt: 14.99, hoodie: 29.99 };
const priceElement = document.createElement('p');
priceElement.classList.add('product-price');
if (detailsEl && addToCartBtn) detailsEl.insertBefore(priceElement, addToCartBtn);

// --- State ---
let currentProduct = 'shirt';
let currentSide = 'front';
let currentSize = 'S';
let activeName = 'white';

// --- Overlays ---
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
['assets/images/hoodie-test-back-hood.webp', '/assets/images/hoodie-test-strings.webp']
  .forEach(src => { const i = new Image(); i.src = src; });

// --- Alpha Detection ---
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
      if (!hasAlpha) shirtContainer.classList.add('no-alpha');
      else shirtContainer.classList.remove('no-alpha');
      applyColor(activeName);
    } catch (err) {
      shirtContainer.classList.remove('no-alpha');
      applyColor(activeName);
    }
  };
}
detectAlphaSupport(shirtImage);

// --- Price Update ---
function updateProductPrice() {
  const price = basePrices[currentProduct];
  if (priceElement) priceElement.textContent = `Price: $${price.toFixed(2)}`;
}

// --- Color Buttons ---
function setActiveButton(btn) {
  const allColorButtons = document.querySelectorAll('.color-btn');
  allColorButtons.forEach(b => b.classList.remove('active'));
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
  updateOutOfStock();
}

// Update out-of-stock based on product/color/size
function updateOutOfStock() {
  const allColorButtons = document.querySelectorAll('.color-btn');
  allColorButtons.forEach(btn => {
    const color = btn.dataset.name;
    const stock = inventory[currentProduct]?.[color]?.[currentSize] || 0;
    btn.classList.toggle('out-of-stock', stock <= 0);
  });
  sizeButtons.forEach(btn => {
    const size = btn.dataset.size;
    const stock = inventory[currentProduct]?.[activeName]?.[size] || 0;
    btn.classList.toggle('out-of-stock', stock <= 0);
    btn.disabled = stock <= 0;
  });
}

// Initialize color buttons - called after dynamic population
function initializeColorButtons() {
  const allColorButtons = document.querySelectorAll('.color-btn');
  
  allColorButtons.forEach(btn => {
    const name = btn.dataset.name;
    const hex = btn.dataset.color;
    if (hex) btn.style.backgroundColor = hex;
    
    // Remove existing listeners by cloning (to avoid duplicates)
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
  });
  
  // Add fresh event listeners
  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('out-of-stock')) return;
      setActiveButton(btn);
      applyColor(btn.dataset.name);
      updateSizeButtons();
    });
  });
  
  // Set initial active button
  const initialBtn = document.querySelector(`.color-btn[data-name="${activeName}"]`);
  if (initialBtn) {
    setActiveButton(initialBtn);
    applyColor(activeName, true);
  }
}

// --- Size Buttons ---
function setActiveSize(btn) {
  if (!btn || btn.classList.contains('out-of-stock')) return;
  sizeButtons.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentSize = btn.dataset.size;
  updateOutOfStock();
}

function updateSizeButtons() {
  sizeButtons.forEach(btn => {
    const size = btn.dataset.size;
    const stock = inventory[currentProduct]?.[activeName]?.[size] || 0;
    btn.classList.toggle('out-of-stock', stock <= 0);
    btn.disabled = stock <= 0;
  });
}

sizeButtons.forEach(btn => btn.addEventListener('click', () => setActiveSize(btn)));

// Initialize default size
const defaultSizeBtn = sizeButtons.find(b => b.dataset.size === currentSize);
if (defaultSizeBtn) setActiveSize(defaultSizeBtn);

// --- Design Selector ---
const designSelect = document.getElementById('designSelect');
if (designSelect) {
  const updateDesign = (src) => {
    designOverlay.style.opacity = '0';
    setTimeout(() => {
      designOverlay.src = `assets/images/${src}`;
      designOverlay.onload = () => { designOverlay.style.opacity = '1'; };
    }, 150);
  };
  designOverlay.src = `assets/images/${designSelect.value}`;
  designOverlay.onload = () => (designOverlay.style.opacity = '1');
  designSelect.addEventListener('change', (e) => updateDesign(e.target.value));
}

// --- Product Toggle ---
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
      };
      updateOutOfStock();
    }, 180);
  });
});

// --- Side Toggle ---
sideButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const side = btn.dataset.side;
    if (!side || side === currentSide) return;
    sideButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSide = side;
    [shirtImage, colorLayer, designOverlay, hoodOverlay, frontStringsOverlay].forEach(el => el.style.opacity = '0');
    setTimeout(() => {
      const newImage = productImages[currentProduct][currentSide];
      shirtImage.src = newImage;
      colorLayer.style.webkitMaskImage = `url(${newImage})`;
      colorLayer.style.maskImage = `url(${newImage})`;
      detectAlphaSupport(shirtImage);
      shirtImage.onload = () => {
        [shirtImage, colorLayer, designOverlay].forEach(el => el.style.opacity = '1');
      };
    }, 180);
  });
});

// --- Add to Cart ---
if (addToCartBtn) {
  addToCartBtn.addEventListener('click', () => {
    const selectedDesign = designSelect?.value || 'default-design.webp';
    const title = document.querySelector('.product-title')?.innerText.trim() || 'Unnamed Product';
    const stock = inventory[currentProduct]?.[activeName]?.[currentSize] || 0;

    if (stock <= 0) {
      alert('Selected combination is out of stock.');
      return;
    }

    const item = {
      id: `${currentProduct}-${activeName}-${currentSize}-${selectedDesign}-${currentSide}`,
      title,
      type: currentProduct,
      color: activeName,
      size: currentSize,
      side: currentSide,
      design: selectedDesign,
      quantity: 1,
      price: basePrices[currentProduct],
      image: `assets/images/${currentProduct}-test-${currentSide}.webp`
    };

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = cart.find(i => i.id === item.id);
    if (existing) existing.quantity++;
    else cart.push(item);
    localStorage.setItem('cart', JSON.stringify(cart));

    inventory[currentProduct][activeName][currentSize]--; // decrement inventory
    updateOutOfStock();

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
const closeRequestModalBtn = document.getElementById('closeRequestModal');
const requestModal = document.getElementById('requestModal');
const requestForm = document.getElementById('requestForm');

if (requestBtn) requestBtn.addEventListener('click', () => { requestModal.style.display='flex'; requestModal.setAttribute('aria-hidden','false'); });
if (closeRequestModalBtn) closeRequestModalBtn.addEventListener('click', () => { requestModal.style.display='none'; requestModal.setAttribute('aria-hidden','true'); });
if (requestModal) requestModal.addEventListener('click', (e) => { if(e.target.id==='requestModal'){ requestModal.style.display='none'; requestModal.setAttribute('aria-hidden','true'); }});
if (requestForm) requestForm.addEventListener('submit', (e) => { e.preventDefault(); alert("Thanks! We'll consider your request."); requestModal.style.display='none'; requestModal.setAttribute('aria-hidden','true'); e.target.reset(); });

// --- Related Products ---
function showRelatedProducts(currentDesignName) {
  if (!designsData || designsData.length === 0) return;
  
  const currentDesign = designsData.find(d => d['data-name'] === currentDesignName);
  if (!currentDesign || !currentDesign.related || currentDesign.related.length === 0) return;
  
  // Find related products section or create it
  let relatedSection = document.getElementById('relatedProducts');
  if (!relatedSection) {
    relatedSection = document.createElement('section');
    relatedSection.id = 'relatedProducts';
    relatedSection.className = 'related-products';
    relatedSection.innerHTML = `
      <h3 style="text-align:center;margin:2rem 0 1rem;font-size:1.5rem;font-weight:700;">You May Also Like</h3>
      <div id="relatedProductsGrid" class="related-products-grid"></div>
    `;
    const mainEl = document.querySelector('.product-page');
    if (mainEl) mainEl.appendChild(relatedSection);
  }
  
  const grid = document.getElementById('relatedProductsGrid');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  currentDesign.related.forEach(relatedName => {
    const relatedDesign = designsData.find(d => d['data-name'] === relatedName);
    if (!relatedDesign) return;
    
    const card = document.createElement('div');
    card.className = 'related-product-card';
    card.innerHTML = `
      <img src="assets/images/${relatedDesign.image}" alt="${relatedDesign.title}" />
      <h4>${relatedDesign.title}</h4>
      <button onclick="selectRelatedDesign('${relatedDesign['data-name']}', '${relatedDesign.image}')">Select Design</button>
    `;
    grid.appendChild(card);
  });
}

// Function to select a related design
window.selectRelatedDesign = function(designName, imageName) {
  const designSelect = document.getElementById('designSelect');
  if (designSelect) {
    // Find and select the option
    for (let i = 0; i < designSelect.options.length; i++) {
      if (designSelect.options[i].value === imageName) {
        designSelect.selectedIndex = i;
        designSelect.dispatchEvent(new Event('change'));
        break;
      }
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

// Update related products when design changes
if (designSelect) {
  designSelect.addEventListener('change', (e) => {
    const selectedImage = e.target.value;
    const selectedDesign = designsData.find(d => d.image === selectedImage);
    if (selectedDesign) {
      showRelatedProducts(selectedDesign['data-name']);
    }
  });
}

// --- Initialize Everything ---
async function initializeProductPage() {
  // Load data from JSON
  await loadProductData();
  
  // Check if we have a pre-selected design from homepage
  const selectedDesign = localStorage.getItem('selectedDesign');
  if (selectedDesign && designSelect) {
    const design = designsData.find(d => d['data-name'] === selectedDesign);
    if (design) {
      for (let i = 0; i < designSelect.options.length; i++) {
        if (designSelect.options[i].value === design.image) {
          designSelect.selectedIndex = i;
          designSelect.dispatchEvent(new Event('change'));
          break;
        }
      }
    }
    localStorage.removeItem('selectedDesign');
  }
  
  // Show initial related products
  if (designSelect && designsData.length > 0) {
    const initialImage = designSelect.value;
    const initialDesign = designsData.find(d => d.image === initialImage);
    if (initialDesign) {
      showRelatedProducts(initialDesign['data-name']);
    }
  }
  
  updateProductPrice();
}

// Initialize when page loads
initializeProductPage();

// Debug helper
window._productState = () => ({ currentProduct, currentSide, activeName, currentSize, inventory });
