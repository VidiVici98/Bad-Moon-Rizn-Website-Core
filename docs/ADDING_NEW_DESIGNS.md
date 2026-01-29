# Adding New Designs to the Catalog

This guide explains how to add new designs to the Bad Moon Rizn website. The catalog system is fully data-driven, making it easy to add, update, or remove designs without modifying code.

## Overview

The website uses three main data files to manage the product catalog:

- `data/designs.json` - Design information and related products
- `data/catalog-inventory.json` - Main catalog data with inventory levels
- `data/colors.json` - Available color options

## Quick Start: Adding a New Design

### Step 1: Prepare Your Design Image

1. Create your design artwork as a transparent PNG or WebP file
2. Recommended size: 512x512 pixels or larger
3. Ensure the background is transparent
4. Save the file in `public/assets/images/` with a descriptive name (e.g., `my-new-design.webp`)

### Step 2: Update catalog-inventory.json

Add your design to the `designs` array in `data/catalog-inventory.json`:

```json
{
  "id": "my-new-design",
  "name": "My New Design",
  "artwork": "assets/images/my-new-design.webp",
  "inventory": {
    "shirt": 10,
    "hoodie": 10
  }
}
```

**Fields explanation:**

- `id`: Unique identifier (use lowercase with hyphens, no spaces)
- `name`: Display name shown to customers
- `artwork`: Path to your design image (relative to the site root)
- `inventory`: Stock levels for each product type

### Step 3: Update designs.json (Optional but Recommended)

Add an entry to `data/designs.json` for related products feature:

```json
{
  "data-name": "my-new-design",
  "image": "my-new-design.webp",
  "title": "My New Design",
  "related": ["another-design-id", "yet-another-design-id"]
}
```

**Note:** The `related` array links to other designs that customers might be interested in.

### Step 4: Validate Your Changes

Run the validation script to ensure your JSON files are properly formatted:

```bash
npm run validate-data
```

You should see:

```
✓ catalog-inventory.json is valid (X designs)
✓ designs.json is valid (X designs)
✓ All data files are valid!
```

### Step 5: Test Your Changes

1. Start the development server:

   ```bash
   npm start
   ```

2. Open your browser to `http://localhost:3030/catalog.html`

3. Verify that your new design appears in the catalog with both shirt and hoodie variants

## Catalog Display Logic

The catalog automatically generates product cards based on your data:

### How Many Cards Are Generated?

For each design:

- If both shirt and hoodie inventory > 0: **2 cards** (one shirt, one hoodie)
- If only one type available: **1 card** (available type only)
- If both types out of stock: **0 cards** (design is hidden)

### Color Selection

The catalog uses a systematic color rotation to ensure variety:

- Pre-selected diverse colors: black, white, grey, charcoal, blue, lightBlue, garnet, green
- Colors rotate across designs for visual variety
- Each design shows different colors on the catalog page

**Example:** If you have 6 designs:

- Design 1: shirt (black), hoodie (white)
- Design 2: shirt (grey), hoodie (charcoal)
- Design 3: shirt (blue), hoodie (lightBlue)
- etc.

## Managing Inventory

### Adjusting Stock Levels

Edit the `inventory` object in `catalog-inventory.json`:

```json
"inventory": {
  "shirt": 0,    // Out of stock - won't show shirt variant
  "hoodie": 5    // In stock - will show hoodie variant
}
```

### Removing a Design Temporarily

Set all inventory to 0 to hide the design:

```json
"inventory": {
  "shirt": 0,
  "hoodie": 0
}
```

The design will not appear in the catalog but the data remains for when you restock.

### Removing a Design Permanently

1. Remove the entry from `data/catalog-inventory.json`
2. Remove the entry from `data/designs.json`
3. Optionally, delete the image file from `public/assets/images/`

## Adding New Colors

To add new color options to the product page:

1. Edit `data/colors.json`
2. Add a new color entry:

```json
{
  "data-color": "#hexcode",
  "data-name": "colorname",
  "title": "Display Name"
}
```

3. The color will automatically appear in:
   - Product customization page
   - Catalog rotation (if included in the selectedColors array in catalog.js)

## Troubleshooting

### My design doesn't appear in the catalog

**Check:**

1. Is the inventory > 0 for at least one product type?
2. Is the artwork path correct in catalog-inventory.json?
3. Does the image file exist in `public/assets/images/`?
4. Did you run `npm run validate-data` successfully?
5. Did you restart the server after making changes?

### The image doesn't load

**Check:**

1. Image path in JSON should be relative to site root: `assets/images/filename.webp`
2. Image file is in the correct directory: `public/assets/images/`
3. File name matches exactly (case-sensitive)
4. Image format is supported (PNG, JPEG, WebP)

### JSON validation fails

**Common issues:**

1. Missing comma between array items
2. Trailing comma after last item (not allowed in JSON)
3. Unescaped quotes in strings
4. Missing closing brackets or braces

**Use a JSON validator** to find syntax errors: https://jsonlint.com

## Best Practices

1. **Consistent Naming**: Use lowercase-with-hyphens for IDs (e.g., `resting-bitch-face`)
2. **Image Optimization**: Compress images before uploading to improve page load times
3. **Inventory Management**: Update inventory numbers regularly to reflect actual stock
4. **Related Products**: Add 2-3 related designs to encourage browsing
5. **Testing**: Always test on localhost before deploying to production
6. **Backup**: Keep backups of your JSON files before making bulk changes

## Advanced: Customizing Catalog Display

If you want to change how many variants are shown per design, edit `catalog.js`:

```javascript
// Show more than 2 cards per design
const cardsPerDesign = Math.min(3, availableApparel.length);
```

If you want to change which colors are used in rotation, edit the `selectedColors` array in `catalog.js`:

```javascript
const selectedColors = [
  'black',
  'white',
  'grey',
  'charcoal',
  'blue',
  'lightBlue',
  'garnet',
  'green',
  'navy',
  'olive', // Add more colors here
].filter(c => colors.includes(c));
```

**Important:** Colors must first exist in `data/colors.json` before adding them to this array. If a color name doesn't exist in colors.json, it will be automatically filtered out by the `.filter()` call, so it's safe to include them, but they won't be displayed.

## Summary

The catalog system is designed to be:

- ✅ **Easy to update** - Just edit JSON files
- ✅ **Future-proof** - Add unlimited designs without code changes
- ✅ **Automatic** - Display logic handles variants and colors
- ✅ **Validated** - Built-in checks prevent errors

For questions or issues, refer to the main README.md or open an issue on GitHub.
