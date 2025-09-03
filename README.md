# 🍕 Spin2Dine - AI-Powered Restaurant Discovery

**Eliminate decision fatigue with AI-powered restaurant discovery through fun spinning wheels!**

Spin2Dine transforms the "What should we eat?" question into an engaging experience. Our platform uses Google Places API and OpenAI GPT-4o to curate personalized restaurant recommendations, then lets you discover your perfect meal through interactive spinning wheels.

## ✨ Features

### 🎯 Core Experience
- **Two-Stage Selection:** First spin for cuisine, then spin for restaurant
- **AI-Powered Matching:** GPT-4o analyzes and validates restaurant quality
- **Smart Filtering:** Location, price, dietary restrictions, and preferences
- **Real-Time Data:** Live restaurant information via Google Places API

### 🧠 Intelligence Features
- **Advanced Cuisine Matching:** Intelligent keyword analysis for authentic results
- **Preference Learning:** Adapts to user behavior and preferences
- **Quality Validation:** AI filters out non-restaurants and poor matches
- **Fallback Systems:** Multiple search strategies ensure results

### 🎨 User Experience
- **Responsive Design:** Perfect on mobile, tablet, and desktop
- **Smooth Animations:** Framer Motion powered interactions
- **Intuitive Flow:** Clear step-by-step process
- **Accessibility:** WCAG compliant interface

## 🚀 Live Demo

Visit **[spin2dine.com](https://spin2dine.com)** to try it now!

## 🛠️ Tech Stack

### Frontend
- **React 18** + **TypeScript** for type-safe UI
- **Vite** for fast development and optimized builds
- **Tailwind CSS** + **Radix UI** for consistent styling
- **Framer Motion** for smooth animations
- **Wouter** for lightweight routing

### Backend
- **Express** server with TypeScript
- **Google Places API** for restaurant data
- **OpenAI GPT-4o** for intelligent analysis
- **In-memory storage** for user preferences

### Deployment
- **Vercel** for hosting and serverless functions
- **Edge caching** for fast global performance
- **Security headers** and CORS protection

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │    │  Express API    │    │  External APIs  │
│                 │    │                 │    │                 │
│ • Spinning UI   │◄──►│ • Places Proxy  │◄──►│ • Google Places │
│ • Preferences   │    │ • AI Analysis   │    │ • OpenAI GPT-4o │
│ • Results       │    │ • User Storage  │    │ • DeepSeek AI   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🎮 How It Works

1. **Set Preferences:** Location, budget, dietary needs
2. **Spin for Cuisine:** Interactive wheel selects cuisine type  
3. **AI Discovery:** Smart search finds matching restaurants
4. **Spin for Restaurant:** Final wheel picks your dining destination
5. **Get Results:** View details, photos, reviews, and directions

## 🔧 Development

### Prerequisites
- Node.js 18+
- Google Places API key

### Setup
```bash
# Clone repository
git clone <repository-url>
cd SpinDineDiscovery

# Install dependencies
npm install

# Set environment variables
cp .env.example .env
# Add your API keys to .env

# Start development server
npm run dev
```

### Environment Variables
```bash
# Required
GOOGLE_PLACES_API_KEY=your_google_places_api_key
VITE_GOOGLE_PLACES_API_KEY=your_google_places_api_key

# Optional (enhanced AI features)
OPENAI_API_KEY=your_openai_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key
```

### Scripts
```bash
npm run dev      # Development server
npm run build    # Production build  
npm run check    # TypeScript check
npm run start    # Production server
```

## 📦 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

**Quick Deploy to Vercel:**
1. Fork this repo
2. Connect to Vercel
3. Add environment variables
4. Deploy!

## 🎯 SEO Optimization

The app includes comprehensive SEO features:

- **Meta Tags:** Optimized titles, descriptions, keywords
- **Open Graph:** Social media sharing cards  
- **Structured Data:** Schema.org markup for search engines
- **Sitemap & Robots.txt:** Search engine directives
- **Performance:** Core Web Vitals optimized

## 🔒 Security & Privacy

- **API Security:** All keys server-side only
- **CORS Protection:** Proper cross-origin policies
- **Data Privacy:** No personal data stored permanently
- **Security Headers:** XSS, CSRF, clickjacking protection

## 🧪 Key Components

### `CanvasSpinningWheel`
Interactive spinning wheel with realistic physics and animations.

### `PreferencesForm`
Multi-step form with location autocomplete and preference selection.

### `RestaurantResults`
Comprehensive restaurant display with photos, reviews, and actions.

### `IntelligentSearchEngine`
AI-powered restaurant matching and quality analysis.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🎉 Credits

Built with ❤️ for food lovers who hate decision fatigue!

- **AI Models:** OpenAI GPT-4o, DeepSeek
- **Data:** Google Places API  
- **UI:** Radix UI, Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React

---

**Ready to spin your way to delicious discoveries?** 🎲✨

Visit **[spin2dine.com](https://spin2dine.com)** and never ask "where should we eat?" again!