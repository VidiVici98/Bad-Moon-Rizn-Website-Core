// cart.js
const cartContainer = document.getElementById('cartItems');
const subtotalEl = document.getElementById('cartSubtotal');
const totalEl = document.getElementById('cartTotal');
const shippingEl = document.getElementById('cartShipping');
const checkoutBtn = document.getElementById('checkoutBtn');

const SHIPPING_RATE = 5.0;

// Retrieve cart data (stored as JSON in localStorage)
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Utility: Save back to localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Utility: Format money
function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

// Render cart items
function renderCart() {
  cartContainer.innerHTML = '';

  if (cart.length === 0) {
    cartContainer.innerHTML = `<p>Your cart is empty. <a href="/product.html">Continue shopping</a>.</p>`;
    subtotalEl.textContent = formatPrice(0);
    totalEl.textContent = formatPrice(0);
    return;
  }

  let subtotal = 0;

  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>Product: ${item.productType}</p>
        <p>Color: ${item.color}</p>
        <p>Design: ${item.design}</p>
        <p>Price: ${formatPrice(item.price)}</p>
        <div class="quantity-control">
          <button class="decrease" data-index="${index}">−</button>
          <span>${item.quantity}</span>
          <button class="increase" data-index="${index}">+</button>
          <button class="remove" data-index="${index}" style="margin-left:auto;color:red;background:none;border:none;cursor:pointer;">Remove</button>
        </div>
      </div>
    `;
    cartContainer.appendChild(div);
  });

  subtotalEl.textContent = formatPrice(subtotal);
  const total = subtotal + SHIPPING_RATE;
  totalEl.textContent = formatPrice(total);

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

// Checkout button
checkoutBtn.addEventListener('click', () => {
  alert('Proceeding to checkout (to be implemented)');
  // In the next step, we’ll add a checkout.html and pass along order details.
});

// Initialize
renderCart();
