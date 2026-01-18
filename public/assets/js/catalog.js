document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.querySelector(".products-grid");
  const countEl = document.querySelector(".catalog-count");

  const res = await fetch("/data/catalog-inventory.json");
  const inventory = await res.json();

  const { designs, apparel, colors } = inventory;

  grid.innerHTML = "";

  const rand = arr => arr[Math.floor(Math.random() * arr.length)];

  const rendered = [];

  designs.forEach(design => {
    const availableApparel = Object.entries(design.inventory)
      .filter(([, qty]) => qty > 0)
      .map(([type]) => type);

    if (!availableApparel.length) return;

    const type = rand(availableApparel);
    const color = rand(colors);

    rendered.push({ design, type, color });
  });

  rendered.forEach(({ design, type, color }) => {
    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <div class="product-image-container ${type}-container">
        <img class="design-${type}"
             src="${design.artwork}"
             alt="${design.name}"
             aria-hidden="true">

        <div class="${type} ${color}">
          <img src="${apparel[type].baseImage}"
               class="product-image"
               alt="${design.name} ${type}">
        </div>

        <button class="quick-view-btn">Quick View</button>
      </div>

      <h3 class="product-name">${design.name}</h3>

      <div class="product-info">
        <div class="product-footer">
          <span class="product-price">$${apparel[type].price.toFixed(2)}</span>
          <button class="add-to-cart-btn"
                  data-design="${design.id}"
                  data-type="${type}">
            Add to Cart
          </button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  countEl.textContent = `Showing ${rendered.length} products`;
});

// Catalog page functionality
document.addEventListener('DOMContentLoaded', () => {
  // Update cart badge
  updateCartBadge();
  
  // Add to cart buttons
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
  addToCartButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Add visual feedback
      btn.textContent = 'Added!';
      btn.style.background = 'var(--success)';
      setTimeout(() => {
        btn.textContent = 'Add to Cart';
        btn.style.background = '';
      }, 1500);
      updateCartBadge();
    });
  });
  
  // Quick view buttons
  const quickViewButtons = document.querySelectorAll('.quick-view-btn');
  quickViewButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Navigate to product page
      window.location.href = 'product.html';
    });
  });
  
  // Product cards click
  const productCards = document.querySelectorAll('.product-card');
  productCards.forEach(card => {
    card.addEventListener('click', () => {
      window.location.href = 'product.html';
    });
  });
});

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    badge.textContent = totalItems;
  }
}