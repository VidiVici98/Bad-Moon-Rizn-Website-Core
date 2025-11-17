// ================================
// Home Page JavaScript
// ================================

// Configuration for WordPress integration
const CONFIG = {
  useWordPress: false, // Set to true to load data from WordPress REST API
  wordPressURL: 'https://your-wordpress-site.com/wp-json/wp/v2',
  localDataPath: './data'
};

// Featured products data (can be loaded from WordPress)
const featuredProducts = [
  {
    id: 'featured-1',
    title: "It's A Togg Thing",
    design: "its-a-togg-thing",
    image: "overlay-test.webp",
    price: 14.99,
    type: 'shirt'
  },
  {
    id: 'featured-2',
    title: "Haunted By Goats",
    design: "haunted-by-goats",
    image: "overlay-test-2.webp",
    price: 14.99,
    type: 'shirt'
  },
  {
    id: 'featured-3',
    title: "Resting Bitch Face",
    design: "resting-bitch-face",
    image: "resting-bitch-face.webp",
    price: 29.99,
    type: 'hoodie'
  }
];

// Load data from WordPress REST API or local JSON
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
    const [colorsRes, designsRes] = await Promise.all([
      fetch('./data/colors.json'),
      fetch('./data/designs.json')
    ]);
    
    const colors = await colorsRes.json();
    const designs = await designsRes.json();
    
    return { colors, designs };
  } catch (error) {
    console.error('Error loading local data:', error);
    return { colors: [], designs: [] };
  }
}

// Render featured products on homepage
function renderFeaturedProducts() {
  const grid = document.getElementById('featuredProductsGrid');
  if (!grid) return;

  grid.innerHTML = '';

  featuredProducts.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    card.innerHTML = `
      <img 
        src="assets/images/${product.image}" 
        alt="${product.title}" 
        class="product-card-image"
      />
      <h3 class="product-card-title">${product.title}</h3>
      <p class="product-card-price">$${product.price.toFixed(2)}</p>
      <button class="product-card-button" onclick="goToProduct('${product.design}')">
        Shop Now
      </button>
    `;
    
    grid.appendChild(card);
  });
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

  form.addEventListener('submit', async (e) => {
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
          body: JSON.stringify({ email })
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
  // Load product data (for future use)
  const data = await loadProductData();
  console.log('Product data loaded:', data);

  // Render featured products
  renderFeaturedProducts();

  // Setup newsletter form
  setupNewsletterForm();

  // Update cart count if needed
  updateCartCount();
}

// Update cart count in navigation (if you add a cart icon)
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  // You can add a cart count badge to the nav if desired
  console.log('Cart has', totalItems, 'items');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHomePage);
} else {
  initHomePage();
}

// Export for use in other scripts
window.goToProduct = goToProduct;
