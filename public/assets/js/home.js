// ================================
// Home Page JavaScript
// ================================

// Configuration for WordPress integration
const CONFIG = {
  useWordPress: false, // Set to true to load data from WordPress REST API
  wordPressURL: 'https://your-wordpress-site.com/wp-json/wp/v2',
  localDataPath: './data',
};

// Load data from WordPress REST API or local JSON
// Reserved for future WordPress integration
// eslint-disable-next-line no-unused-vars
async function loadProductData() {
  if (CONFIG.useWordPress) {
    try {
      // Load from WordPress custom post type or WooCommerce products
      const response = await fetch(`${CONFIG.wordPressURL}/products?_embed`);
      if (!response.ok) throw new Error('Failed to load from WordPress');
      return await response.json();
    } catch (error) {
      console.warn('WordPress data loading failed, using local data:', error);
      return loadLocalData();
    }
  } else {
    return loadLocalData();
  }
}

// Load local JSON data
async function loadLocalData() {
  try {
    const catalogRes = await fetch('./data/catalog-inventory.json');
    const catalog = await catalogRes.json();
    return catalog;
  } catch (error) {
    console.error('Error loading local data:', error);
    return { designs: [], apparel: {}, colors: [] };
  }
}

// Render gallery on homepage dynamically
async function renderGallery() {
  const grid = document.querySelector('.gallery-grid-minimal');
  if (!grid) return;

  try {
    const data = await loadLocalData();
    const { designs, apparel } = data;

    if (!designs || designs.length === 0) {
      console.warn('No designs available to display');
      return;
    }

    if (!apparel || !apparel.shirt || !apparel.hoodie) {
      console.error('Invalid apparel data structure');
      return;
    }

    grid.innerHTML = '';

    // Show first 3 designs for homepage preview
    const displayDesigns = designs.slice(0, 3);

    displayDesigns.forEach((design, index) => {
      // Alternate between shirt and hoodie for variety
      const type = index % 2 === 0 ? 'shirt' : 'hoodie';
      const price = apparel[type]?.price || 14.99;

      const item = document.createElement('div');
      item.className = 'gallery-item';

      item.innerHTML = `
        <div class="gallery-image-wrapper">
          <img src="${design.artwork}" alt="${design.name}">
        </div>
        <div class="gallery-info">
          <h3>${design.name}</h3>
          <p>$${price.toFixed(2)}</p>
        </div>
      `;

      // Add click handler to navigate to catalog
      item.addEventListener('click', () => {
        window.location.href = 'catalog.html';
      });

      grid.appendChild(item);
    });
  } catch (error) {
    console.error('Error rendering gallery:', error);
    // Optionally display an error message to the user
    if (grid) {
      grid.innerHTML = '<p style="text-align: center; color: #666;">Unable to load products.</p>';
    }
  }
}

// Navigate to product page with specific design
function goToProduct(designName) {
  // Store the selected design in localStorage
  localStorage.setItem('selectedDesign', designName);
  window.location.href = 'product.html';
}

// Newsletter form handler
function setupNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const emailInput = form.querySelector('input[type="email"]');
    const email = emailInput.value;

    if (CONFIG.useWordPress) {
      try {
        // Send to WordPress (requires custom endpoint or plugin)
        const response = await fetch(`${CONFIG.wordPressURL}/newsletter/subscribe`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        });

        if (response.ok) {
          alert('Thank you for subscribing!');
          emailInput.value = '';
        } else {
          throw new Error('Subscription failed');
        }
      } catch (error) {
        console.error('Newsletter subscription error:', error);
        alert('Subscription failed. Please try again later.');
      }
    } else {
      // For demo purposes, just show success message
      alert(`Thank you for subscribing with ${email}!`);
      emailInput.value = '';
    }
  });
}

// Initialize homepage
async function initHomePage() {
  // Render gallery dynamically
  await renderGallery();

  // Setup newsletter form
  setupNewsletterForm();

  // Update cart count if needed
  updateCartCount();
}

// Update cart count in navigation (if you add a cart icon)
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Update cart badge if it exists
  const cartBadge = document.querySelector('.cart-badge, .cart-count');
  if (cartBadge) {
    cartBadge.textContent = totalItems;
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHomePage);
} else {
  initHomePage();
}

// Export for use in other scripts
window.goToProduct = goToProduct;
