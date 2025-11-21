# WordPress Integration Guide

## Overview
This document explains how to integrate the Bad Moon Rizn apparel store with WordPress for easy content management without requiring coding knowledge.

## Architecture

The front-end is built with vanilla JavaScript and can pull data from:
1. **Local JSON files** (default) - `/data/colors.json` and `/data/designs.json`
2. **WordPress REST API** - Dynamic loading from WordPress custom post types or WooCommerce

## WordPress Setup Options

### Option 1: Custom Post Types (Recommended for Simple Setup)

#### 1. Create Custom Post Types

Add to your theme's `functions.php`:

```php
// Register Custom Post Type for Designs
function bmr_register_design_post_type() {
    $args = array(
        'labels' => array(
            'name' => 'Designs',
            'singular_name' => 'Design'
        ),
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true, // Enable REST API
        'supports' => array('title', 'editor', 'thumbnail', 'custom-fields'),
        'menu_icon' => 'dashicons-art'
    );
    register_post_type('bmr_design', $args);
}
add_action('init', 'bmr_register_design_post_type');

// Register Custom Post Type for Colors
function bmr_register_color_post_type() {
    $args = array(
        'labels' => array(
            'name' => 'Colors',
            'singular_name' => 'Color'
        ),
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true,
        'supports' => array('title', 'custom-fields'),
        'menu_icon' => 'dashicons-admin-appearance'
    );
    register_post_type('bmr_color', $args);
}
add_action('init', 'bmr_register_color_post_type');
```

#### 2. Add Custom Fields

Install **Advanced Custom Fields (ACF)** plugin and create field groups:

**For Designs:**
- `design_image` (Image)
- `data_name` (Text) - unique identifier (e.g., "its-a-togg-thing")
- `related_designs` (Post Object - Multiple)

**For Colors:**
- `data_name` (Text) - unique identifier (e.g., "white")
- `hex_color` (Color Picker)

#### 3. Create Custom REST API Endpoints

Add to your theme's `functions.php`:

```php
// Custom REST endpoint for designs
add_action('rest_api_init', function() {
    register_rest_route('bmr/v1', '/designs', array(
        'methods' => 'GET',
        'callback' => 'bmr_get_designs',
        'permission_callback' => '__return_true'
    ));
    
    register_rest_route('bmr/v1', '/colors', array(
        'methods' => 'GET',
        'callback' => 'bmr_get_colors',
        'permission_callback' => '__return_true'
    ));
});

function bmr_get_designs() {
    $designs = get_posts(array(
        'post_type' => 'bmr_design',
        'posts_per_page' => -1,
        'post_status' => 'publish'
    ));
    
    $result = array();
    foreach($designs as $design) {
        $image = get_field('design_image', $design->ID);
        $related = get_field('related_designs', $design->ID);
        $related_names = array();
        
        if($related) {
            foreach($related as $rel) {
                $related_names[] = get_field('data_name', $rel->ID);
            }
        }
        
        $result[] = array(
            'data-name' => get_field('data_name', $design->ID),
            'image' => basename($image['url']),
            'title' => $design->post_title,
            'related' => $related_names
        );
    }
    
    return array('designs' => $result);
}

function bmr_get_colors() {
    $colors = get_posts(array(
        'post_type' => 'bmr_color',
        'posts_per_page' => -1,
        'post_status' => 'publish',
        'orderby' => 'menu_order',
        'order' => 'ASC'
    ));
    
    $result = array();
    foreach($colors as $color) {
        $result[] = array(
            'data-name' => get_field('data_name', $color->ID),
            'data-color' => get_field('hex_color', $color->ID),
            'title' => $color->post_title
        );
    }
    
    return array('colors' => $result);
}
```

#### 4. Enable WordPress Integration in Front-End

In `assets/js/home.js` and `assets/js/product.js`, update:

```javascript
const CONFIG = {
  useWordPress: true,
  wordPressURL: 'https://your-wordpress-site.com/wp-json/bmr/v1'
};
```

### Option 2: WooCommerce Integration (For E-Commerce Features)

#### 1. Install WooCommerce
Install and activate WooCommerce plugin.

#### 2. Configure Products
- Create products as "Variable Products"
- Add variations for colors and sizes
- Use product attributes for design selection
- Set inventory per variation

#### 3. Use WooCommerce REST API
Update configuration to use WooCommerce endpoints:

```javascript
const CONFIG = {
  useWordPress: true,
  wordPressURL: 'https://your-site.com/wp-json/wc/v3',
  consumerKey: 'your_consumer_key',
  consumerSecret: 'your_consumer_secret'
};
```

#### 4. Sync Inventory
Create a WordPress plugin or use WooCommerce hooks to sync inventory:

```php
add_action('woocommerce_product_set_stock', 'bmr_sync_inventory');

function bmr_sync_inventory($product) {
    // Export inventory to JSON file or REST endpoint
    $inventory = array();
    // ... build inventory structure
    file_put_contents(
        get_template_directory() . '/data/inventory.json',
        json_encode($inventory)
    );
}
```

## Front-End Data Loading

The JavaScript automatically falls back to local JSON if WordPress loading fails:

1. Attempts to load from WordPress REST API (if enabled)
2. Falls back to local `/data/colors.json` and `/data/designs.json`
3. Logs errors to console for debugging

## Managing Content

### Adding a New Design (Without Code)

**Using WordPress:**
1. Go to WordPress Admin → Designs → Add New
2. Enter design title (e.g., "Haunted By Goats")
3. Upload design image
4. Fill in custom fields:
   - `data_name`: haunted-by-goats (no spaces, lowercase)
   - `related_designs`: Select related designs
5. Publish

**Using JSON (Fallback):**
Edit `/data/designs.json`:

```json
{
  "data-name": "haunted-by-goats",
  "image": "haunted-by-goats.webp",
  "title": "Haunted By Goats",
  "related": ["its-a-togg-thing", "resting-bitch-face"]
}
```

### Adding a New Color

**Using WordPress:**
1. Go to WordPress Admin → Colors → Add New
2. Enter color name (e.g., "Purple")
3. Fill in custom fields:
   - `data_name`: purple
   - `hex_color`: #800080
4. Publish

**Using JSON:**
Edit `/data/colors.json`:

```json
{
  "data-name": "purple",
  "data-color": "#800080",
  "title": "Purple"
}
```

### Updating Inventory

**Using WooCommerce:**
1. Go to Products → Select product
2. Go to Variations tab
3. Update stock for each variation

**Using JSON:**
Edit inventory object in `/assets/js/product.js` (temporary solution)

## Best Practices

1. **Always upload images** to WordPress Media Library first
2. **Use consistent naming** for data-name fields (lowercase, hyphens)
3. **Test changes** on a staging site before production
4. **Keep backups** of JSON files as fallback
5. **Monitor console** for API errors

## Troubleshooting

### WordPress data not loading
- Check CORS settings on WordPress
- Verify REST API is enabled (`/wp-json/` is accessible)
- Check browser console for errors
- Verify custom endpoints are registered

### Images not displaying
- Ensure images are in `/assets/images/` directory
- Check file names match exactly (case-sensitive)
- Verify image uploads in WordPress Media Library

### Inventory not syncing
- Check WooCommerce product variations
- Verify custom sync code is active
- Check file permissions on `/data/` directory

## Security Considerations

1. **API Authentication**: Use WordPress Application Passwords or OAuth for authenticated requests
2. **CORS**: Configure WordPress to allow requests from your domain
3. **Rate Limiting**: Implement caching to reduce API calls
4. **Sanitization**: Always sanitize data from WordPress before using

## Future Enhancements

- Real-time inventory sync via webhooks
- Admin dashboard for inventory management
- Automated image optimization
- Multi-language support via WPML
- Customer reviews integration
- Analytics and reporting

## Support

For issues or questions, refer to:
- WordPress REST API documentation
- WooCommerce REST API documentation
- This repository's README.md
