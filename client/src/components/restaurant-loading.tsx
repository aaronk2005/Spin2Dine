import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface RestaurantLoadingProps {
  onComplete: () => void;
}

export function RestaurantLoading({ onComplete }: RestaurantLoadingProps) {
  const [currentJoke, setCurrentJoke] = useState(0);
  const [progress, setProgress] = useState(0);

  const foodJokes = [
    "Did you hear about the restaurant on the moon? Great food, no atmosphere!",
    "Why don't they play poker in the jungle? Too many cheetahs!",
    "What's a skeleton's least favorite room in the house? The living room!",
    "Why don't scientists trust atoms? Because they make up everything!",
    "What do you call a fake noodle? An impasta!",
    "Why did the scarecrow win an award? He was outstanding in his field!",
    "What do you call a bear with no teeth? A gummy bear!",
    "Why don't eggs tell jokes? They'd crack each other up!"
  ];

  useEffect(() => {
    // Progress animation
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    // Joke rotation every 8 seconds
    const jokeInterval = setInterval(() => {
      setCurrentJoke(prev => (prev + 1) % foodJokes.length);
    }, 8000);

    // Complete after 18 seconds to ensure full restaurant processing and wheel preparation
    const completionTimer = setTimeout(() => {
      onComplete();
    }, 18000);

    return () => {
      clearInterval(progressInterval);
      clearInterval(jokeInterval);
      clearTimeout(completionTimer);
    };
  }, [onComplete, foodJokes.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Main Container */}
      <div className="w-full max-w-2xl mx-auto space-y-8 sm:space-y-12">
        
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse mr-2"></div>
            AI Restaurant Discovery
          </div>
          
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 leading-tight">
            Finding Your 
            <span className="block bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
              Perfect Meal
            </span>
          </h1>
          
          <p className="text-gray-600 text-base sm:text-lg max-w-md mx-auto">
            AI is analyzing restaurants in your area...
          </p>
        </motion.div>

        {/* Animated Food Icons */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="flex items-center justify-center gap-6 sm:gap-8 p-8">
            {["🍕", "🍔", "🍜", "🌮", "🍣"].map((emoji, index) => (
              <motion.div
                key={emoji}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ 
                  duration: 0.5, 
                  delay: 0.4 + (index * 0.1),
                  type: "spring",
                  stiffness: 300
                }}
                className="relative"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center text-2xl sm:text-3xl transform hover:scale-110 transition-transform duration-300">
                  {emoji}
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-orange-200 to-red-200 rounded-2xl opacity-0 hover:opacity-20 transition-opacity duration-300"></div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Progress Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="space-y-4"
        >
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-700 font-medium">Discovering restaurants</span>
              <span className="text-orange-600 font-bold">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </motion.div>

        {/* Fun Fact Card */}
        <motion.div
          key={currentJoke}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl border border-orange-100"
        >
          <div className="text-center space-y-4">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto">
              <span className="text-white text-xl">💭</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Did you know?</h3>
            <p className="text-gray-600 leading-relaxed">
              {foodJokes[currentJoke]}
            </p>
          </div>
        </motion.div>

        {/* Loading Indicator */}
        <div className="flex justify-center">
          <div className="flex space-x-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-3 h-3 bg-orange-500 rounded-full"
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.2
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}