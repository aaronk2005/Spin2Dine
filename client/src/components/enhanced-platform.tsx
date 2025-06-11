import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  RotateCcw, Heart, History, Search, Settings, Home, 
  Star, MapPin, Globe, Clock, Utensils, Filter,
  TrendingUp, Award, Target
} from 'lucide-react';
import type { Restaurant, UserPreferences } from "@/types/restaurant";

interface EnhancedPlatformProps {
  preferences: UserPreferences;
  onNewSearch: () => void;
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

export function EnhancedPlatform({ preferences, onNewSearch, onSelectRestaurant }: EnhancedPlatformProps) {
  const [activeTab, setActiveTab] = useState('home');

  const platformFeatures = [
    {
      id: 'quick-filters',
      title: 'Smart Quick Filters',
      description: 'Instantly filter by popular categories',
      icon: Filter,
      component: QuickFilters
    },
    {
      id: 'trending',
      title: 'Trending Now',
      description: 'Popular restaurants in your area',
      icon: TrendingUp,
      component: TrendingRestaurants
    },
    {
      id: 'recommendations',
      title: 'AI Recommendations',
      description: 'Personalized suggestions based on your taste',
      icon: Target,
      component: AIRecommendations
    },
    {
      id: 'awards',
      title: 'Award Winners',
      description: 'Highly rated and award-winning restaurants',
      icon: Award,
      component: AwardWinners
    }
  ];

  return (
    <div className="space-y-6">
      {/* Enhanced Navigation */}
      <Card className="bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-xl">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">Discover Amazing Restaurants</h2>
              <p className="text-orange-100">Your perfect dining experience is just a spin away</p>
            </div>
            <div className="flex gap-3">
              <Button 
                onClick={onNewSearch}
                className="bg-white text-orange-600 hover:bg-orange-50 font-semibold px-6 py-3 shadow-lg"
              >
                <Utensils className="w-5 h-5 mr-2" />
                New Search
              </Button>
              <Button 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-orange-600 font-semibold px-6 py-3"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Spin Again
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {platformFeatures.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.id} className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-orange-100 hover:border-orange-300">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{feature.description}</p>
                <Button 
                  size="sm" 
                  className="bg-orange-500 hover:bg-orange-600 text-white"
                  onClick={() => setActiveTab(feature.id)}
                >
                  Explore
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Dynamic Content Area */}
      <Card className="bg-white shadow-lg">
        <CardContent className="p-6">
          {activeTab === 'quick-filters' && <QuickFilters preferences={preferences} onApplyFilter={onNewSearch} />}
          {activeTab === 'trending' && <TrendingRestaurants onSelectRestaurant={onSelectRestaurant} />}
          {activeTab === 'recommendations' && <AIRecommendations preferences={preferences} onSelectRestaurant={onSelectRestaurant} />}
          {activeTab === 'awards' && <AwardWinners onSelectRestaurant={onSelectRestaurant} />}
          {activeTab === 'home' && <WelcomeDashboard preferences={preferences} onNewSearch={onNewSearch} />}
        </CardContent>
      </Card>
    </div>
  );
}

// Quick Filters Component
function QuickFilters({ preferences, onApplyFilter }: { preferences: UserPreferences; onApplyFilter: () => void }) {
  const quickFilters = [
    { label: 'Pizza', emoji: '🍕', cuisine: 'Italian' },
    { label: 'Sushi', emoji: '🍣', cuisine: 'Japanese' },
    { label: 'Burgers', emoji: '🍔', cuisine: 'American' },
    { label: 'Tacos', emoji: '🌮', cuisine: 'Mexican' },
    { label: 'Thai', emoji: '🍜', cuisine: 'Thai' },
    { label: 'Chinese', emoji: '🥡', cuisine: 'Chinese' },
    { label: 'Coffee', emoji: '☕', cuisine: 'Cafe' },
    { label: 'Dessert', emoji: '🍰', cuisine: 'Dessert' }
  ];

  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Filter className="w-5 h-5 text-orange-500" />
        Quick Cuisine Filters
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickFilters.map((filter) => (
          <Button
            key={filter.cuisine}
            variant="outline"
            className="flex flex-col items-center gap-2 h-20 border-orange-200 hover:border-orange-400 hover:bg-orange-50"
            onClick={onApplyFilter}
          >
            <span className="text-2xl">{filter.emoji}</span>
            <span className="text-sm font-medium">{filter.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

// Trending Restaurants Component
function TrendingRestaurants({ onSelectRestaurant }: { onSelectRestaurant: (restaurant: Restaurant) => void }) {
  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-orange-500" />
        Trending Restaurants
      </h3>
      <div className="text-center py-8">
        <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">Trending restaurants will appear here based on recent searches and ratings.</p>
        <Button className="mt-4 bg-orange-500 hover:bg-orange-600">
          Start Searching to See Trends
        </Button>
      </div>
    </div>
  );
}

// AI Recommendations Component  
function AIRecommendations({ preferences, onSelectRestaurant }: { preferences: UserPreferences; onSelectRestaurant: (restaurant: Restaurant) => void }) {
  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Target className="w-5 h-5 text-orange-500" />
        Personalized Recommendations
      </h3>
      <div className="text-center py-8">
        <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">AI-powered recommendations will appear here based on your preferences and dining history.</p>
        <Button className="mt-4 bg-orange-500 hover:bg-orange-600">
          Complete a Few Searches for Better Recommendations
        </Button>
      </div>
    </div>
  );
}

// Award Winners Component
function AwardWinners({ onSelectRestaurant }: { onSelectRestaurant: (restaurant: Restaurant) => void }) {
  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Award className="w-5 h-5 text-orange-500" />
        Award-Winning Restaurants
      </h3>
      <div className="text-center py-8">
        <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">Highly-rated and award-winning restaurants in your area will be featured here.</p>
        <Button className="mt-4 bg-orange-500 hover:bg-orange-600">
          Search Your Area for Award Winners
        </Button>
      </div>
    </div>
  );
}

// Welcome Dashboard Component
function WelcomeDashboard({ preferences, onNewSearch }: { preferences: UserPreferences; onNewSearch: () => void }) {
  return (
    <div className="text-center py-12">
      <div className="w-24 h-24 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
        <Utensils className="w-12 h-12 text-white" />
      </div>
      <h2 className="text-3xl font-bold text-gray-800 mb-4">Welcome to Spin2Dine</h2>
      <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
        Discover amazing restaurants through our intelligent spinning wheel system. 
        We use AI to find the perfect dining experiences based on your preferences.
      </p>
      <div className="flex justify-center gap-4">
        <Button 
          onClick={onNewSearch}
          className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 text-lg font-semibold"
        >
          <Search className="w-5 h-5 mr-2" />
          Start Discovering
        </Button>
        <Button 
          variant="outline" 
          className="border-orange-500 text-orange-600 hover:bg-orange-50 px-8 py-3 text-lg font-semibold"
        >
          <Settings className="w-5 h-5 mr-2" />
          Set Preferences
        </Button>
      </div>
    </div>
  );
}