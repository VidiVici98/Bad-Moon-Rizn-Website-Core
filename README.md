# Bad Moon Rizn - Goat-Themed Apparel Store

## Overview
Bad Moon Rizn is a modern, interactive e-commerce website for selling goat-themed apparel (shirts, hoodies) with a fun, playful design and WordPress integration capability.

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

1. **Add design image** to `/assets/images/` (preferably .webp with transparent background)
2. **Update designs.json** with new entry
3. **(Optional)** Add related designs for recommendations
4. No code changes required!

## WordPress Integration

For dynamic content management via WordPress, see [WORDPRESS_INTEGRATION.md](WORDPRESS_INTEGRATION.md)

Quick setup:
1. Enable WordPress mode in `assets/js/home.js` and `assets/js/product.js`:
```javascript
const CONFIG = {
  useWordPress: true,
  wordPressURL: 'https://your-site.com/wp-json/bmr/v1'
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
- [ ] Fix hoodie component color glitch
- [ ] Import additional designs
- [ ] Dynamic product descriptions from WordPress
- [ ] Enhanced Square payment handling
- [x] Related products recommendations
- [x] Homepage with featured products
- [x] WordPress integration documentation
- [x] JSON data structure

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License
© 2025 Bad Moon Rizn. All rights reserved.

## Support
For questions or issues, please open an issue on GitHub.
