# API Documentation

## Local Data API

The application uses JSON files for product data management.

### Endpoints (Local File System)

#### 1. Colors

**File:** `/data/colors.json`

**Structure:**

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

#### 2. Designs

**File:** `/data/designs.json`

**Structure:**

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

#### 3. Inventory

**File:** `/data/inventory.json`

**Structure:**

```json
{
  "inventory": {
    "shirt": {
      "white": { "S": 10, "M": 10, "L": 10, "XL": 10 }
    },
    "hoodie": {
      "white": { "S": 8, "M": 8, "L": 8, "XL": 8 }
    }
  },
  "lastUpdated": "2025-11-17T02:00:00.000Z"
}
```

## WordPress REST API Integration

When `useWordPress: true` in configuration:

### Custom Endpoints

#### GET /wp-json/bmr/v1/colors

Returns all available colors.

**Response:**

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

#### GET /wp-json/bmr/v1/designs

Returns all available designs with related products.

**Response:**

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

#### GET /wp-json/bmr/v1/inventory

Returns current inventory levels.

**Response:**

```json
{
  "inventory": {
    "shirt": {
      "white": { "S": 10, "M": 10, "L": 10, "XL": 10 }
    }
  },
  "lastUpdated": "2025-11-17T02:00:00.000Z"
}
```

#### POST /wp-json/bmr/v1/newsletter/subscribe

Subscribe to newsletter.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Subscribed successfully"
}
```

## Payment Processing API

### POST /process-payment

Process Square payment.

**Request Body:**

```json
{
  "sourceId": "cnon:card-nonce-ok",
  "amountCents": 1999
}
```

**Response (Success):**

```json
{
  "success": true,
  "payment": {
    "id": "payment_id",
    "status": "COMPLETED"
  }
}
```

**Response (Error):**

```json
{
  "error": "Payment failed message"
}
```

## LocalStorage Structure

### Cart

**Key:** `cart`

**Structure:**

```json
[
  {
    "id": "shirt-white-S-design.webp-front",
    "title": "Product Title",
    "type": "shirt",
    "color": "white",
    "size": "S",
    "side": "front",
    "design": "design.webp",
    "quantity": 1,
    "price": 14.99,
    "image": "assets/images/shirt-test-front.webp"
  }
]
```

## Configuration

### Frontend Configuration

**File:** `assets/js/home.js` and `assets/js/product.js`

```javascript
const CONFIG = {
  useWordPress: false, // Enable WordPress integration
  wordPressURL: 'https://your-site.com/wp-json/bmr/v1',
};
```

### Server Configuration

**File:** `.env`

```
SQUARE_ACCESS_TOKEN=your_token
SQUARE_LOCATION_ID=your_location
PORT=3030
```

## Error Handling

All API calls implement fallback mechanisms:

1. **WordPress Primary**: Attempts WordPress REST API
2. **JSON Fallback**: Falls back to local JSON files
3. **Console Logging**: Errors logged to browser console
4. **User Feedback**: User-friendly error messages

## Rate Limiting

Consider implementing rate limiting for:

- Newsletter subscriptions
- Payment processing
- Inventory checks

## CORS Configuration

WordPress site must allow CORS from your domain:

```php
add_action('rest_api_init', function() {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', function($value) {
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Credentials: true');
        return $value;
    });
});
```

## Security Considerations

1. **API Keys**: Never expose Square keys in client-side code
2. **HTTPS**: Use HTTPS in production
3. **Input Validation**: Sanitize all user inputs
4. **CORS**: Restrict CORS to specific domains in production
5. **Rate Limiting**: Implement on server side
