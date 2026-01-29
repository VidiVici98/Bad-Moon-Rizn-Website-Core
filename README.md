# Bad Moon Rizn - Goat-Themed Apparel Store

[![CI](https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core/workflows/CI/badge.svg)](https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core/actions)
[![CodeQL](https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core/workflows/CodeQL/badge.svg)](https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core/security/code-scanning)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)

## Overview

Bad Moon Rizn is a modern, interactive e-commerce website for selling goat-themed apparel (shirts, hoodies) with a fun, playful design and WordPress integration capability.

## 📚 Documentation

- **[Quick Start Guide](docs/QUICK_START.md)** - Get up and running in 5 minutes
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Production deployment instructions
- **[Next Steps & Roadmap](docs/NEXT_STEPS.md)** - Future enhancements and priorities
- **[Contributing Guidelines](CONTRIBUTING.md)** - How to contribute to the project
- **[Adding New Designs](docs/ADDING_NEW_DESIGNS.md)** - Guide for adding products
- **[WordPress Integration](docs/WORDPRESS_INTEGRATION.md)** - WordPress setup guide
- **[API Documentation](docs/API_DOCUMENTATION.md)** - Complete API reference

## Features

### Core Functionality

- **Product Customization**
  - Multiple product types (shirts, hoodies)
  - Color selection with live preview
  - Size selection with inventory tracking
  - Design overlay selection
  - Front/back design placement
- **Interactive UI**
  - Real-time color overlays with alpha mask support
  - Dynamic pricing display
  - Out-of-stock indicators
  - Related products recommendations
  - Request modal for unavailable items

- **Shopping Experience**
  - LocalStorage-based cart
  - Quantity management
  - Checkout with Square payment integration
  - Responsive design (mobile & desktop)

- **WordPress Integration**
  - Pull product data from WordPress REST API
  - WooCommerce compatibility
  - Fallback to local JSON files
  - Easy content management without coding

### Pages

1. **Homepage (index.html)** - Hero section, featured products, newsletter signup
2. **Product Page (product.html)** - Main shopping interface with customization
3. **Cart (cart.html)** - Review and manage cart items
4. **Checkout (checkout.html)** - Square payment processing

## Quick Start

### Automated Installation (Recommended)

The easiest way to get started:

```bash
# Clone the repository
git clone https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core.git
cd Bad-Moon-Rizn-Website-Core

# Run automated installer
chmod +x install.sh
./install.sh
```

The installer will:

- ✅ Check system requirements (Node.js, npm)
- ✅ Install dependencies automatically
- ✅ Configure environment variables interactively
- ✅ Set up Square payments (optional)
- ✅ Enable WordPress integration (optional)
- ✅ Validate all configuration files
- ✅ Create systemd service (Linux, optional)

### Manual Installation

If you prefer to install manually:

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update with your Square credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```
SQUARE_ACCESS_TOKEN=your_square_sandbox_token
SQUARE_LOCATION_ID=your_square_location_id
PORT=3030
```

### 3. Start the Server

```bash
npm start
# or for development with auto-reload
npm run dev
```

### 4. Access the Site

Open `http://localhost:3030` in your browser

## Customization

### Theme Customization

Easily customize colors and branding with the theme script:

```bash
# Run the theme customizer
chmod +x customize-theme.sh
./customize-theme.sh
```

Choose from preset themes:

- **Ocean** - Blue/Cyan theme
- **Forest** - Green nature theme
- **Sunset** - Orange/Pink warm theme
- **Purple** - Purple luxury theme
- **Custom** - Define your own colors

Or edit CSS variables directly in `assets/css/styles.css`:

```css
:root {
  /* Primary Colors */
  --primary-color: #3b82f6; /* Main brand color */
  --secondary-color: #10b981; /* Accent color */
  --accent-purple: #8b5cf6; /* Highlight color */

  /* Customize any variable to match your brand */
}
```

**All CSS uses variables** - No hard-coded colors!  
Change once, updates everywhere automatically.

### Square Payment Configuration

Two ways to configure Square payments:

**Option 1: Using the installer**

```bash
./install.sh
# Follow prompts to enter Square credentials
```

**Option 2: Using the payment module directly**

```javascript
// In your checkout page
const paymentHandler = await setupSquarePayment({
  applicationId: 'YOUR_APP_ID',
  locationId: 'YOUR_LOCATION_ID',
  environment: 'sandbox', // or 'production'
  onPaymentSuccess: result => {
    // Handle successful payment
  },
  onPaymentError: error => {
    // Handle payment error
  },
});
```

See `assets/js/square-payment.js` for full documentation.

## Project Structure

```
Bad-Moon-Rizn-Website-Core/
├── index.html              # Homepage
├── product.html            # Product customization page
├── cart.html              # Shopping cart
├── checkout.html          # Checkout with Square
├── server.js              # Express server for payments
├── assets/
│   ├── css/
│   │   ├── styles.css     # Global styles
│   │   ├── home.css       # Homepage styles
│   │   ├── product.css    # Product page styles
│   │   ├── cart.css       # Cart styles
│   │   └── checkout.css   # Checkout styles
│   ├── js/
│   │   ├── home.js        # Homepage functionality
│   │   ├── product.js     # Product customization logic
│   │   └── cart.js        # Cart management
│   └── images/            # Product images and overlays
├── data/
│   ├── colors.json        # Available color options
│   └── designs.json       # Available design overlays
├── WORDPRESS_INTEGRATION.md  # WordPress setup guide
└── package.json
```

## Managing Content

### Editing Product Details

Navigate to `/data` folder and edit JSON files:

#### Colors (`colors.json`)

```json
{
  "colors": [
    {
      "data-name": "white",
      "data-color": "#ffffff",
      "title": "White"
    }
  ]
}
```

Attributes:

- **data-name**: Unique identifier (no spaces, use hyphens)
- **data-color**: Hex color code
- **title**: Display name (can include spaces)

#### Designs (`designs.json`)

```json
{
  "designs": [
    {
      "data-name": "its-a-togg-thing",
      "image": "overlay-test.webp",
      "title": "Its A Togg Thing",
      "related": ["haunted-by-goats"]
    }
  ]
}
```

Attributes:

- **data-name**: Unique identifier
- **image**: Filename in `/assets/images/`
- **title**: Display name
- **related**: Array of related design data-names

### Adding New Products

The catalog system is fully data-driven for easy updates. For detailed instructions, see [docs/ADDING_NEW_DESIGNS.md](docs/ADDING_NEW_DESIGNS.md)

**Quick steps:**

1. **Add design image** to `public/assets/images/` (preferably .webp with transparent background)
2. **Update catalog-inventory.json** with new design entry including inventory levels
3. **Update designs.json** with new entry (optional, for related products)
4. **Validate changes**: Run `npm run validate-data`
5. No code changes required!

The catalog automatically generates multiple product cards per design, showing a good mix of shirt/hoodie variants with diverse colors.

## WordPress Integration

For dynamic content management via WordPress, see [WORDPRESS_INTEGRATION.md](WORDPRESS_INTEGRATION.md)

Quick setup:

1. Enable WordPress mode in `assets/js/home.js` and `assets/js/product.js`:

```javascript
const CONFIG = {
  useWordPress: true,
  wordPressURL: 'https://your-site.com/wp-json/bmr/v1',
};
```

2. Follow WordPress setup instructions in integration guide

## Development

### Adding New Features

The codebase is modular and designed for easy extension:

- **New product types**: Update `productImages` and `basePrices` in `product.js`
- **New payment providers**: Modify `server.js` and `checkout.html`
- **Additional customization options**: Add to product page UI and state management
- **Marketing features**: Extend homepage with new sections

### Inventory Management

Current implementation uses in-memory inventory (resets on page reload). For production:

- Sync with WordPress/WooCommerce (see integration guide)
- Implement server-side inventory API
- Add database for persistent storage

## Deployment

### Static Hosting (Frontend Only)

Deploy to Netlify, Vercel, or GitHub Pages:

```bash
# Build files are already static, just deploy the repository
```

### Full Stack (with Payment Processing)

Deploy to Heroku, DigitalOcean, or AWS:

```bash
# Set environment variables
# Deploy with Node.js server
npm start
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Dependencies

- **express**: Web server
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment configuration
- **uuid**: Unique ID generation
- **square**: Payment processing SDK

## To Do

See [docs/NEXT_STEPS.md](docs/NEXT_STEPS.md) for the complete roadmap and priorities.

**Immediate priorities:**

- [ ] Fix hoodie component color glitch
- [ ] Clean up console statements for production
- [ ] Add unit test suite
- [ ] Import additional designs
- [ ] Enhanced Square payment handling

**Completed:**

- [x] Related products recommendations
- [x] Dynamic catalog cards with color variety
- [x] Data-driven design/color system
- [x] CI/CD workflows
- [x] Comprehensive documentation

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

**Quick Start for Contributors:**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Submit a pull request

## License

© 2025 Bad Moon Rizn. All rights reserved.

## Support

For questions or issues, please open an issue on GitHub.
