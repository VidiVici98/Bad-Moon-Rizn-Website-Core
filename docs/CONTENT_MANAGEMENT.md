# Content Management Guide for Bad Moon Rizn

## Easy Updates Without Coding

This guide shows how to add new colors, designs, and products without touching any code.

## Adding New Colors

**File:** `data/colors.json`

Simply add a new color object to the array:

```json
{
  "data-name": "navy",
  "data-color": "#001f3f",
  "title": "Navy Blue"
}
```

**Fields:**

- `data-name`: Internal identifier (lowercase, no spaces)
- `data-color`: Hex color code (e.g., #ff0000 for red)
- `title`: Display name shown to customers

**Example - Adding Purple:**

```json
{
  "colors": [
    {
      "data-name": "purple",
      "data-color": "#8b5cf6",
      "title": "Purple"
    }
  ]
}
```

The color will automatically appear on the product page!

## Adding New Designs

**File:** `data/designs.json`

Add a new design with its image and related products:

```json
{
  "data-name": "my-new-design",
  "image": "my-new-design.webp",
  "title": "My New Design",
  "description": "Description of the design",
  "related": ["other-design-1", "other-design-2"]
}
```

**Fields:**

- `data-name`: Internal identifier (lowercase, dashes instead of spaces)
- `image`: Filename of the design image (must be in `assets/images/`)
- `title`: Display name
- `description`: Optional description
- `related`: Array of related design data-names (for recommendations)

**Steps:**

1. Save your design image as a .webp or .png file
2. Upload it to `assets/images/` folder
3. Add the JSON entry
4. Refresh the page - design appears automatically!

## Adding New Product Types

**File:** `data/product-types.json` (new file to create)

Add support for bags, mugs, hats, etc:

```json
{
  "productTypes": [
    {
      "id": "tote-bag",
      "name": "Tote Bag",
      "basePrice": 19.99,
      "sizes": ["One Size"],
      "category": "accessories",
      "image": "tote-bag-template.webp",
      "description": "Durable canvas tote bag"
    },
    {
      "id": "mug",
      "name": "Coffee Mug",
      "basePrice": 12.99,
      "sizes": ["11oz", "15oz"],
      "category": "drinkware",
      "image": "mug-template.webp"
    }
  ]
}
```

## Updating Inventory

**File:** `data/inventory.json`

Update stock levels as inventory changes:

```json
{
  "inventory": {
    "shirt": {
      "white": { "S": 10, "M": 5, "L": 0, "XL": 8 }
    },
    "tote-bag": {
      "natural": { "One Size": 20 }
    }
  }
}
```

When a size shows 0, it automatically displays as "Out of Stock" on the website.

## Supplier Inventory Sync

### Option 1: Manual Update (Easy)

1. Receive inventory update from supplier
2. Open `data/inventory.json`
3. Update the numbers
4. Save the file
5. Changes appear immediately!

### Option 2: CSV Import (Advanced)

Create a CSV file with:

```
product,color,size,quantity
shirt,white,S,10
shirt,white,M,15
shirt,black,L,8
```

Use the import tool:

```bash
npm run import-inventory inventory.csv
```

### Option 3: WordPress Integration

Enable WordPress mode and manage inventory through WooCommerce:

1. Products sync automatically
2. Update stock in WooCommerce admin
3. Website reflects changes in real-time

## Adding Product Images

### For Designs:

1. **Create your design** (transparent PNG recommended)
2. **Optimize for web:**
   - Use WebP format for smaller file size
   - Or use PNG with transparency
   - Recommended size: 800x800px
3. **Name it:** Use lowercase, dashes: `my-goat-design.webp`
4. **Upload to:** `assets/images/`
5. **Reference in data/designs.json**

### For Product Templates:

1. **Product mockup images** go in `assets/images/`
2. **Naming convention:**
   - `shirt-test-front.webp` (front view)
   - `shirt-test-back.webp` (back view)
   - `hoodie-test-front.webp`
   - `tote-bag-template.webp`

## Quick Reference Commands

### Test your changes locally:

```bash
npm start
# Visit http://localhost:3030
```

### Validate JSON files:

```bash
npm run validate-data
```

### Add multiple colors at once:

Edit `data/colors.json` and add all colors in one go:

```json
{
  "colors": [
    { "data-name": "red", "data-color": "#ef4444", "title": "Red" },
    { "data-name": "orange", "data-color": "#f97316", "title": "Orange" },
    { "data-name": "yellow", "data-color": "#eab308", "title": "Yellow" }
  ]
}
```

## Common Tasks

### Task: Add a new design from supplier

1. Save design image to `assets/images/new-design.webp`
2. Open `data/designs.json`
3. Add:

```json
{
  "data-name": "new-design",
  "image": "new-design.webp",
  "title": "New Design Name",
  "related": []
}
```

4. Done! Appears on site immediately.

### Task: Update inventory after receiving shipment

1. Open `data/inventory.json`
2. Update quantities:

```json
"white": { "S": 25, "M": 30, "L": 20, "XL": 15 }
```

3. Save. Stock levels update instantly.

### Task: Add new color option

1. Open `data/colors.json`
2. Add color entry
3. No other changes needed - it appears automatically!

### Task: Discontinue a design

1. Open `data/designs.json`
2. Remove the design entry
3. Or set inventory to 0 to show "out of stock"

## Advanced: Bulk Updates

For large inventory changes, use the bulk update script:

Create `inventory-update.json`:

```json
{
  "updates": [
    { "product": "shirt", "color": "white", "size": "M", "quantity": 50 },
    { "product": "shirt", "color": "black", "size": "L", "quantity": 30 }
  ]
}
```

Run:

```bash
npm run bulk-update inventory-update.json
```

## Tips

✅ **Always backup** before making changes  
✅ **Test locally** before deploying  
✅ **Use the validator** to check JSON syntax  
✅ **Keep image files small** (< 500KB each)  
✅ **Use consistent naming** (lowercase, dashes)  
✅ **Update related products** for better recommendations

## Troubleshooting

**Color not appearing?**

- Check JSON syntax (commas, quotes)
- Ensure hex code starts with #
- Run `npm run validate-data`

**Design not showing?**

- Verify image file exists in `assets/images/`
- Check filename matches exactly (case-sensitive)
- Image format should be webp or png

**Inventory not updating?**

- Clear browser cache
- Check JSON format
- Verify product/color names match exactly

## Support

For questions or issues:

1. Check `QUICK_START.md`
2. Review `API_DOCUMENTATION.md`
3. Test with `npm run validate-data`
