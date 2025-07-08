# Spin2Dine - Restaurant Discovery Platform

## Overview

Spin2Dine is a gamified restaurant discovery application that helps users eliminate decision fatigue by turning restaurant selection into an engaging spinning wheel experience. Users set their preferences (location, cuisine, price range, dietary restrictions) and spin a wheel to discover restaurants in their area. The application integrates with Google Places API for restaurant data and uses AI enhancements for personalized recommendations.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Canvas Rendering**: Multiple spinning wheel implementations using HTML5 Canvas

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with JSON responses
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL configured via Drizzle Kit

### Key Components

#### Core Features
1. **Spinning Wheel Engine**: Multiple wheel implementations (Canvas-based, Modern, High-tech variants)
2. **Restaurant Search**: Google Places API integration with intelligent filtering
3. **User Preferences**: Location-based search with cuisine and price filtering
4. **AI Enhancement**: DeepSeek API integration for restaurant recommendations
5. **Geolocation**: Browser-based location detection with fallback to manual entry

#### Database Schema
- **Users**: Authentication and user management
- **UserPreferences**: Location, radius, cuisines, price ranges, dietary restrictions
- **SpinHistory**: Track user's previous restaurant selections
- **FavoriteRestaurants**: User's saved restaurants

#### UI Components
- **Responsive Design**: Mobile-first approach with breakpoint-specific optimizations
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support
- **Animation**: Smooth spinning animations with sound effects
- **Modern UX**: Glass morphism effects, gradient backgrounds, interactive elements

## Data Flow

1. **User Input**: Location and preferences collected via forms
2. **Geocoding**: Address converted to coordinates using Google Places API
3. **Restaurant Search**: Places API queries filtered by preferences
4. **AI Processing**: DeepSeek AI enhances and validates restaurant results
5. **Wheel Generation**: Restaurants populated into spinning wheel interface
6. **Selection**: User spins wheel, algorithm selects restaurant
7. **Results Display**: Selected restaurant shown with details, directions, and sharing options
8. **History Tracking**: Selection saved to user's spin history

## External Dependencies

### APIs and Services
- **Google Places API**: Restaurant search, details, photos, and geocoding
- **DeepSeek AI API**: Restaurant recommendation enhancement and validation
- **Browser Geolocation API**: User location detection

### NPM Packages
- **UI/UX**: @radix-ui components, lucide-react icons, framer-motion animations
- **Database**: drizzle-orm, @neondatabase/serverless, connect-pg-simple
- **HTTP**: @tanstack/react-query, wouter routing
- **Development**: vite, tsx, tailwindcss, typescript

### Font and Asset Dependencies
- **Google Fonts**: Inter, Playfair Display, Dancing Script
- **Font Awesome**: Icon library for enhanced UI
- **Unsplash**: Fallback images for restaurants without photos

## Deployment Strategy

### Development Environment
- **Platform**: Replit with Node.js 20 runtime
- **Database**: PostgreSQL 16 module
- **Hot Reload**: Vite dev server with HMR
- **Port Configuration**: Local port 5000, external port 80

### Production Build
- **Frontend**: Vite build optimized for production
- **Backend**: esbuild bundling with ESM format
- **Deployment Target**: Autoscale deployment on Replit
- **Static Assets**: Served from dist/public directory

### Environment Configuration
- **Development**: NODE_ENV=development with tsx execution
- **Production**: NODE_ENV=production with compiled JavaScript
- **API Keys**: Environment variables for Google Places and DeepSeek AI

## Changelog
```
Changelog:
- July 8, 2025: Updated platform to use kilometers instead of miles for distance measurements and search radius
- July 8, 2025: Final production cleanup - removed all console.log statements, testing scripts, and unnecessary files for deployment
- July 8, 2025: Removed all spinning animations from location pin and loading states for cleaner interface
- July 8, 2025: Enhanced main page messaging to focus on solving decision fatigue with AI-powered restaurant discovery
- July 8, 2025: Cleaned up codebase by removing unused spinning wheel components and obsolete files
- June 24, 2025: Initial setup
```

## User Preferences
```
Preferred communication style: Simple, everyday language.
Code quality: Clean, maintainable code with proper mobile responsiveness
Content accuracy: Use accurate descriptions of features, avoid over-promising AI capabilities
Mobile-first: Ensure universal compatibility across all screen sizes and browsers
```