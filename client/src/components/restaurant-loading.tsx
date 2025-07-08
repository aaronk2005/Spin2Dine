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
    <div className="mobile-viewport-fix bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center safe-area-inset responsive-p-md">
      <div className="text-center max-w-lg w-full">
        {/* Main Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="responsive-text-3xl sm:text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Finding Your Perfect Meal
          </h1>
          <p className="text-gray-600 responsive-text-base sm:text-lg">
            Searching restaurants in your area...
          </p>
        </motion.div>

        {/* Animated Food Icons */}
        <div className="mb-12 h-24 flex items-center justify-center gap-8">
          {["🍕", "🍔", "🍜", "🌮", "🍣"].map((emoji, index) => (
            <motion.div
              key={emoji}
              className="text-4xl flex items-center justify-center w-12 h-12"
              animate={{
                rotate: 360,
                scale: [1, 1.2, 1],
              }}
              transition={{
                rotate: { duration: 3, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity, delay: index * 0.2 }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: '1'
              }}
            >
              {emoji}
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">{Math.round(progress)}% Complete</p>
        </div>

        {/* Food Joke */}
        <motion.div
          key={currentJoke}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-purple-100"
        >
          <p className="text-gray-700 italic text-lg">
            {foodJokes[currentJoke]}
          </p>
        </motion.div>

        {/* Loading Dots */}
        <div className="flex justify-center space-x-2 mt-8">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-3 h-3 bg-purple-500 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.3,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}