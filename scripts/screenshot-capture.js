#!/usr/bin/env node

/**
 * Comprehensive Screenshot Capture Script
 * Captures all pages with realistic demo content in both mobile and desktop viewports
 */

const fs = require('fs');
const path = require('path');

// Screenshot configuration
const BASE_URL = 'http://localhost:3030';
const REPO_ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(REPO_ROOT, 'docs/screenshots');
const DESKTOP_DIR = path.join(OUTPUT_DIR, 'desktop');
const MOBILE_DIR = path.join(OUTPUT_DIR, 'mobile');
const STATES_DIR = path.join(OUTPUT_DIR, 'states');

// Viewport configurations
const VIEWPORTS = {
  desktop: { width: 1920, height: 1080 },
  mobile: { width: 375, height: 667 }
};

// Pages to capture
const PAGES = [
  { name: '01-homepage', url: '/', description: 'Homepage with hero and featured products' },
  { name: '02-catalog', url: '/catalog.html', description: 'Product catalog with all designs' },
  { name: '03-product-default', url: '/product.html', description: 'Product page default state' },
  { name: '04-cart-empty', url: '/cart.html', description: 'Empty shopping cart' },
  { name: '05-checkout-empty', url: '/checkout.html', description: 'Checkout page' },
  { name: '06-goats-index', url: '/goats-index.html', description: 'Goats breed index' },
  { name: '07-goat-detail', url: '/goats.html?goat=ch-badmoonrizn-karakadey', description: 'Individual goat with pedigree' },
  { name: '08-faq', url: '/faq.html', description: 'FAQ page' },
  { name: '09-about', url: '/about.html', description: 'About page' },
  { name: '10-contact', url: '/contact.html', description: 'Contact page' },
  { name: '11-privacy', url: '/privacy.html', description: 'Privacy policy' },
  { name: '12-terms', url: '/terms.html', description: 'Terms of service' },
  { name: '13-shipping', url: '/shipping.html', description: 'Shipping information' },
  { name: '14-breeds', url: '/breeds.html', description: 'Breeds page' }
];

// Product page states to capture
const PRODUCT_STATES = [
  {
    name: 'product-black-shirt',
    description: 'Product page with black shirt',
    actions: async (page) => {
      await page.waitForLoadState('networkidle');
      // Select black color
      const blackBtn = await page.$('[data-color="#000000"]');
      if (blackBtn) {
        await blackBtn.click();
        await page.waitForLoadState('domcontentloaded');
      }
    }
  },
  {
    name: 'product-hoodie',
    description: 'Product page with hoodie selected',
    actions: async (page) => {
      await page.waitForLoadState('networkidle');
      // Select hoodie
      const hoodieBtn = await page.$('[data-product-type="hoodie"]');
      if (hoodieBtn) {
        await hoodieBtn.click();
        await page.waitForLoadState('domcontentloaded');
      }
    }
  },
  {
    name: 'product-with-design',
    description: 'Product page with design selected',
    actions: async (page) => {
      await page.waitForLoadState('networkidle');
      // Select a design from dropdown
      const designSelect = await page.$('#design-dropdown');
      if (designSelect) {
        await designSelect.selectOption({ index: 1 }); // Select second design option
        await page.waitForLoadState('domcontentloaded');
      }
    }
  }
];

// Cart items to add for realistic screenshots
const CART_ITEMS = [
  {
    productType: 'shirt',
    color: 'black',
    colorName: 'Black',
    design: 'resting-bitch-face',
    designName: 'Resting Bitch Face',
    size: 'M',
    quantity: 2,
    placement: 'front',
    price: 14.99
  },
  {
    productType: 'hoodie',
    color: 'grey',
    colorName: 'Grey',
    design: 'its-a-togg-thing',
    designName: 'Its A Togg Thing',
    size: 'L',
    quantity: 1,
    placement: 'front',
    price: 29.99
  },
  {
    productType: 'shirt',
    color: 'blue',
    colorName: 'Blue',
    design: 'haunted-by-goats',
    designName: 'Haunted By Goats',
    size: 'M',
    quantity: 1,
    placement: 'front',
    price: 14.99
  }
];

async function ensureDirectories() {
  [OUTPUT_DIR, DESKTOP_DIR, MOBILE_DIR, STATES_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

async function addItemsToCart(page) {
  console.log('  → Adding items to cart...');
  
  // Add items to localStorage
  await page.evaluate((items) => {
    const cartItems = items.map((item, index) => ({
      id: `cart-item-${index}`,
      ...item
    }));
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, CART_ITEMS);
  
  console.log(`  → Added ${CART_ITEMS.length} items to cart`);
}

async function captureScreenshot(page, filepath, fullPage = true) {
  await page.screenshot({ 
    path: filepath, 
    fullPage: fullPage,
    type: 'png'
  });
  console.log(`  ✓ Saved: ${filepath}`);
}

async function captureAllPages() {
  console.log('\n🚀 Starting screenshot capture...\n');
  
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ headless: true });
  
  for (const viewport of ['desktop', 'mobile']) {
    console.log(`\n📱 Capturing ${viewport.toUpperCase()} screenshots...\n`);
    
    const context = await browser.newContext({
      viewport: VIEWPORTS[viewport],
      deviceScaleFactor: viewport === 'mobile' ? 2 : 1
    });
    
    const page = await context.newPage();
    const outputDir = viewport === 'desktop' ? DESKTOP_DIR : MOBILE_DIR;
    
    // Capture regular pages
    for (const pageConfig of PAGES) {
      console.log(`Capturing: ${pageConfig.name} (${pageConfig.description})`);
      
      try {
        const url = `${BASE_URL}${pageConfig.url}`;
        await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
        // Wait for page to be fully rendered
        await page.waitForLoadState('domcontentloaded');
        
        const filepath = path.join(outputDir, `${pageConfig.name}-${viewport}.png`);
        await captureScreenshot(page, filepath);
        
      } catch (error) {
        console.error(`  ✗ Error capturing ${pageConfig.name}: ${error.message}`);
      }
    }
    
    // Capture cart with items (desktop only for now)
    if (viewport === 'desktop') {
      console.log('Capturing: 04-cart-with-items (Cart with demo items)');
      try {
        await addItemsToCart(page);
        await page.goto(`${BASE_URL}/cart.html`, { waitUntil: 'networkidle' });
        await page.waitForLoadState('domcontentloaded');
        
        const filepath = path.join(outputDir, '04-cart-with-items-desktop.png');
        await captureScreenshot(page, filepath);
      } catch (error) {
        console.error(`  ✗ Error capturing cart with items: ${error.message}`);
      }
      
      // Capture checkout with items
      console.log('Capturing: 05-checkout-with-items (Checkout with demo items)');
      try {
        await page.goto(`${BASE_URL}/checkout.html`, { waitUntil: 'networkidle' });
        await page.waitForLoadState('domcontentloaded');
        
        const filepath = path.join(outputDir, '05-checkout-with-items-desktop.png');
        await captureScreenshot(page, filepath);
      } catch (error) {
        console.error(`  ✗ Error capturing checkout with items: ${error.message}`);
      }
    }
    
    await context.close();
  }
  
  // Capture product page states (desktop only)
  console.log('\n🎨 Capturing product page STATES (desktop)...\n');
  
  const desktopContext = await browser.newContext({
    viewport: VIEWPORTS.desktop,
    deviceScaleFactor: 1
  });
  
  const desktopPage = await desktopContext.newPage();
  
  for (const state of PRODUCT_STATES) {
    console.log(`Capturing state: ${state.name} (${state.description})`);
    
    try {
      await desktopPage.goto(`${BASE_URL}/product.html`, { waitUntil: 'networkidle' });
      
      if (state.actions) {
        await state.actions(desktopPage);
      }
      
      const filepath = path.join(STATES_DIR, `${state.name}-desktop.png`);
      await captureScreenshot(desktopPage, filepath);
      
    } catch (error) {
      console.error(`  ✗ Error capturing ${state.name}: ${error.message}`);
    }
  }
  
  await desktopContext.close();
  await browser.close();
  
  console.log('\n✅ Screenshot capture complete!\n');
}

async function main() {
  try {
    await ensureDirectories();
    await captureAllPages();
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

main();
