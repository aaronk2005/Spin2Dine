# Spin2Dine - AI-Powered Restaurant Discovery

Spin2Dine is a gamified restaurant discovery platform that eliminates decision fatigue by turning restaurant selection into an engaging spinning wheel experience. Users set their preferences and let AI and chance decide their next culinary adventure.

## 🌟 Features

- **Decision Fatigue Solution**: Eliminates the "what should we eat?" problem
- **AI-Powered Matching**: GPT-4o analyzes preferences and validates restaurants
- **Two-Stage Spinning**: First wheel selects cuisine, second wheel picks restaurant
- **Smart Restaurant Discovery**: Google Places API integration with intelligent filtering
- **Mobile-First Design**: Responsive interface optimized for all devices
- **Real-Time Data**: Live restaurant information with ratings, photos, and directions

## 🚀 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and builds
- **Tailwind CSS** with shadcn/ui components
- **TanStack Query** for server state management
- **Wouter** for lightweight routing
- **HTML5 Canvas** for spinning wheel animations

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **Drizzle ORM** for type-safe database operations
- **PostgreSQL** for data persistence

### APIs & Services
- **Google Places API** for restaurant data
- **OpenAI GPT-4o** for restaurant analysis and recommendations
- **Browser Geolocation** for location detection

## 🛠️ Setup & Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/spin2dine.git
   cd spin2dine
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   Create a `.env` file with:
   ```env
   GOOGLE_PLACES_API_KEY=your_google_places_api_key
   OPENAI_API_KEY=your_openai_api_key
   DATABASE_URL=your_postgresql_connection_string
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 📱 How It Works

1. **Set Preferences**: Enter location, radius (in km), and budget
2. **Spin for Cuisine**: First wheel selects your cuisine type
3. **AI Analysis**: GPT-4o finds and validates restaurants
4. **Spin for Restaurant**: Second wheel picks your specific restaurant
5. **Get Results**: View details, photos, ratings, and get directions

## 🌍 Distance Measurements

The platform uses the metric system:
- Search radius: 2-40 kilometers
- Distance display: kilometers (km)
- Default radius: 15 km

## 🎯 Key Benefits

- **Eliminates Choice Paralysis**: No more endless scrolling through restaurant apps
- **Fair Selection Process**: Two-stage spinning ensures everyone gets input
- **Quality Assurance**: AI validation ensures only authentic restaurants
- **Local & Discovery Focus**: Find both popular spots and hidden gems

## 🚢 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
```bash
npm run build
# Deploy dist/ folder to your hosting provider
```

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Open a Pull Request

## 🆘 Support

For issues or questions, please open a GitHub issue or contact the development team.

---

**Made with ❤️ to solve the eternal question: "What should we eat?"**