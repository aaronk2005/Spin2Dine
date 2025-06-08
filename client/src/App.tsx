import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { ThemeProvider, useTheme } from "./contexts/theme-context";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-md border-b border-orange-100 sticky top-0 z-50 shadow-sm">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <a href="/" className="flex items-center space-x-3 cursor-pointer group">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    {/* Left spoon (upside down - circular part at bottom) */}
                    <rect x="7.5" y="4" width="1" height="6" rx="0.5"/>
                    <ellipse cx="8" cy="13" rx="2" ry="3"/>
                    
                    {/* Right spoon (upside down - circular part at bottom) */}
                    <rect x="15.5" y="4" width="1" height="6" rx="0.5"/>
                    <ellipse cx="16" cy="13" rx="2" ry="3"/>
                    
                    {/* Smiley curve with more separation */}
                    <path d="M6 18 Q12 23 18 18" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
                  </svg>
                </div>
                <h1 className="text-2xl font-black bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                  Spin2Dine
                </h1>
              </a>
            </div>
          </nav>
        </header>

        {/* Main content */}
        <main className="flex-1">
          <Router />
        </main>

        {/* Footer */}
        <footer className="bg-orange-50 border-t border-orange-100 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    {/* Left spoon (upside down - circular part at bottom) */}
                    <rect x="7.5" y="4" width="1" height="6" rx="0.5"/>
                    <ellipse cx="8" cy="13" rx="2" ry="3"/>
                    
                    {/* Right spoon (upside down - circular part at bottom) */}
                    <rect x="15.5" y="4" width="1" height="6" rx="0.5"/>
                    <ellipse cx="16" cy="13" rx="2" ry="3"/>
                    
                    {/* Smiley curve with more separation */}
                    <path d="M6 18 Q12 23 18 18" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3 className="text-xl font-black bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Spin2Dine</h3>
              </div>
              <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
                Making restaurant discovery fun and effortless through gamified experiences and smart recommendations.
              </p>
              <div className="border-t border-orange-200 pt-6 text-gray-500">
                <p>&copy; 2025 Spin2Dine. All rights reserved.</p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
