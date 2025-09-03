# Spin2Dine Deployment Guide

## 🚀 Deploy to Vercel

### Prerequisites
- Node.js 18+ installed
- Vercel account
- Google Places API key

### Environment Variables
Set these environment variables in your Vercel dashboard:

```bash
# Required
GOOGLE_PLACES_API_KEY=your_google_places_api_key
VITE_GOOGLE_PLACES_API_KEY=your_google_places_api_key

# Optional (for enhanced AI features)
OPENAI_API_KEY=your_openai_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key
```

### Quick Deploy

1. **Fork this repository** to your GitHub account

2. **Connect to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Connect your GitHub repository
   - Select this project

3. **Configure Build Settings:**
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Set Environment Variables:**
   - Add your Google Places API key
   - Optionally add OpenAI/DeepSeek keys for enhanced AI

5. **Deploy:** Click "Deploy" and your site will be live!

### Custom Domain Setup

1. **Add Domain in Vercel:**
   - Go to your project settings
   - Navigate to "Domains"
   - Add `spin2dine.org`

2. **DNS Configuration:**
   ```
   Type: CNAME
   Name: @
   Value: cname.vercel-dns.com
   
   Type: CNAME  
   Name: www
   Value: cname.vercel-dns.com
   ```

### Build Optimization

The project is already optimized for Vercel with:
- ✅ Code splitting and chunking
- ✅ Asset optimization
- ✅ SEO meta tags
- ✅ Structured data
- ✅ Progressive Web App features
- ✅ Security headers

### SEO Features Included

- **Meta Tags:** Comprehensive title, description, keywords
- **Open Graph:** Social media sharing optimization
- **Structured Data:** Schema.org markup for search engines
- **Sitemap:** Auto-generated XML sitemap
- **Robots.txt:** Search engine crawling instructions
- **Canonical URLs:** Proper URL structure

### Performance Features

- **Bundle Splitting:** Separate vendor and app chunks
- **Image Optimization:** WebP/AVIF support
- **Lazy Loading:** Components load on demand
- **Compression:** Gzip enabled
- **Caching:** Static assets cached

### Monitoring & Analytics

To add analytics, insert tracking code in `client/index.html`:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Troubleshooting

**Common Issues:**

1. **API Key Errors:** Ensure `GOOGLE_PLACES_API_KEY` is set in Vercel environment variables
2. **Build Failures:** Check Node.js version (requires 18+)
3. **CORS Issues:** API calls are proxied through the backend to avoid CORS

**Local Development:**
```bash
npm install
npm run dev
```

**Production Build Test:**
```bash
npm run build
npm run start
```

### Security

- All API keys are server-side only
- CORS policies configured
- Security headers enabled
- No sensitive data in client-side code

### Cost Optimization

The app is designed to minimize costs:
- Uses in-memory storage (no database fees)
- Efficient API usage patterns
- Static asset optimization
- Edge caching enabled

Ready to launch! 🎉