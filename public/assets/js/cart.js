// ================================
// Cart Page JS - Full Rewrite
// ================================

const cartContainer = document.getElementById('cartItems');
const subtotalEl = document.getElementById('cartSubtotal');
const totalEl = document.getElementById('cartTotal');
const shippingEl = document.getElementById('cartShipping');
const checkoutBtn = document.getElementById('checkoutBtn');
const SHIPPING_RATE = 5.0;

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
    cartContainer.innerHTML =
      '<p>Your cart is empty. <a href="/product.html">Continue shopping</a>.</p>';
    subtotalEl.textContent = formatPrice(0);
    totalEl.textContent = formatPrice(0);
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

  subtotalEl.textContent = formatPrice(subtotal);
  const total = subtotal + SHIPPING_RATE;
  totalEl.textContent = formatPrice(total);
  if (shippingEl) {
    shippingEl.textContent = formatPrice(SHIPPING_RATE);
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

// Checkout
checkoutBtn.addEventListener('click', () => {
  alert('Proceeding to checkout (to be implemented)');
});

// Initialize
renderCart();
