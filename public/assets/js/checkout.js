// checkout.js (client-side)
// Square Sandbox IDs
const applicationId = 'sandbox-sq0idb-H20ToPdJgDVil2PKEdjB0A';
const locationId = 'LSHXBE9ZC0WVN';

// Elements
const cartItemsEl = document.getElementById('cartItems');
const subtotalEl = document.getElementById('checkoutSubtotal');
const shippingEl = document.getElementById('checkoutShipping');
const totalEl = document.getElementById('checkoutTotal');
const checkoutForm = document.getElementById('checkoutForm');
const paymentErrors = document.getElementById('payment-errors');
const payButton = document.getElementById('pay-button');

// helper to format
function formatPrice(n) {
  return `$${n.toFixed(2)}`;
}

// --- NEW: Flat-rate shipping logic ---
function calculateFlatRateShipping(cartItems) {
  if (!cartItems || cartItems.length === 0) return 0;
  const hasHoodie = cartItems.some(
    item =>
      (item.type && item.type.toLowerCase().includes('hoodie')) ||
      (item.name && item.name.toLowerCase().includes('hoodie'))
  );
  return hasHoodie ? 8.0 : 5.0;
}

// design filename -> friendly name mapping (extend as needed)
const designNameMap = {
  'overlay-test.webp': "It's A Togg Thing",
  'overlay-test-2.webp': 'Haunted By Goats',
  'overlay-test-3.webp': 'Son Of A Buck Doe-Nut',
};

// Load cart from localStorage and render
function loadCart() {
  const raw = localStorage.getItem('cart');
  let cart = [];
  try {
    cart = raw ? JSON.parse(raw) : [];
  } catch (e) {
    cart = [];
  }
  return cart;
}

function renderCart() {
  const cart = loadCart();
  cartItemsEl.innerHTML = '';

  if (!cart || cart.length === 0) {
    cartItemsEl.innerHTML =
      '<p class="empty-cart">Your cart is empty. <a href="/product.html">Continue shopping</a>.</p>';
    subtotalEl.textContent = formatPrice(0);
    shippingEl.textContent = formatPrice(0);
    totalEl.textContent = formatPrice(0);
    return;
  }

  let subtotal = 0;

  cart.forEach((item, index) => {
    const qty = item.quantity || 1;
    const price = parseFloat(item.price || 0) || 0;
    subtotal += price * qty;

    const div = document.createElement('div');
    div.className = 'cart-item';

    const baseImage =
      item.image || `/assets/images/${item.type || 'shirt'}-test-${item.side || 'front'}.webp`;
    const designFile = item.design || '';
    const designLabel =
      designNameMap[designFile] || (designFile ? designFile.replace(/\.[^/.]+$/, '') : 'Design');

    const colorHex = (function (name) {
      const cmap = {
        white: '#ffffff',
        black: '#111111',
        grey: '#505050',
        charcoal: '#252525',
        lightGrey: '#757575',
        blue: '#3c83f6',
        lightBlue: '#8cb7f2',
        garnet: '#7D2935',
        green: '#205C40',
        odGreen: '#4B5320',
      };
      return cmap[name] || '#ffffff';
    })(item.color);

    div.innerHTML = `
      <div class="preview">
        <img class="preview-base" src="${baseImage}" alt="preview">
        <div class="preview-color" style="
          background-color: ${colorHex};
          -webkit-mask-image: url('${baseImage}');
          mask-image: url('${baseImage}');
          -webkit-mask-size: contain; mask-size: contain;
          -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
          -webkit-mask-position:center; mask-position:center;">
        </div>
        ${designFile ? `<img class="preview-design" src="/assets/images/${designFile}" alt="${designLabel}">` : ''}
        ${item.type === 'hoodie' && (item.side === 'back' || item.side === 'backward') ? '<img class="preview-hood" src="/assets/images/hoodie-test-back-hood.webp" alt="hood overlay">' : ''}
        ${item.type === 'hoodie' && item.side === 'front' ? '<img class="preview-strings" src="/assets/images/hoodie-test-strings.webp" alt="strings overlay">' : ''}
      </div>

      <div class="cart-item-info">
        <h3>${escapeHtml(item.title || item.name || 'Unnamed Item')}</h3>
        <p>Product: ${escapeHtml(item.type || item.productType || 'Unknown')}</p>
        <p>Location: ${escapeHtml(item.side || 'front')}</p>
        <p>Color: ${escapeHtml(item.color || 'white')}</p>
        <p>Design: ${escapeHtml(designLabel)}</p>
      </div>

      <div class="cart-item-actions">
        <div class="cart-item-price">${formatPrice(price)}</div>
        <div class="quantity-control">
          <button class="decrease" data-index="${index}">−</button>
          <span class="qty-value">${qty}</span>
          <button class="increase" data-index="${index}">+</button>
          <button class="remove" data-index="${index}" title="Remove">Remove</button>
        </div>
      </div>
    `;

    cartItemsEl.appendChild(div);
  });

  // NEW: dynamic flat-rate shipping calculation
  const shippingCost = calculateFlatRateShipping(cart);

  subtotalEl.textContent = formatPrice(subtotal);
  shippingEl.textContent = formatPrice(shippingCost);
  totalEl.textContent = formatPrice(subtotal + shippingCost);

  attachCartButtons();
}

function attachCartButtons() {
  const cart = loadCart();
  document.querySelectorAll('.increase').forEach(btn => {
    btn.onclick = () => {
      const i = +btn.dataset.index;
      if (cart[i]) {
        cart[i].quantity = (cart[i].quantity || 1) + 1;
        saveCart(cart);
        renderCart();
      }
    };
  });
  document.querySelectorAll('.decrease').forEach(btn => {
    btn.onclick = () => {
      const i = +btn.dataset.index;
      if (cart[i] && (cart[i].quantity || 1) > 1) {
        cart[i].quantity--;
        saveCart(cart);
        renderCart();
      }
    };
  });
  document.querySelectorAll('.remove').forEach(btn => {
    btn.onclick = () => {
      const i = +btn.dataset.index;
      cart.splice(i, 1);
      saveCart(cart);
      renderCart();
    };
  });
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function escapeHtml(s) {
  return String(s || '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

// --- Square Payments Initialization ---

let payments;
let card;

async function initializeSquare() {
  paymentErrors.textContent = '';

  if (!window.Square) {
    paymentErrors.textContent = 'Square SDK failed to load.';
    console.error('Square SDK not present on window.');
    return;
  }

  try {
    payments = window.Square.payments(applicationId, locationId);
    card = await payments.card();
    await card.attach('#card-container');
  } catch (e) {
    console.error('Square init error', e);
    paymentErrors.textContent = 'Could not initialize payment form. Check console.';
  }
}

checkoutForm.addEventListener('submit', async evt => {
  evt.preventDefault();
  paymentErrors.textContent = '';

  const cart = loadCart();
  if (!cart || cart.length === 0) {
    paymentErrors.textContent = 'Your cart is empty.';
    return;
  }

  const subtotal = cart.reduce((s, it) => s + (parseFloat(it.price) || 0) * (it.quantity || 1), 0);
  const shippingCost = calculateFlatRateShipping(cart);
  const total = subtotal + shippingCost;
  const amountCents = Math.round(total * 100);

  if (!card) {
    paymentErrors.textContent = 'Payment form not ready.';
    return;
  }

  payButton.disabled = true;
  payButton.textContent = 'Processing...';

  try {
    const result = await card.tokenize();
    if (result.status !== 'OK') {
      const messages = result.errors
        ? result.errors.map(e => e.message).join(', ')
        : 'Tokenization failed';
      paymentErrors.textContent = messages;
      payButton.disabled = false;
      payButton.textContent = 'Pay';
      return;
    }

    const body = {
      sourceId: result.token,
      amountCents,
      order: { cart, subtotal, shipping: shippingCost, total },
    };

    const resp = await fetch('process-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await resp.json();

    if (!resp.ok) {
      paymentErrors.textContent = data.error || JSON.stringify(data);
      payButton.disabled = false;
      payButton.textContent = 'Pay';
      return;
    }

    alert(
      'Payment successful (sandbox). Order id: ' + (data.payment ? data.payment.id : 'unknown')
    );
    localStorage.removeItem('cart');
    renderCart();
  } catch (err) {
    console.error(err);
    paymentErrors.textContent = 'Payment error — check console.';
  } finally {
    payButton.disabled = false;
    payButton.textContent = 'Pay';
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  renderCart();
  await initializeSquare();
});
