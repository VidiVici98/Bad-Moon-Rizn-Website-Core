# Production Deployment Guide

This guide covers deploying Bad Moon Rizn to production environments.

## 📋 Table of Contents

- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Environment Setup](#environment-setup)
- [Deployment Options](#deployment-options)
- [Security Considerations](#security-considerations)
- [Post-Deployment Steps](#post-deployment-steps)
- [Monitoring & Maintenance](#monitoring--maintenance)

## Pre-Deployment Checklist

### Code Quality

- [ ] All tests pass (`npm test`)
- [ ] Linting passes (`npm run lint`)
- [ ] No console.log statements in production code
- [ ] Code review completed
- [ ] Security scan completed (CodeQL)
- [ ] Dependencies updated and audited (`npm audit`)

### Configuration

- [ ] Environment variables configured
- [ ] Square credentials set (production keys)
- [ ] Database connections verified (if using)
- [ ] CORS settings configured for production domain
- [ ] Rate limiting configured appropriately

### Content

- [ ] All product images optimized and uploaded
- [ ] Product data validated (`npm test`)
- [ ] Content reviewed and approved
- [ ] Legal pages updated (privacy, terms, etc.)

### Testing

- [ ] Manual testing on staging environment
- [ ] Cross-browser testing completed
- [ ] Mobile responsiveness verified
- [ ] Payment flow tested end-to-end
- [ ] SSL certificate verified
- [ ] Performance testing completed

## Environment Setup

### Required Environment Variables

Create a `.env` file with production values:

```bash
# Server Configuration
PORT=3030
NODE_ENV=production

# Square Payment Configuration
SQUARE_ACCESS_TOKEN=your_production_access_token
SQUARE_LOCATION_ID=your_production_location_id
SQUARE_ENVIRONMENT=production  # or 'sandbox' for testing

# Optional: WordPress Integration
WORDPRESS_URL=https://your-wordpress-site.com
WORDPRESS_API_KEY=your_api_key

# Optional: Email Configuration
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@badmoonrizn.com
SMTP_PASS=your_smtp_password

# Optional: Analytics
GOOGLE_ANALYTICS_ID=UA-XXXXXXXXX-X
```

### Production vs Sandbox

**Sandbox (Testing):**

- Use Square sandbox credentials
- Test payment flows without real charges
- Debug and verify integrations

**Production:**

- Use Square production credentials
- Real payments are processed
- Ensure PCI compliance

## Deployment Options

### Option 1: Platform as a Service (PaaS)

#### Heroku

1. **Install Heroku CLI**

   ```bash
   curl https://cli-assets.heroku.com/install.sh | sh
   ```

2. **Login and create app**

   ```bash
   heroku login
   heroku create bad-moon-rizn
   ```

3. **Set environment variables**

   ```bash
   heroku config:set SQUARE_ACCESS_TOKEN=your_token
   heroku config:set SQUARE_LOCATION_ID=your_location_id
   heroku config:set NODE_ENV=production
   ```

4. **Deploy**

   ```bash
   git push heroku main
   ```

5. **Scale dynos**
   ```bash
   heroku ps:scale web=1
   ```

**Heroku-specific files:**

Create `Procfile`:

```
web: node server.js
```

#### Railway.app

1. **Connect repository**
   - Visit [railway.app](https://railway.app)
   - Connect GitHub repository
   - Select branch to deploy

2. **Configure environment variables**
   - Add all required variables in Railway dashboard
   - Set `NODE_ENV=production`

3. **Deploy**
   - Railway auto-deploys on push to configured branch

#### Render

1. **Create new Web Service**
   - Connect GitHub repository
   - Set build command: `npm install`
   - Set start command: `npm start`

2. **Configure environment**
   - Add environment variables in Render dashboard
   - Set `NODE_ENV=production`

3. **Deploy**
   - Render auto-deploys on push

### Option 2: Virtual Private Server (VPS)

#### DigitalOcean / AWS / Linode

1. **Create server**
   - Ubuntu 22.04 LTS recommended
   - Minimum: 1GB RAM, 1 CPU
   - Recommended: 2GB RAM, 2 CPUs

2. **Initial server setup**

   ```bash
   # SSH into server
   ssh root@your_server_ip

   # Create deploy user
   adduser deploy
   usermod -aG sudo deploy
   su - deploy

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2 (process manager)
   sudo npm install -g pm2
   ```

3. **Deploy application**

   ```bash
   # Clone repository
   git clone https://github.com/VidiVici98/Bad-Moon-Rizn-Website-Core.git
   cd Bad-Moon-Rizn-Website-Core

   # Install dependencies
   npm install --production

   # Create .env file
   nano .env
   # Add production environment variables

   # Start with PM2
   pm2 start server.js --name "bad-moon-rizn"
   pm2 save
   pm2 startup
   ```

4. **Configure Nginx reverse proxy**

   ```bash
   sudo apt install nginx
   sudo nano /etc/nginx/sites-available/badmoonrizn
   ```

   Add configuration:

   ```nginx
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;

       location / {
           proxy_pass http://localhost:3030;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

   Enable site:

   ```bash
   sudo ln -s /etc/nginx/sites-available/badmoonrizn /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

5. **Install SSL certificate**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

### Option 3: Static Site + Serverless

For frontend-only deployment with serverless functions:

#### Netlify + Netlify Functions

1. **Deploy frontend to Netlify**
   - Connect GitHub repository
   - Build command: (leave empty for static)
   - Publish directory: `public`

2. **Create serverless function for payments**
   Create `netlify/functions/process-payment.js`:

   ```javascript
   const { Client, Environment } = require('square');

   exports.handler = async event => {
     if (event.httpMethod !== 'POST') {
       return { statusCode: 405, body: 'Method Not Allowed' };
     }

     try {
       const { sourceId, amountCents } = JSON.parse(event.body);

       const client = new Client({
         environment: Environment.Production,
         accessToken: process.env.SQUARE_ACCESS_TOKEN,
       });

       const { result } = await client.paymentsApi.createPayment({
         sourceId,
         idempotencyKey: require('uuid').v4(),
         amountMoney: {
           amount: parseInt(amountCents, 10),
           currency: 'USD',
         },
         locationId: process.env.SQUARE_LOCATION_ID,
       });

       return {
         statusCode: 200,
         body: JSON.stringify({ success: true, payment: result.payment }),
       };
     } catch (error) {
       return {
         statusCode: 500,
         body: JSON.stringify({ error: error.message }),
       };
     }
   };
   ```

## Security Considerations

### Essential Security Measures

1. **HTTPS Only**
   - Always use SSL/TLS certificates
   - Redirect HTTP to HTTPS
   - Enable HSTS headers

2. **Environment Variables**
   - Never commit `.env` file
   - Use secure secret management
   - Rotate credentials regularly

3. **Rate Limiting**
   - Payment endpoints already have rate limiting
   - Consider adding rate limiting to other endpoints
   - Use services like Cloudflare for DDoS protection

4. **CORS Configuration**

   ```javascript
   // In server.js, update CORS for production
   app.use(
     cors({
       origin: 'https://yourdomain.com',
       credentials: true,
     })
   );
   ```

5. **Security Headers**
   Add to server.js:

   ```javascript
   app.use((req, res, next) => {
     res.setHeader('X-Content-Type-Options', 'nosniff');
     res.setHeader('X-Frame-Options', 'DENY');
     res.setHeader('X-XSS-Protection', '1; mode=block');
     res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
     next();
   });
   ```

6. **Input Validation**
   - Validate all user inputs
   - Sanitize data before processing
   - Use parameterized queries if using database

7. **Dependency Security**

   ```bash
   # Regular security audits
   npm audit
   npm audit fix

   # Keep dependencies updated
   npm update
   ```

### PCI Compliance

When handling payments:

- Never store credit card data
- Use Square's secure payment forms
- Maintain SSL/TLS encryption
- Follow Square's security guidelines
- Regular security audits

## Post-Deployment Steps

### Immediate Actions

1. **Verify deployment**

   ```bash
   curl -I https://yourdomain.com
   # Should return 200 OK with HTTPS
   ```

2. **Test critical paths**
   - Homepage loads correctly
   - Product customization works
   - Cart operations function
   - Checkout process completes
   - Payment processing works (small test transaction)

3. **Configure monitoring**
   - Set up uptime monitoring (UptimeRobot, Pingdom)
   - Configure error tracking (Sentry, LogRocket)
   - Enable application logs
   - Set up alerts for critical errors

4. **DNS configuration**
   - Point domain to server/platform
   - Configure WWW redirect
   - Set up email forwarding if needed

5. **Analytics**
   - Install Google Analytics
   - Configure conversion tracking
   - Set up goal funnels

### First Week

- [ ] Monitor error logs daily
- [ ] Check payment processing
- [ ] Review performance metrics
- [ ] Verify backups are running
- [ ] Test all user workflows
- [ ] Gather initial user feedback

## Monitoring & Maintenance

### Daily Monitoring

- Server uptime and response times
- Error rates and logs
- Payment transaction success rate
- Resource usage (CPU, memory, disk)

### Weekly Maintenance

- Review analytics data
- Check for security updates
- Update content as needed
- Monitor inventory levels
- Backup verification

### Monthly Tasks

- Dependency updates
- Security audit
- Performance optimization
- Review and rotate logs
- Customer feedback analysis

### Monitoring Tools

**Free Options:**

- UptimeRobot - Uptime monitoring
- Google Analytics - Traffic analysis
- PM2 - Process monitoring (if self-hosted)
- New Relic (free tier) - Application performance

**Paid Options:**

- Datadog - Infrastructure monitoring
- Sentry - Error tracking
- LogRocket - Session replay
- Cloudflare - CDN and security

### Backup Strategy

**What to Backup:**

- Product data (`data/*.json` files)
- Environment configuration
- User-uploaded content (if any)
- Database (if using)

**Backup Schedule:**

- Daily automated backups
- Keep 30 days of daily backups
- Keep 12 months of monthly backups
- Store backups off-site

**Testing Backups:**

- Monthly restore test
- Document restore procedure
- Verify backup integrity

## Rollback Procedure

If issues occur after deployment:

1. **Identify the problem**
   - Check error logs
   - Review recent changes
   - Assess impact

2. **Quick rollback options**

   **Heroku:**

   ```bash
   heroku rollback
   ```

   **PM2:**

   ```bash
   git checkout previous-stable-tag
   npm install
   pm2 restart bad-moon-rizn
   ```

   **Platform deployments:**
   - Use platform's rollback feature
   - Or deploy previous stable commit

3. **Communicate**
   - Inform stakeholders
   - Update status page if available
   - Post on social media if needed

4. **Post-mortem**
   - Document what went wrong
   - Update procedures
   - Implement preventive measures

## Performance Optimization

### Production Optimizations

1. **Enable compression**

   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

2. **Cache static assets**

   ```javascript
   app.use(
     express.static('public', {
       maxAge: '1d',
       etag: true,
     })
   );
   ```

3. **CDN for assets**
   - Use Cloudflare or similar
   - Serve images from CDN
   - Enable caching headers

4. **Database optimization** (if using)
   - Index frequently queried fields
   - Use connection pooling
   - Implement caching layer (Redis)

## Troubleshooting

### Common Issues

**Port already in use:**

```bash
lsof -i :3030
kill -9 <PID>
```

**Permission denied:**

```bash
sudo chown -R deploy:deploy /path/to/app
```

**Module not found:**

```bash
rm -rf node_modules package-lock.json
npm install
```

**502 Bad Gateway (Nginx):**

```bash
# Check if app is running
pm2 list
# Check nginx logs
sudo tail -f /var/log/nginx/error.log
```

## Support

For deployment assistance:

- Review [README.md](../README.md) for setup basics
- Check [CONTRIBUTING.md](../CONTRIBUTING.md) for development workflow
- Open an issue on GitHub
- Contact support@badmoonrizn.com

---

**Last Updated:** January 2026
**Version:** 1.0.0
