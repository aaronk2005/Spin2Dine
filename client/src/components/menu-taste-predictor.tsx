import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { 
  Brain, Search, Star, TrendingUp, ChefHat, 
  Utensils, Heart, AlertCircle, Sparkles, Target
} from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { Restaurant, UserPreferences } from "@/types/restaurant";

interface MenuTastePredictorProps {
  restaurant: Restaurant;
  preferences: UserPreferences;
}

interface TastePrediction {
  dishName: string;
  tasteProfile: {
    sweetness: number;
    saltiness: number;
    spiciness: number;
    umami: number;
    acidity: number;
  };
  matchScore: number;
  description: string;
  ingredients: string[];
  allergens: string[];
  healthScore: number;
  personalizedNotes: string;
  alternativeSuggestions: string[];
}

export function MenuTastePredictor({ restaurant, preferences }: MenuTastePredictorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [predictions, setPredictions] = useState<TastePrediction[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const predictTaste = useMutation({
    mutationFn: async (dishName: string) => {
      const response = await apiRequest('/api/ai/taste-predictor', {
        method: 'POST',
        body: JSON.stringify({
          dishName,
          restaurant: {
            name: restaurant.name,
            cuisineTypes: restaurant.types?.filter(type => 
              !['establishment', 'point_of_interest', 'food'].includes(type)
            ) || [],
            priceLevel: restaurant.price_level
          },
          userPreferences: preferences
        })
      });
      return response;
    },
    onSuccess: (data) => {
      setPredictions(prev => [data, ...prev.slice(0, 4)]);
      setIsAnalyzing(false);
    },
    onError: () => {
      setIsAnalyzing(false);
    }
  });

  const handleAnalyzeDish = () => {
    if (!searchQuery.trim()) return;
    setIsAnalyzing(true);
    predictTaste.mutate(searchQuery);
  };

  const popularDishes = [
    'Pad Thai', 'Margherita Pizza', 'Chicken Tikka Masala', 'Caesar Salad',
    'Beef Burger', 'Salmon Teriyaki', 'Carbonara Pasta', 'Sushi Roll',
    'Tom Yum Soup', 'Fish and Chips', 'Chicken Wings', 'Ramen Bowl'
  ];

  const getTasteColor = (level: number) => {
    if (level >= 8) return 'bg-red-500';
    if (level >= 6) return 'bg-orange-500';
    if (level >= 4) return 'bg-yellow-500';
    if (level >= 2) return 'bg-green-500';
    return 'bg-gray-300';
  };

  const getMatchColor = (score: number) => {
    if (score >= 85) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-blue-600 bg-blue-100';
    if (score >= 50) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Brain className="w-8 h-8" />
            AI Menu Taste Predictor
            <Badge className="bg-white/20 text-white border-white/30">
              <Sparkles className="w-3 h-3 mr-1" />
              Beta
            </Badge>
          </CardTitle>
          <p className="text-purple-100">
            Predict how much you'll love any dish at {restaurant.name} using AI analysis
          </p>
        </CardHeader>
      </Card>

      {/* Search Interface */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex gap-3">
              <Input
                placeholder="Enter a dish name (e.g., 'Chicken Pad Thai', 'Margherita Pizza')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAnalyzeDish()}
                className="flex-1"
              />
              <Button 
                onClick={handleAnalyzeDish}
                disabled={!searchQuery.trim() || isAnalyzing}
                className="bg-purple-600 hover:bg-purple-700 px-6"
              >
                {isAnalyzing ? (
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Analyze
              </Button>
            </div>

            {/* Popular Dishes Quick Select */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Quick suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {popularDishes.map((dish) => (
                  <Button
                    key={dish}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery(dish);
                      setIsAnalyzing(true);
                      predictTaste.mutate(dish);
                    }}
                    className="text-xs hover:bg-purple-50 hover:border-purple-300"
                  >
                    {dish}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Predictions Results */}
      {predictions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-purple-600" />
            Taste Predictions
          </h3>
          
          {predictions.map((prediction, index) => (
            <Card key={index} className="overflow-hidden border-purple-200">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-gray-800">{prediction.dishName}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getMatchColor(prediction.matchScore)} font-semibold`}>
                      <Target className="w-3 h-3 mr-1" />
                      {prediction.matchScore}% Match
                    </Badge>
                    <Badge variant="outline" className="text-purple-600 border-purple-300">
                      Health: {prediction.healthScore}/10
                    </Badge>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mt-2">{prediction.description}</p>
              </CardHeader>
              
              <CardContent className="p-6 space-y-4">
                {/* Taste Profile */}
                <div>
                  <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Utensils className="w-4 h-4" />
                    Taste Profile
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {Object.entries(prediction.tasteProfile).map(([taste, level]) => (
                      <div key={taste} className="text-center">
                        <div className="text-xs font-medium text-gray-600 mb-1 capitalize">
                          {taste}
                        </div>
                        <div className="flex items-center justify-center mb-1">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-500 ${getTasteColor(level)}`}
                              style={{ width: `${level * 10}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">{level}/10</div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Ingredients & Allergens */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Key Ingredients</h4>
                    <div className="flex flex-wrap gap-1">
                      {prediction.ingredients.map((ingredient) => (
                        <Badge key={ingredient} variant="secondary" className="text-xs">
                          {ingredient}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  {prediction.allergens.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4 text-orange-500" />
                        Potential Allergens
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {prediction.allergens.map((allergen) => (
                          <Badge key={allergen} variant="destructive" className="text-xs">
                            {allergen}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Personalized Notes */}
                {prediction.personalizedNotes && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <h4 className="font-semibold text-blue-800 mb-1 flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      Personalized for You
                    </h4>
                    <p className="text-blue-700 text-sm">{prediction.personalizedNotes}</p>
                  </div>
                )}

                {/* Alternative Suggestions */}
                {prediction.alternativeSuggestions.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      You Might Also Like
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {prediction.alternativeSuggestions.map((suggestion) => (
                        <Button
                          key={suggestion}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSearchQuery(suggestion);
                            setIsAnalyzing(true);
                            predictTaste.mutate(suggestion);
                          }}
                          className="text-xs hover:bg-purple-50"
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {predictions.length === 0 && !isAnalyzing && (
        <Card className="text-center py-12">
          <CardContent>
            <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Start Predicting Your Perfect Dish
            </h3>
            <p className="text-gray-500 mb-4">
              Enter any menu item above and our AI will analyze how much you'll love it based on your taste preferences.
            </p>
            <div className="flex justify-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-xs">Taste Analysis</Badge>
              <Badge variant="outline" className="text-xs">Ingredient Breakdown</Badge>
              <Badge variant="outline" className="text-xs">Health Scoring</Badge>
              <Badge variant="outline" className="text-xs">Personalized Recommendations</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}