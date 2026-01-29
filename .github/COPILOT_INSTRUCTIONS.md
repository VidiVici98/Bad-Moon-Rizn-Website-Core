# GitHub Copilot Instructions

This file provides context and guidelines for GitHub Copilot when working on the Bad Moon Rizn e-commerce website.

## Project Overview

Bad Moon Rizn is a modern, interactive e-commerce website for selling goat-themed apparel (shirts, hoodies). The project uses a Node.js/Express backend with vanilla JavaScript frontend, Square payment integration, and optional WordPress content management.

### Technology Stack

- **Backend**: Node.js with Express.js
- **Frontend**: Vanilla JavaScript (modern ES6+), HTML5, CSS3
- **Payment Processing**: Square SDK
- **Package Manager**: npm
- **Development Tools**: ESLint, Prettier, nodemon

### Key Dependencies

- `express` - Web server framework
- `square` - Payment processing SDK
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment configuration
- `uuid` - Unique ID generation

## Development Workflow

### Build and Run Commands

```bash
# Install dependencies
npm install

# Start production server
npm start

# Start development server with auto-reload
npm run dev

# Run linter
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Format code with Prettier
npm run format

# Check code formatting
npm run format:check

# Validate data files
npm test  # or npm run validate-data
```

### Testing

- Run `npm test` to validate all JSON data files (colors, designs, inventory, catalog)
- Manual testing required for UI/UX changes across all pages
- Test on multiple browsers: Chrome, Firefox, Safari, and mobile browsers
- Validate responsive design at breakpoints: 375px (mobile), 768px (tablet), 1920px (desktop)

### Environment Setup

1. Copy `.env.example` to `.env`
2. Configure Square payment credentials:
   - `SQUARE_ACCESS_TOKEN` - Square API token
   - `SQUARE_LOCATION_ID` - Square location ID
   - `PORT` - Server port (default: 3030)

## Code Style and Conventions

### JavaScript

- **Style Guide**: ESLint configuration enforces consistent style
- **Indentation**: 2 spaces (no tabs)
- **Quotes**: Single quotes (with escape exception)
- **Semicolons**: Required
- **Naming Conventions**:
  - Variables/functions: `camelCase`
  - Constants: `UPPER_CASE` or `camelCase` for objects
  - Classes: `PascalCase`
- **Console statements**: Remove debug `console.log` statements before committing (use `console.error` for actual errors, `console.warn` for warnings)
- **Async patterns**: Prefer `async/await` over `.then()` chains
- **Error handling**: Always handle errors gracefully

### CSS

- **CSS Variables**: Use CSS custom properties for all colors and spacing
- **No hard-coded colors**: All colors must use variables from `:root`
- **Organization**: Keep styles organized by component/page
- **Responsive**: Mobile-first approach, test all breakpoints
- **Naming**: BEM convention when appropriate

### HTML

- **Semantic HTML5**: Use semantic elements (`<header>`, `<nav>`, `<main>`, `<article>`, etc.)
- **Accessibility**: Include ARIA labels and alt text
- **Indentation**: Consistent 2-space indentation
- **IDs and Classes**: Use descriptive, meaningful names

### Git Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): subject

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation changes
- style: Code style changes (formatting)
- refactor: Code refactoring
- test: Adding or updating tests
- chore: Maintenance tasks
```

Examples:

```
feat(catalog): add dynamic color rotation for product cards
fix(cart): resolve quantity increment bug
docs(readme): update installation instructions
```

## Project Structure

```
Bad-Moon-Rizn-Website-Core/
├── public/                     # Static frontend files
│   ├── assets/
│   │   ├── css/               # Stylesheets
│   │   │   ├── styles.css     # Global styles with CSS variables
│   │   │   ├── homepage.css   # Homepage-specific styles
│   │   │   ├── catalog.css    # Catalog page styles
│   │   │   ├── product.css    # Product page styles
│   │   │   ├── cart.css       # Cart page styles
│   │   │   ├── checkout.css   # Checkout page styles
│   │   │   ├── goats.css      # Goat pages styles
│   │   │   └── breeds.css     # Breed information styles
│   │   ├── js/                # JavaScript modules
│   │   │   ├── main.js        # Shared utilities
│   │   │   ├── home.js        # Homepage functionality
│   │   │   ├── catalog.js     # Product catalog functionality
│   │   │   ├── product.js     # Product customization logic
│   │   │   ├── cart.js        # Cart management
│   │   │   ├── checkout.js    # Checkout process
│   │   │   ├── square-payment.js  # Square payment integration
│   │   │   └── goats.js       # Goat animations and pages
│   │   └── images/            # Product images and design overlays
│   ├── index.html             # Homepage
│   ├── catalog.html           # Product catalog page
│   ├── product.html           # Product customization page
│   ├── cart.html              # Shopping cart page
│   ├── checkout.html          # Checkout page
│   ├── about.html             # About page
│   ├── contact.html           # Contact page
│   ├── faq.html               # FAQ page
│   ├── goats.html             # Goat information pages
│   ├── goats-index.html       # Goat index/listing
│   ├── breeds.html            # Breed information
│   ├── privacy.html           # Privacy policy
│   ├── shipping.html          # Shipping information
│   └── terms.html             # Terms of service
├── data/                      # JSON data files (product catalog)
│   ├── colors.json            # Available product colors
│   ├── designs.json           # Design overlay definitions
│   ├── inventory.json         # Stock levels
│   ├── product-types.json     # Product type definitions
│   └── catalog-inventory.json # Complete catalog with inventory
├── scripts/                   # Utility scripts
│   └── validate-data.js       # Data validation script
├── docs/                      # Documentation
├── server.js                  # Express server (payment processing)
├── .env                       # Environment variables (not in repo)
├── .env.example               # Example environment configuration
├── .eslintrc.json             # ESLint configuration
├── .prettierrc.json           # Prettier configuration
└── package.json               # Project dependencies and scripts
```

## Key Architecture Patterns

### Data-Driven Design

The catalog system is fully data-driven:

- Product data stored in JSON files under `data/`
- No hard-coded product information in HTML/JS
- Easy to add new products by updating JSON files
- Validation script ensures data integrity

### LocalStorage Cart

- Cart data persists in browser LocalStorage
- Cart operations in `cart.js` module
- No server-side cart (stateless backend)

### Modular JavaScript

- Each page has its own JS module
- `main.js` contains shared utilities
- No global variables (use module scope)
- Event delegation for dynamic content

### WordPress Integration (Optional)

- Can pull product data from WordPress REST API
- Falls back to local JSON files if WordPress unavailable
- Toggle with `useWordPress` config in JS files

## Common Tasks

### Adding New Products

1. Add design image to `public/assets/images/` (preferably .webp with transparent background)
2. Update `data/catalog-inventory.json` with new design entry
3. Optionally update `data/designs.json` for related products
4. Run `npm test` to validate changes
5. No code changes required!

See `docs/ADDING_NEW_DESIGNS.md` for detailed instructions.

### Adding New Colors

1. Edit `data/colors.json`:
   ```json
   {
     "data-name": "unique-identifier",
     "data-color": "#hexcode",
     "title": "Display Name"
   }
   ```
2. Run `npm test` to validate
3. Color automatically appears in UI

### Modifying Styles

1. Use CSS variables from `:root` in `public/assets/css/styles.css`
2. Never hard-code colors - always use variables
3. Test responsive design at all breakpoints
4. Run `npm run format` before committing

### Payment Integration

- Square payment logic in `public/assets/js/square-payment.js`
- Server-side payment processing in `server.js`
- Test with Square sandbox credentials
- See `docs/DEPLOYMENT.md` for production setup

## Important Notes

### What NOT to Do

- ❌ Don't hard-code colors in CSS - use CSS variables
- ❌ Don't hard-code product data in HTML/JS - use JSON files
- ❌ Don't leave debug `console.log` statements in code
- ❌ Don't commit `.env` file
- ❌ Don't modify data files without running validation
- ❌ Don't break existing functionality for unrelated changes

### What TO Do

- ✅ Use CSS variables for all colors and spacing
- ✅ Validate data files with `npm test` after changes
- ✅ Run linter (`npm run lint:fix`) before committing
- ✅ Format code (`npm run format`) before committing
- ✅ Test responsive design at all breakpoints
- ✅ Handle errors gracefully with try/catch
- ✅ Follow conventional commit message format
- ✅ Update documentation when changing functionality

## Known Issues and Limitations

- Hoodie component has color overlay glitch (known issue, in progress)
- Inventory resets on page reload (in-memory only)
- No server-side cart persistence
- Square payment testing requires sandbox credentials

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Resources

- [README.md](../README.md) - Project overview and quick start
- [CONTRIBUTING.md](../CONTRIBUTING.md) - Contribution guidelines
- [docs/](../docs/) - Detailed documentation
- [docs/QUICK_START.md](../docs/QUICK_START.md) - Setup guide
- [docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md) - Deployment instructions
- [docs/API_DOCUMENTATION.md](../docs/API_DOCUMENTATION.md) - API reference

## Questions or Issues?

- Check documentation in `docs/` directory
- Review existing code for patterns and conventions
- Open an issue on GitHub for bugs or feature requests
- Follow the contributing guidelines in `CONTRIBUTING.md`
