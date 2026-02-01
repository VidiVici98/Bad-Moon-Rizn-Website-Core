// checkout.js (client-side)
// Square Sandbox IDs
const applicationId = 'sandbox-sq0idb-H20ToPdJgDVil2PKEdjB0A';
const locationId = 'LSHXBE9ZC0WVN';

// Elements
const cartItemsEl = document.getElementById('cartItems');
const subtotalEl = document.getElementById('checkoutSubtotal');
const shippingEl = document.getElementById('checkoutShipping');
const totalEl = document.getElementById('checkoutTotal');
const discountEl = document.getElementById('checkoutDiscount');
const discountLineEl = document.getElementById('discountLine');
const checkoutForm = document.getElementById('checkoutForm');
const paymentErrors = document.getElementById('payment-errors');
const payButton = document.getElementById('pay-button');
const customerInfoSection = document.getElementById('customerInfoSection');
const paymentSection = document.getElementById('paymentSection');
const paymentFormContainer = document.getElementById('paymentFormContainer');
const continueToPaymentBtn = document.getElementById('continueToPaymentBtn');
const customerInfoForm = document.getElementById('customerInfoForm');
const orderItemsSummary = document.getElementById('orderItemsSummary');

// Progress tracking
let currentStep = 1;
const FREE_SHIPPING_THRESHOLD = 50.0;

// Promo codes (same as cart)
const PROMO_CODES = {
  'GOAT10': { type: 'percentage', value: 10, description: '10% off' },
  'SAVE5': { type: 'fixed', value: 5, description: '$5 off' },
  'FREESHIP': { type: 'free_shipping', value: 0, description: 'Free shipping' },
  'WELCOME15': { type: 'percentage', value: 15, description: '15% off your first order' }
};

// Customer data
let customerData = {};

// Update progress indicator
function updateProgressIndicator(step) {
  const steps = document.querySelectorAll('.progress-step');
  steps.forEach((stepEl, index) => {
    if (index < step) {
      stepEl.classList.add('completed');
      stepEl.classList.remove('active');
    } else if (index === step - 1) {
      stepEl.classList.add('active');
      stepEl.classList.remove('completed');
    } else {
      stepEl.classList.remove('active', 'completed');
    }
  });
}

// helper to format
function formatPrice(n) {
  return `$${n.toFixed(2)}`;
}

// --- Shipping calculation with free shipping threshold ---
function calculateShipping(cartItems, subtotal) {
  if (!cartItems || cartItems.length === 0) return 0;

  // Check if free shipping promo is applied
  const appliedPromo = localStorage.getItem('appliedPromo');
  if (appliedPromo === 'FREESHIP') return 0;

  // Free shipping for orders over threshold
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;

  // Otherwise, flat rate based on items
  const hasHoodie = cartItems.some(
    item =>
      (item.type && item.type.toLowerCase().includes('hoodie')) ||
      (item.name && item.name.toLowerCase().includes('hoodie'))
  );
  return hasHoodie ? 8.0 : 5.0;
}

// Calculate discount from promo code
function calculateDiscount(subtotal) {
  const appliedPromo = localStorage.getItem('appliedPromo');
  if (!appliedPromo || !PROMO_CODES[appliedPromo]) return 0;

  const promo = PROMO_CODES[appliedPromo];
  if (promo.type === 'percentage') {
    return subtotal * (promo.value / 100);
  } else if (promo.type === 'fixed') {
    return Math.min(promo.value, subtotal);
  }
  return 0;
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

  // Calculate discount and shipping
  const discount = calculateDiscount(subtotal);
  const shippingCost = calculateShipping(cart, subtotal);

  // Update order summary
  subtotalEl.textContent = formatPrice(subtotal);

  if (discount > 0) {
    discountEl.textContent = `-${formatPrice(discount)}`;
    discountLineEl.style.display = 'block';
  } else {
    discountLineEl.style.display = 'none';
  }

  shippingEl.textContent = shippingCost === 0 ? 'FREE' : formatPrice(shippingCost);
  totalEl.textContent = formatPrice(subtotal - discount + shippingCost);

  // Render order items summary in sidebar
  renderOrderSummary(cart);

  attachCartButtons();
}

// Render compact order summary
function renderOrderSummary(cart) {
  if (!orderItemsSummary) return;

  orderItemsSummary.innerHTML = '';
  cart.forEach(item => {
    const qty = item.quantity || 1;
    const designLabel = designNameMap[item.design] || item.design || 'Design';
    const itemDiv = document.createElement('div');
    itemDiv.className = 'summary-item';
    itemDiv.innerHTML = `
      <span class="summary-item-name">${escapeHtml(item.title || 'Item')} (${designLabel})</span>
      <span class="summary-item-qty">×${qty}</span>
      <span class="summary-item-price">${formatPrice((item.price || 0) * qty)}</span>
    `;
    orderItemsSummary.appendChild(itemDiv);
  });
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

// --- Form Flow & Validation ---

// Continue to payment step
if (continueToPaymentBtn) {
  continueToPaymentBtn.addEventListener('click', async () => {
    // Validate form
    if (!customerInfoForm.checkValidity()) {
      customerInfoForm.reportValidity();
      return;
    }

    // Collect customer data
    const formData = new FormData(customerInfoForm);
    customerData = {
      email: formData.get('email'),
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      address: formData.get('address'),
      apartment: formData.get('apartment'),
      city: formData.get('city'),
      state: formData.get('state'),
      zipCode: formData.get('zipCode'),
      phone: formData.get('phone'),
      orderNotes: formData.get('orderNotes')
    };

    // Save to localStorage for persistence
    localStorage.setItem('customerData', JSON.stringify(customerData));

    // Hide info section, show payment section
    customerInfoSection.style.display = 'none';
    paymentSection.style.display = 'block';
    paymentFormContainer.style.display = 'block';

    // Update progress
    currentStep = 2;
    updateProgressIndicator(currentStep);

    // Initialize Square payment form now
    await initializeSquare();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Load saved customer data if exists
const savedCustomerData = localStorage.getItem('customerData');
if (savedCustomerData) {
  try {
    const data = JSON.parse(savedCustomerData);
    const fieldMapping = {
      firstName: 'firstName',
      lastName: 'lastName',
      email: 'customerEmail'
    };

    Object.keys(data).forEach(key => {
      const inputId = fieldMapping[key] || key;
      const input = document.getElementById(inputId);
      if (input && data[key]) {
        input.value = data[key];
      }
    });
  } catch (e) {
    console.error('Error loading saved data:', e);
  }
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
  const discount = calculateDiscount(subtotal);
  const shippingCost = calculateShipping(cart, subtotal);
  const total = subtotal - discount + shippingCost;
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
      payButton.textContent = 'Complete Order';
      return;
    }

    const body = {
      sourceId: result.token,
      amountCents,
      order: {
        cart,
        subtotal,
        discount,
        shipping: shippingCost,
        total,
        customer: customerData,
        promoCode: localStorage.getItem('appliedPromo')
      },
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
      payButton.textContent = 'Complete Order';
      return;
    }

    // Payment successful - update progress
    currentStep = 3;
    updateProgressIndicator(currentStep);

    // Show success message
    const successMessage = `
      <div style="text-align:center;padding:2rem;">
        <div style="font-size:4rem;margin-bottom:1rem;">✅</div>
        <h2 style="color:#10b981;margin-bottom:1rem;">Order Complete!</h2>
        <p style="margin-bottom:0.5rem;">Thank you for your order, ${escapeHtml(customerData.firstName || 'valued customer')}!</p>
        <p style="color:#666;margin-bottom:1rem;">Order ID: ${data.payment ? data.payment.id : 'N/A'}</p>
        <p style="color:#666;margin-bottom:2rem;">A confirmation email has been sent to ${escapeHtml(customerData.email || '')}.</p>
        <a href="/" style="display:inline-block;padding:0.8rem 2rem;background:var(--primary-color);color:white;text-decoration:none;border-radius:8px;font-weight:600;">Continue Shopping</a>
      </div>
    `;

    document.querySelector('.checkout-page').innerHTML = successMessage;

    // Clear cart and customer data
    localStorage.removeItem('cart');
    localStorage.removeItem('customerData');
    localStorage.removeItem('appliedPromo');

  } catch (err) {
    console.error(err);
    paymentErrors.textContent = 'Payment error — check console.';
    payButton.disabled = false;
    payButton.textContent = 'Complete Order';
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  renderCart();
  // Only init Square when in payment section (will be called when user continues)
  // await initializeSquare();
});
