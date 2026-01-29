document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.querySelector('.products-grid');
  const countEl = document.querySelector('.catalog-count');

  try {
    const res = await fetch('/data/catalog-inventory.json');
    if (!res.ok) throw new Error('Failed to load catalog data');

    const inventory = await res.json();
    const { designs, apparel, colors } = inventory;

    grid.innerHTML = '';

    // Create a systematic color selection for variety
    // Select a diverse set of colors for the catalog display
    const selectedColors = [
      'black',
      'white',
      'grey',
      'charcoal',
      'blue',
      'lightBlue',
      'garnet',
      'green',
    ].filter(c => colors.includes(c));

    // Fallback to all available colors if none of the selected colors exist
    const displayColors = selectedColors.length > 0 ? selectedColors : colors;

    const rendered = [];

    // For each design, show multiple variants (mix of shirts and hoodies with different colors)
    designs.forEach((design, designIndex) => {
      const availableApparel = Object.entries(design.inventory)
        .filter(([, qty]) => qty > 0)
        .map(([type]) => type);

      if (!availableApparel.length) return;

      // For each design, create up to 2 cards based on what's available
      const cardsPerDesign = Math.min(2, availableApparel.length);

      for (let i = 0; i < cardsPerDesign; i++) {
        // Alternate between shirt and hoodie
        let type;
        if (availableApparel.includes('shirt') && availableApparel.includes('hoodie')) {
          type = i === 0 ? 'shirt' : 'hoodie';
        } else {
          // Only one type available, use it for both cards if needed
          type = availableApparel[0];
        }

        // Use different colors for variety - cycle through display colors
        const colorIndex = (designIndex * cardsPerDesign + i) % displayColors.length;
        const color = displayColors[colorIndex];

        rendered.push({ design, type, color });
      }
    });

    rendered.forEach(({ design, type, color }) => {
      const card = document.createElement('div');
      card.className = 'product-card';

      // Format color name for display (handle camelCase)
      const colorDisplay = color
        .replace(/([A-Z])/g, ' $1')
        .trim()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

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
        <p class="product-variant">${type.charAt(0).toUpperCase() + type.slice(1)} - ${colorDisplay}</p>

        <div class="product-info">
          <div class="product-footer">
            <span class="product-price">$${apparel[type].price.toFixed(2)}</span>
            <button class="add-to-cart-btn"
                    data-design="${design.id}"
                    data-type="${type}"
                    data-color="${color}">
              Add to Cart
            </button>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });

    countEl.textContent = `Showing ${rendered.length} products`;

    // Attach event listeners after catalog is rendered
    attachCatalogEventListeners();
  } catch (error) {
    console.error('Error loading catalog:', error);
    grid.innerHTML =
      '<p style="text-align: center; padding: 2rem; color: #666;">Unable to load catalog. Please try again later.</p>';
    countEl.textContent = 'Error loading products';
  }
});

// Attach event listeners to catalog elements
function attachCatalogEventListeners() {
  // Update cart badge
  updateCartBadge();

  // Add to cart buttons
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
  addToCartButtons.forEach(btn => {
    btn.addEventListener('click', e => {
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
    btn.addEventListener('click', e => {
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
}

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    badge.textContent = totalItems;
  }
}
