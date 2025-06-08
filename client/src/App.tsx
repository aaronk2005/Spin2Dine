import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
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

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <header className="bg-white shadow-sm sticky top-0 z-50">
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <a href="/" className="flex items-center space-x-2 cursor-pointer">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                    <i className="fas fa-utensils text-white text-lg"></i>
                  </div>
                  <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
                    Spin2Dine
                  </h1>
                </a>
                <div className="flex items-center space-x-4">
                  <button className="text-gray-600 hover:text-primary-500 transition-colors">
                    <i className="fas fa-moon text-lg"></i>
                  </button>
                  <button className="text-gray-600 hover:text-primary-500 transition-colors">
                    <i className="fas fa-history text-lg"></i>
                  </button>
                </div>
              </div>
            </nav>
          </header>

          {/* Main Content */}
          <Router />

          {/* Footer */}
          <footer className="bg-gray-900 text-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <div className="flex items-center justify-center space-x-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                    <i className="fas fa-utensils text-white text-xl"></i>
                  </div>
                  <h3 className="text-2xl font-display font-bold">Spin2Dine</h3>
                </div>
                <p className="text-gray-400 leading-relaxed mb-6 max-w-md mx-auto">
                  Making restaurant discovery fun and effortless through gamified experiences and smart recommendations.
                </p>
                <div className="border-t border-gray-800 pt-6 text-gray-400">
                  <p>&copy; 2025 Spin2Dine. All rights reserved. Made with ❤️ for food lovers everywhere.</p>
                </div>
              </div>
            </div>
          </footer>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
