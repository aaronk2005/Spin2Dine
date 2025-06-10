import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface RestaurantLoadingProps {
  onComplete: () => void;
  selectedCuisine?: string;
}

export function RestaurantLoading({ onComplete, selectedCuisine = "cuisine" }: RestaurantLoadingProps) {
  const [currentJoke, setCurrentJoke] = useState(0);

  const foodJokes = [
    "Why don't restaurants serve breakfast at night? Because it would be dinner-time!",
    "What do you call a nosy pepper? Jalapeño business!",
    "Why did the tomato turn red? Because it saw the salad dressing!",
    "What's a chef's favorite type of music? Wrap music!",
    "Why don't eggs tell jokes? They'd crack each other up!",
    "What do you call a sad strawberry? A blueberry!",
    "Why did the cookie go to the doctor? Because it felt crumbly!",
    "What's orange and sounds like a parrot? A carrot!",
    "What do you call a fake noodle? An impasta!",
    "Why did the chef quit? Because he ran out of thyme!",
    "What's a skeleton's least favorite room? The living room!",
    "Why don't scientists trust atoms? Because they make up everything!"
  ];

  const cuisineEmojis = {
    italian: "🍝",
    chinese: "🥡", 
    mexican: "🌮",
    indian: "🍛",
    thai: "🍜",
    japanese: "🍣",
    american: "🍔",
    mediterranean: "🫒",
    korean: "🥢",
    vietnamese: "🍲",
    french: "🥐",
    spanish: "🥘"
  };

  const floatingEmojis = ["🍕", "🍔", "🍜", "🥗", "🍝", "🌮", "🍣", "🥘", "🍰", "🥪", "🍤", "🧀", "🥑", "🍓", "🥨"];

  useEffect(() => {
    // Joke rotation every 10 seconds
    const jokeInterval = setInterval(() => {
      setCurrentJoke(prev => (prev + 1) % foodJokes.length);
    }, 10000);

    // Complete loading after 6 seconds
    const loadingTimer = setTimeout(() => {
      onComplete();
    }, 6000);

    return () => {
      clearInterval(jokeInterval);
      clearTimeout(loadingTimer);
    };
  }, [onComplete, foodJokes.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 relative overflow-hidden flex items-center justify-center">
      {/* Floating Food Emojis Background */}
      {floatingEmojis.map((emoji, index) => (
        <motion.div
          key={`floating-${emoji}-${index}`}
          className="absolute text-4xl opacity-20 pointer-events-none"
          initial={{ 
            x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
            y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
            rotate: 0
          }}
          animate={{
            x: [
              Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
              Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
              Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
              Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
            ],
            y: [
              Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
              Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
              Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
              Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
            ],
            rotate: [0, 180, 360]
          }}
          transition={{
            duration: 20 + Math.random() * 10,
            repeat: Infinity,
            ease: "linear",
            delay: index * 0.5
          }}
        >
          {emoji}
        </motion.div>
      ))}

      {/* Main Content */}
      <div className="relative z-10 text-center max-w-lg mx-4">
        {/* Cuisine Selection Display */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-orange-200">
            <div className="text-6xl mb-4">
              {cuisineEmojis[selectedCuisine?.toLowerCase() as keyof typeof cuisineEmojis] || "🍽️"}
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              You landed on
            </h2>
            <div className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
              {selectedCuisine?.charAt(0).toUpperCase()}{selectedCuisine?.slice(1)} Food!
            </div>
          </div>
        </motion.div>

        {/* Loading Animation */}
        <motion.div
          className="mb-8"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full mx-auto"></div>
        </motion.div>

        <p className="text-xl text-gray-600 mb-8">
          Finding amazing {selectedCuisine} restaurants near you...
        </p>

        {/* Food Joke */}
        <motion.div
          className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-orange-100"
          key={`joke-${currentJoke}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-lg text-gray-700 italic">
            {foodJokes[currentJoke]}
          </p>
        </motion.div>
      </div>
    </div>
  );
}