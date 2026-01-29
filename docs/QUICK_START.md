# Quick Start Guide - Configuration & Customization

## Installation

### Automated (Recommended)

```bash
./install.sh
```

Follow the interactive prompts. The script will:

1. Check your system (Node.js, npm)
2. Install all dependencies
3. Configure Square payments (optional)
4. Set up WordPress integration (optional)
5. Create and validate `.env` file
6. Test all JSON data files

### Manual

```bash
npm install
cp .env.example .env
# Edit .env with your credentials
npm start
```

## Theme Customization

### Using the Theme Script

```bash
./customize-theme.sh
```

Choose from:

- **Ocean** (Blue/Cyan) - Professional, trustworthy
- **Forest** (Green) - Natural, eco-friendly
- **Sunset** (Orange/Pink) - Warm, energetic
- **Purple** (Purple) - Luxury, creative
- **Custom** - Your own colors

### Manual Theme Customization

Edit `assets/css/styles.css`:

```css
:root {
  /* Primary Brand Colors */
  --primary-color: #3b82f6; /* Main buttons, links */
  --secondary-color: #10b981; /* Accents, highlights */
  --accent-purple: #8b5cf6; /* Special elements */

  /* Typography */
  --font-family-heading: 'Luckiest Guy', cursive;
  --font-size-base: 1rem;

  /* Spacing */
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;

  /* Shadows */
  --shadow-lg: 3px 6px 12px rgba(12, 15, 20, 0.3);
}
```

**Pro Tip:** Change one variable, it updates everywhere!

## Square Payment Setup

### Option 1: During Installation

```bash
./install.sh
# When prompted:
# Enable Square payment integration? [y/N]: y
# Enter Square Access Token: [paste your token]
# Enter Square Location ID: [paste your ID]
```

### Option 2: Environment File

Edit `.env`:

```
SQUARE_ACCESS_TOKEN=sq0atp-your-token-here
SQUARE_LOCATION_ID=your-location-id
```

### Option 3: Programmatically

In your checkout page:

```javascript
const paymentHandler = await setupSquarePayment({
  applicationId: 'YOUR_APP_ID',
  locationId: 'YOUR_LOCATION_ID',
  environment: 'sandbox', // or 'production'
  currency: 'USD',
  onPaymentSuccess: result => {
    console.log('Payment successful!', result);
    window.location.href = '/thank-you.html';
  },
  onPaymentError: error => {
    console.error('Payment failed:', error);
    alert('Payment failed. Please try again.');
  },
});
```

## WordPress Integration

### Enable During Installation

```bash
./install.sh
# When prompted:
# Enable WordPress integration? [y/N]: y
# Enter WordPress URL: https://your-wordpress-site.com
```

### Manual Configuration

Edit `assets/js/home.js` and `assets/js/product.js`:

```javascript
const CONFIG = {
  useWordPress: true,
  wordPressURL: 'https://your-site.com/wp-json/bmr/v1',
};
```

See `WORDPRESS_INTEGRATION.md` for complete setup.

## CSS Variables Reference

### Colors

```css
--primary-color, --primary-dark, --primary-light
--secondary-color, --secondary-dark, --secondary-light
--accent-purple, --accent-pink, --accent-orange
--white, --black
--gray-50 through --gray-900
--success, --warning, --error, --info
```

### Typography

```css
--font-family-base, --font-family-heading
--font-size-xs through --font-size-4xl
--font-weight-normal, --font-weight-medium, --font-weight-semibold, --font-weight-bold
--line-height-tight, --line-height-normal, --line-height-relaxed
```

### Spacing

```css
--spacing-xs, --spacing-sm, --spacing-md, --spacing-lg, --spacing-xl, --spacing-2xl, --spacing-3xl
```

### Border Radius

```css
--radius-sm, --radius-md, --radius-lg, --radius-xl, --radius-2xl, --radius-full
```

### Shadows

```css
--shadow-sm, --shadow-md, --shadow-lg, --shadow-xl, --shadow-2xl
```

### Transitions

```css
--transition-fast, --transition-base, --transition-slow, --transition-all
```

## Common Customizations

### Change Brand Colors

```css
:root {
  --primary-color: #your-color;
  --secondary-color: #your-color;
}
```

### Adjust Spacing

```css
:root {
  --spacing-md: 1.5rem; /* More spacious */
}
```

### Modify Button Style

```css
:root {
  --button-background: linear-gradient(135deg, #ff6b6b, #feca57);
  --radius-md: 20px; /* More rounded */
}
```

### Change Typography

```css
:root {
  --font-family-base: 'Your Font', sans-serif;
  --font-size-base: 1.125rem; /* Larger text */
}
```

## Troubleshooting

### Installation fails

```bash
# Check Node.js version
node -v  # Should be 14+

# Check npm
npm -v

# Clear cache and retry
rm -rf node_modules package-lock.json
npm install
```

### Theme changes don't appear

```bash
# Clear browser cache
# Restart server
npm start
```

### Square payments not working

1. Check `.env` file has correct credentials
2. Verify you're using sandbox tokens for testing
3. Check browser console for errors

### WordPress integration not loading

1. Verify WordPress URL in configuration
2. Check WordPress CORS settings
3. Ensure custom endpoints are registered
4. Check browser console for errors

## Scripts Reference

### Installation

- `./install.sh` - Full automated installation
- `npm install` - Install dependencies only

### Development

- `npm start` - Start production server
- `npm run dev` - Start with auto-reload (requires nodemon)

### Theme

- `./customize-theme.sh` - Change theme interactively

### Testing

- `node -e "JSON.parse(require('fs').readFileSync('data/colors.json'))"` - Validate colors.json
- `node -e "JSON.parse(require('fs').readFileSync('data/designs.json'))"` - Validate designs.json
- `node -e "JSON.parse(require('fs').readFileSync('data/inventory.json'))"` - Validate inventory.json

## Best Practices

1. **Always use CSS variables** - Never hard-code colors or spacing
2. **Test in multiple browsers** - Chrome, Firefox, Safari
3. **Use sandbox mode** - Test Square payments before production
4. **Backup before theme changes** - Automatic with customize-theme.sh
5. **Keep documentation updated** - Update README when adding features
6. **Version your .env** - Use .env.example as template

## Getting Help

- Check `README.md` for general info
- See `WORDPRESS_INTEGRATION.md` for WordPress setup
- Review `API_DOCUMENTATION.md` for API details
- Read `IMPLEMENTATION_SUMMARY.md` for project overview

## Next Steps

After installation:

1. Visit http://localhost:3030
2. Customize your theme
3. Add your products to `data/designs.json`
4. Configure Square for payments
5. Optional: Set up WordPress integration
6. Launch! 🚀
