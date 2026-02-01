// ================================
// Cart Page JS - Full Rewrite
// ================================

const cartContainer = document.getElementById('cartItems');
const subtotalEl = document.getElementById('cartSubtotal');
const totalEl = document.getElementById('cartTotal');
const shippingEl = document.getElementById('cartShipping');
const discountEl = document.getElementById('cartDiscount');
const discountLineEl = document.getElementById('discount');
const checkoutBtn = document.getElementById('checkoutBtn');
const promoCodeInput = document.getElementById('promoCode');
const applyPromoBtn = document.getElementById('applyPromoBtn');
const SHIPPING_RATE = 5.0;
const FREE_SHIPPING_THRESHOLD = 50.0;

// Promo codes (in production, validate these server-side)
const PROMO_CODES = {
  'GOAT10': { type: 'percentage', value: 10, description: '10% off' },
  'SAVE5': { type: 'fixed', value: 5, description: '$5 off' },
  'FREESHIP': { type: 'free_shipping', value: 0, description: 'Free shipping' },
  'WELCOME15': { type: 'percentage', value: 15, description: '15% off your first order' }
};

let appliedPromo = null;

// Retrieve cart data
const cart = JSON.parse(localStorage.getItem('cart')) || [];

// Utility: Save cart back to localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Utility: Format money
function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

// Render cart items with proper stacking overlays
function renderCart() {
  cartContainer.innerHTML = '';

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div style="text-align:center;padding:2rem;">
        <p style="font-size:1.2rem;margin-bottom:1rem;">Your cart is empty.</p>
        <a href="/product.html" style="color:var(--primary-color);text-decoration:none;font-weight:600;">← Continue Shopping</a>
        <div style="margin-top:2rem;">
          <h3 style="margin-bottom:1rem;">Popular Products</h3>
          <p style="color:#666;">Check out our bestselling designs!</p>
        </div>
      </div>
    `;
    subtotalEl.textContent = formatPrice(0);
    totalEl.textContent = formatPrice(0);
    if (shippingEl) shippingEl.textContent = formatPrice(0);
    return;
  }

  let subtotal = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    // Main container
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.style.display = 'flex';
    div.style.gap = '1rem';
    div.style.marginBottom = '1.5rem';

    // Image container
    const imgContainer = document.createElement('div');
    imgContainer.className = 'shirt-container';
    imgContainer.style.position = 'relative';
    imgContainer.style.width = '150px';
    imgContainer.style.height = '150px';

    // Base hoodie/shirt image
    const baseImg = document.createElement('img');
    baseImg.src = item.image; // base front/back hoodie/shirt
    baseImg.alt = `${item.type} ${item.side}`;
    baseImg.style.width = '100%';
    baseImg.style.height = '100%';
    baseImg.style.objectFit = 'contain';
    baseImg.style.position = 'absolute';
    baseImg.style.inset = '0';
    baseImg.style.zIndex = '1';
    imgContainer.appendChild(baseImg);

    // Color layer (if applicable)
    const colorLayer = document.createElement('div');
    colorLayer.className = 'color-layer';
    colorLayer.style.position = 'absolute';
    colorLayer.style.inset = '0';
    colorLayer.style.backgroundColor = item.color || '#ffffff';
    colorLayer.style.zIndex = '2';
    colorLayer.style.pointerEvents = 'none';
    imgContainer.appendChild(colorLayer);

    // Design overlay
    const designOverlay = document.createElement('img');
    designOverlay.src = `assets/images/${item.design}`;
    designOverlay.alt = 'Design overlay';
    designOverlay.className = 'design-overlay';
    designOverlay.style.position = 'absolute';
    designOverlay.style.inset = '0';
    designOverlay.style.width = '100%';
    designOverlay.style.height = '100%';
    designOverlay.style.objectFit = 'contain';
    designOverlay.style.zIndex = '3';
    designOverlay.style.pointerEvents = 'none';
    imgContainer.appendChild(designOverlay);

    // Hoodie overlays (hood/back strings)
    if (item.type === 'hoodie') {
      const hoodOverlay = document.createElement('img');
      const stringsOverlay = document.createElement('img');

      hoodOverlay.className = 'hood-overlay';
      stringsOverlay.className = 'front-strings-overlay';

      if (item.side === 'back') {
        hoodOverlay.src = 'assets/images/hoodie-test-back-hood.webp';
        hoodOverlay.style.zIndex = '4';
        imgContainer.appendChild(hoodOverlay);
      } else {
        stringsOverlay.src = 'assets/images/hoodie-test-strings.webp';
        stringsOverlay.style.zIndex = '5';
        imgContainer.appendChild(stringsOverlay);
      }
    }

    // Info container
    const infoDiv = document.createElement('div');
    infoDiv.className = 'cart-item-info';
    infoDiv.style.flex = '1';

    infoDiv.innerHTML = `
      <h3>${item.title}</h3>
      <p>Product: ${item.type}</p>
      <p>Side: ${item.side}</p>
      <p>Color: ${item.color}</p>
      <p>Design: ${item.design}</p>
      <p>Price: ${formatPrice(item.price)}</p>
      <div class="quantity-control" style="display:flex;align-items:center;gap:.5rem;">
        <button class="decrease" data-index="${index}">−</button>
        <span>${item.quantity}</span>
        <button class="increase" data-index="${index}">+</button>
        <button class="remove" data-index="${index}" style="margin-left:auto;color:red;background:none;border:none;cursor:pointer;">Remove</button>
      </div>
    `;

    div.appendChild(imgContainer);
    div.appendChild(infoDiv);
    cartContainer.appendChild(div);
  });

  // Calculate totals with promo code
  let discount = 0;
  let shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATE;

  if (appliedPromo) {
    const promo = PROMO_CODES[appliedPromo];
    if (promo.type === 'percentage') {
      discount = subtotal * (promo.value / 100);
    } else if (promo.type === 'fixed') {
      discount = Math.min(promo.value, subtotal);
    } else if (promo.type === 'free_shipping') {
      shipping = 0;
    }
  }

  subtotalEl.textContent = formatPrice(subtotal);

  if (discount > 0) {
    discountEl.textContent = `-${formatPrice(discount)}`;
    discountLineEl.style.display = 'flex';
  } else {
    discountLineEl.style.display = 'none';
  }

  if (shippingEl) {
    shippingEl.textContent = shipping === 0 ? 'FREE' : formatPrice(shipping);
  }

  const total = subtotal - discount + shipping;
  totalEl.textContent = formatPrice(total);

  // Save promo code to localStorage for checkout
  if (appliedPromo) {
    localStorage.setItem('appliedPromo', appliedPromo);
  }

  attachEventListeners();
}

// Quantity and remove listeners
function attachEventListeners() {
  document.querySelectorAll('.increase').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = btn.dataset.index;
      cart[i].quantity++;
      saveCart();
      renderCart();
    });
  });

  document.querySelectorAll('.decrease').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = btn.dataset.index;
      if (cart[i].quantity > 1) cart[i].quantity--;
      saveCart();
      renderCart();
    });
  });

  document.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = btn.dataset.index;
      cart.splice(i, 1);
      saveCart();
      renderCart();
    });
  });
}

// Promo code handling
if (applyPromoBtn) {
  applyPromoBtn.addEventListener('click', () => {
    const code = promoCodeInput.value.trim().toUpperCase();
    if (!code) {
      alert('Please enter a promo code.');
      return;
    }

    if (PROMO_CODES[code]) {
      appliedPromo = code;
      const promo = PROMO_CODES[code];
      alert(`Promo code applied! ${promo.description}`);
      promoCodeInput.value = '';
      promoCodeInput.disabled = true;
      applyPromoBtn.textContent = 'Applied ✓';
      applyPromoBtn.disabled = true;
      renderCart();
    } else {
      alert('Invalid promo code. Please try again.');
    }
  });
}

// Checkout
checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Your cart is empty. Please add items before checking out.');
    return;
  }
  window.location.href = '/checkout.html';
});

// Initialize
// Check if there's a saved promo code
const savedPromo = localStorage.getItem('appliedPromo');
if (savedPromo && PROMO_CODES[savedPromo]) {
  appliedPromo = savedPromo;
  if (promoCodeInput) {
    promoCodeInput.disabled = true;
    promoCodeInput.value = savedPromo;
  }
  if (applyPromoBtn) {
    applyPromoBtn.textContent = 'Applied ✓';
    applyPromoBtn.disabled = true;
  }
}
renderCart();
