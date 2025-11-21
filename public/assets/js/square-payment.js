// =====================================================
// Square Payment Configuration Module
// Plug-and-play Square integration
// =====================================================

/**
 * Square Payment Handler
 * Easy-to-configure payment processing with Square
 */
class SquarePaymentHandler {
  constructor(config = {}) {
    this.config = {
      applicationId: config.applicationId || process.env.SQUARE_APPLICATION_ID,
      locationId: config.locationId || process.env.SQUARE_LOCATION_ID,
      environment: config.environment || 'sandbox', // 'sandbox' or 'production'
      currency: config.currency || 'USD',
      country: config.country || 'US',
      ...config
    };
    
    this.paymentForm = null;
    this.card = null;
    this.isInitialized = false;
  }

  /**
   * Initialize Square payment form
   */
  async initialize() {
    if (this.isInitialized) {
      console.warn('Square Payment Handler already initialized');
      return;
    }

    try {
      // Wait for Square.js to load
      if (typeof Square === 'undefined') {
        throw new Error('Square.js not loaded. Include the Square SDK script.');
      }

      // Initialize payments
      const payments = Square.payments(
        this.config.applicationId,
        this.config.locationId
      );

      // Create card payment method
      this.card = await payments.card();
      await this.card.attach('#card-container');

      this.paymentForm = payments;
      this.isInitialized = true;

      console.log('Square Payment Handler initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Square Payment Handler:', error);
      this.displayError(error.message);
      return false;
    }
  }

  /**
   * Process payment
   * @param {number} amount - Amount in cents
   * @param {Object} options - Additional payment options
   */
  async processPayment(amount, options = {}) {
    if (!this.isInitialized) {
      throw new Error('Payment handler not initialized. Call initialize() first.');
    }

    try {
      // Tokenize card
      const result = await this.card.tokenize();

      if (result.status === 'OK') {
        return await this.sendPaymentToServer(result.token, amount, options);
      } else {
        let errorMessage = 'Tokenization failed';
        if (result.errors) {
          errorMessage = result.errors.map(error => error.message).join(', ');
        }
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      this.displayError(error.message);
      throw error;
    }
  }

  /**
   * Send payment to server
   * @private
   */
  async sendPaymentToServer(token, amount, options) {
    const response = await fetch('/process-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sourceId: token,
        amountCents: amount,
        currency: this.config.currency,
        ...options
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Payment failed');
    }

    return data;
  }

  /**
   * Display error message
   * @private
   */
  displayError(message) {
    const errorElement = document.getElementById('payment-errors');
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.style.display = 'block';
    }
  }

  /**
   * Clear error message
   */
  clearError() {
    const errorElement = document.getElementById('payment-errors');
    if (errorElement) {
      errorElement.textContent = '';
      errorElement.style.display = 'none';
    }
  }

  /**
   * Destroy payment form
   */
  async destroy() {
    if (this.card) {
      await this.card.destroy();
      this.card = null;
    }
    this.paymentForm = null;
    this.isInitialized = false;
  }

  /**
   * Get payment form status
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      environment: this.config.environment,
      currency: this.config.currency
    };
  }
}

/**
 * Cart calculation utilities
 */
class CartCalculator {
  constructor(config = {}) {
    this.shippingRate = config.shippingRate || 5.00;
    this.taxRate = config.taxRate || 0; // Set your tax rate
    this.currency = config.currency || 'USD';
  }

  /**
   * Calculate cart totals
   * @param {Array} cartItems - Array of cart items
   */
  calculate(cartItems) {
    const subtotal = cartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);

    const tax = subtotal * this.taxRate;
    const shipping = cartItems.length > 0 ? this.shippingRate : 0;
    const total = subtotal + tax + shipping;

    return {
      subtotal: this.formatMoney(subtotal),
      tax: this.formatMoney(tax),
      shipping: this.formatMoney(shipping),
      total: this.formatMoney(total),
      totalCents: Math.round(total * 100),
      itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0)
    };
  }

  /**
   * Format money for display
   * @param {number} amount - Amount in dollars
   */
  formatMoney(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: this.currency
    }).format(amount);
  }
}

/**
 * Quick setup function for common use case
 */
async function setupSquarePayment(options = {}) {
  // Default configuration
  const config = {
    applicationId: options.applicationId,
    locationId: options.locationId,
    environment: options.environment || 'sandbox',
    onPaymentSuccess: options.onPaymentSuccess || ((result) => {
      alert('Payment successful! Order ID: ' + result.payment.id);
      window.location.href = '/order-confirmation.html';
    }),
    onPaymentError: options.onPaymentError || ((error) => {
      alert('Payment failed: ' + error.message);
    })
  };

  // Initialize payment handler
  const paymentHandler = new SquarePaymentHandler(config);
  const initialized = await paymentHandler.initialize();

  if (!initialized) {
    console.error('Failed to initialize Square payments');
    return null;
  }

  // Setup form submit handler
  const form = document.getElementById('checkoutForm');
  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      paymentHandler.clearError();

      // Get cart and calculate total
      const cart = JSON.parse(localStorage.getItem('cart')) || [];
      const calculator = new CartCalculator();
      const totals = calculator.calculate(cart);

      if (totals.itemCount === 0) {
        alert('Your cart is empty');
        return;
      }

      // Disable submit button
      const submitButton = event.target.querySelector('button[type="submit"]');
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Processing...';
      }

      try {
        // Process payment
        const result = await paymentHandler.processPayment(totals.totalCents, {
          cart: cart,
          totals: totals
        });

        // Clear cart on success
        localStorage.removeItem('cart');

        // Call success handler
        config.onPaymentSuccess(result);
      } catch (error) {
        // Call error handler
        config.onPaymentError(error);

        // Re-enable submit button
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = 'Pay';
        }
      }
    });
  }

  return paymentHandler;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SquarePaymentHandler,
    CartCalculator,
    setupSquarePayment
  };
}

// Make available globally for browser
if (typeof window !== 'undefined') {
  window.SquarePaymentHandler = SquarePaymentHandler;
  window.CartCalculator = CartCalculator;
  window.setupSquarePayment = setupSquarePayment;
}
