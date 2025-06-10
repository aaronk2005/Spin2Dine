import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Utensils, MapPin, Search, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";

interface RestaurantLoadingProps {
  onComplete: () => void;
}

interface LoadingStep {
  icon: typeof MapPin;
  text: string;
  duration: number;
}

export function RestaurantLoading({ onComplete }: RestaurantLoadingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentJoke, setCurrentJoke] = useState(0);

  const foodJokes = [
    "Why don't restaurants serve breakfast at night? Because it would be dinner-time!",
    "What do you call a nosy pepper? Jalapeño business!",
    "Why did the tomato turn red? Because it saw the salad dressing!",
    "What's a chef's favorite type of music? Wrap music!",
    "Why don't eggs tell jokes? They'd crack each other up!",
    "What do you call a sad strawberry? A blueberry!",
    "Why did the cookie go to the doctor? Because it felt crumbly!",
    "What's orange and sounds like a parrot? A carrot!"
  ];

  const steps: LoadingStep[] = [
    { icon: MapPin, text: "Finding restaurants near you...", duration: 1500 },
    { icon: Search, text: "Analyzing your preferences...", duration: 2000 },
    { icon: Utensils, text: "Curating perfect matches...", duration: 1800 },
    { icon: Sparkles, text: "Preparing your dining adventure...", duration: 1200 }
  ];

  useEffect(() => {
    const totalDuration = steps.reduce((sum, step) => sum + step.duration, 0);
    let elapsed = 0;

    // Joke rotation every 2 seconds
    const jokeInterval = setInterval(() => {
      setCurrentJoke(prev => (prev + 1) % foodJokes.length);
    }, 2000);

    const interval = setInterval(() => {
      elapsed += 50;
      const newProgress = Math.min((elapsed / totalDuration) * 100, 100);
      setProgress(newProgress);

      // Update current step based on progress
      let cumulativeTime = 0;
      for (let i = 0; i < steps.length; i++) {
        cumulativeTime += steps[i].duration;
        if (elapsed < cumulativeTime) {
          setCurrentStep(i);
          break;
        }
      }

      if (elapsed >= totalDuration) {
        clearInterval(interval);
        clearInterval(jokeInterval);
        setTimeout(onComplete, 300);
      }
    }, 50);

    return () => {
      clearInterval(interval);
      clearInterval(jokeInterval);
    };
  }, [onComplete, steps, foodJokes.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        {/* Main Loading Animation */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="relative w-32 h-32 mx-auto mb-6"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-400 to-red-500 opacity-20"></div>
            <motion.div
              className="absolute inset-2 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Utensils className="w-12 h-12 text-white" />
            </motion.div>
          </motion.div>

          <div className="flex justify-center mb-2">
            <Logo size="lg" showText={true} variant="glow" />
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Discovering your perfect dining experience
          </p>
        </motion.div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-orange-500 to-red-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-500 dark:text-gray-400">
            <span>0%</span>
            <span>{Math.round(progress)}%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Current Step */}
        <motion.div
          className="flex items-center justify-center space-x-3 mb-8"
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div
            className="p-3 rounded-full bg-orange-100 dark:bg-orange-900/30"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
{(() => {
              const step = steps[currentStep];
              if (!step) return null;
              const Icon = step.icon;
              return <Icon className="w-6 h-6 text-orange-600 dark:text-orange-400" />;
            })()}
          </motion.div>
          <p className="text-lg font-medium text-gray-700 dark:text-gray-200">
            {steps[currentStep]?.text}
          </p>
        </motion.div>

        {/* Food Jokes */}
        <motion.div
          className="mb-8 p-6 bg-white/50 dark:bg-gray-800/50 rounded-xl backdrop-blur-sm border border-orange-200 dark:border-orange-800 max-w-md mx-auto"
          key={currentJoke}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center">
            <p className="text-lg font-semibold text-orange-600 dark:text-orange-400 mb-2">
              🍴 Food Joke #{currentJoke + 1}
            </p>
            <p className="text-gray-700 dark:text-gray-300 italic">
              {foodJokes[currentJoke]}
            </p>
          </div>
        </motion.div>

        {/* Floating Food Icons */}
        <div className="relative h-20 overflow-hidden">
          {["🍕", "🍔", "🍜", "🥗", "🍝", "🌮", "🍣", "🥘"].map((emoji, index) => (
            <motion.div
              key={index}
              className="absolute text-2xl"
              initial={{ 
                x: Math.random() * 300,
                y: 100,
                opacity: 0 
              }}
              animate={{ 
                y: -50,
                opacity: [0, 1, 0],
                x: Math.random() * 300
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                delay: index * 0.5,
                ease: "easeOut"
              }}
            >
              {emoji}
            </motion.div>
          ))}
        </div>

        {/* Pulsing Dots */}
        <div className="flex justify-center space-x-2 mt-8">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-3 h-3 bg-orange-500 rounded-full"
              animate={{ 
                scale: [1, 1.5, 1],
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
  );
}