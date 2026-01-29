// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { Client, Environment } = require('square');

const app = express();
app.use(cors());
app.use(express.json());

// Serve only specific directories to prevent exposing sensitive files
app.use('/assets', express.static(path.join(__dirname, 'public/assets')));
app.use('/data', express.static(path.join(__dirname, 'data')));

// Serve HTML files explicitly from public directory
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public/index.html')));
app.get('/product.html', (req, res) => res.sendFile(path.join(__dirname, 'public/product.html')));
app.get('/cart.html', (req, res) => res.sendFile(path.join(__dirname, 'public/cart.html')));
app.get('/checkout.html', (req, res) => res.sendFile(path.join(__dirname, 'public/checkout.html')));
app.get('/catalog.html', (req, res) => res.sendFile(path.join(__dirname, 'public/catalog.html')));
app.get('/goats.html', (req, res) => res.sendFile(path.join(__dirname, 'public/goats.html')));
app.get('/goats-index.html', (req, res) =>
  res.sendFile(path.join(__dirname, 'public/goats-index.html'))
);
app.get('/breeds.html', (req, res) => res.sendFile(path.join(__dirname, 'public/breeds.html')));
app.get('/about.html', (req, res) => res.sendFile(path.join(__dirname, 'public/about.html')));
app.get('/contact.html', (req, res) => res.sendFile(path.join(__dirname, 'public/contact.html')));
app.get('/faq.html', (req, res) => res.sendFile(path.join(__dirname, 'public/faq.html')));
app.get('/shipping.html', (req, res) => res.sendFile(path.join(__dirname, 'public/shipping.html')));
app.get('/privacy.html', (req, res) => res.sendFile(path.join(__dirname, 'public/privacy.html')));
app.get('/terms.html', (req, res) => res.sendFile(path.join(__dirname, 'public/terms.html')));

// Serve components directory for dynamic loading
app.use('/public/components', express.static(path.join(__dirname, 'public/components')));

const port = process.env.PORT || 3030;

if (!process.env.SQUARE_ACCESS_TOKEN || !process.env.SQUARE_LOCATION_ID) {
  console.warn(
    'SQUARE_ACCESS_TOKEN or SQUARE_LOCATION_ID missing in .env — server will not process payments until set.'
  );
}

const client = new Client({
  environment: Environment.Sandbox,
  accessToken: process.env.SQUARE_ACCESS_TOKEN,
});

const paymentsApi = client.paymentsApi;

// Simple rate limiting for payment endpoint (prevent abuse)
const paymentAttempts = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_ATTEMPTS = 5; // Max 5 payment attempts per minute per IP

function rateLimitPayment(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  if (!paymentAttempts.has(ip)) {
    paymentAttempts.set(ip, []);
  }

  const attempts = paymentAttempts.get(ip).filter(time => now - time < RATE_LIMIT_WINDOW);

  if (attempts.length >= MAX_ATTEMPTS) {
    return res.status(429).json({ error: 'Too many payment attempts. Please try again later.' });
  }

  attempts.push(now);
  paymentAttempts.set(ip, attempts);
  next();
}

// Contact form endpoint with rate limiting
const contactAttempts = new Map();
const CONTACT_RATE_LIMIT_WINDOW = 300000; // 5 minutes
const MAX_CONTACT_ATTEMPTS = 3; // Max 3 contact submissions per 5 minutes per IP

function rateLimitContact(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  if (!contactAttempts.has(ip)) {
    contactAttempts.set(ip, []);
  }

  const attempts = contactAttempts.get(ip).filter(time => now - time < CONTACT_RATE_LIMIT_WINDOW);

  if (attempts.length >= MAX_CONTACT_ATTEMPTS) {
    return res
      .status(429)
      .json({ error: 'Too many contact form submissions. Please try again later.' });
  }

  attempts.push(now);
  contactAttempts.set(ip, attempts);
  next();
}

app.post('/api/contact', rateLimitContact, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Input length validation
    if (name.length > 100) {
      return res.status(400).json({ error: 'Name must be 100 characters or less' });
    }
    if (subject.length > 200) {
      return res.status(400).json({ error: 'Subject must be 200 characters or less' });
    }
    if (message.length > 2000) {
      return res.status(400).json({ error: 'Message must be 2000 characters or less' });
    }

    // Basic email validation
    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    // Log the contact form submission (in production, send email via service like SendGrid)
    // eslint-disable-next-line no-console
    console.log('Contact form submission:', {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      timestamp: new Date().toISOString(),
    });

    // In production, you would send an email here using a service like:
    // - SendGrid
    // - Nodemailer
    // - AWS SES
    // For now, we'll just acknowledge receipt

    return res.json({
      success: true,
      message: 'Thank you for contacting us. We will get back to you soon!',
    });
  } catch (err) {
    console.error('Contact form error:', err);
    return res.status(500).json({ error: 'Failed to process contact form' });
  }
});

app.post('/process-payment', rateLimitPayment, async (req, res) => {
  try {
    const { sourceId, amountCents } = req.body;

    if (!sourceId || !amountCents) {
      return res.status(400).json({ error: 'Missing sourceId or amountCents' });
    }

    const idempotencyKey = uuidv4();

    const paymentBody = {
      sourceId: sourceId,
      idempotencyKey: idempotencyKey,
      amountMoney: {
        amount: parseInt(amountCents, 10),
        currency: 'USD',
      },
      locationId: process.env.SQUARE_LOCATION_ID,
    };

    const response = await paymentsApi.createPayment(paymentBody);

    // success
    return res.json({ success: true, payment: response.result.payment });
  } catch (err) {
    console.error('Payment error:', err);
    // Square SDK errors: err.result may contain details
    if (err instanceof Object && err.response) {
      return res.status(500).json({ error: err.response.body || err.message });
    }
    return res.status(500).json({ error: err.message || 'Payment failed' });
  }
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
});
