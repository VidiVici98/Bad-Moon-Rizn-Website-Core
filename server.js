// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { Client, Environment } = require('@square/square');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve static files if you put checkout.html under public or adjust

const port = process.env.PORT || 3030;

if (!process.env.SQUARE_ACCESS_TOKEN || !process.env.SQUARE_LOCATION_ID) {
  console.warn('SQUARE_ACCESS_TOKEN or SQUARE_LOCATION_ID missing in .env — server will not process payments until set.');
}

const client = new Client({
  environment: Environment.Sandbox,
  accessToken: process.env.SQUARE_ACCESS_TOKEN,
});

const paymentsApi = client.paymentsApi;

app.post('/process-payment', async (req, res) => {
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
        currency: 'USD'
      },
      locationId: process.env.SQUARE_LOCATION_ID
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
  console.log(`Server listening on http://localhost:${port}`);
});
