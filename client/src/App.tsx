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
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                    <i className="fas fa-utensils text-white text-lg"></i>
                  </div>
                  <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
                    Spin2Dine
                  </h1>
                </div>
                <div className="flex items-center space-x-4">
                  <button className="text-gray-600 hover:text-primary-500 transition-colors">
                    <i className="fas fa-moon text-lg"></i>
                  </button>
                  <button className="text-gray-600 hover:text-primary-500 transition-colors">
                    <i className="fas fa-history text-lg"></i>
                  </button>
                  <button className="text-gray-600 hover:text-primary-500 transition-colors font-medium">
                    About
                  </button>
                </div>
              </div>
            </nav>
          </header>

          {/* Main Content */}
          <Router />

          {/* Footer */}
          <footer className="bg-gray-900 text-white py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid md:grid-cols-4 gap-8">
                <div className="md:col-span-2">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                      <i className="fas fa-utensils text-white text-xl"></i>
                    </div>
                    <h3 className="text-2xl font-display font-bold">Spin2Dine</h3>
                  </div>
                  <p className="text-gray-400 leading-relaxed mb-6 max-w-md">
                    Making restaurant discovery fun and effortless through gamified experiences and smart recommendations.
                  </p>
                  <div className="flex space-x-4">
                    <button className="w-10 h-10 bg-gray-800 hover:bg-primary-500 rounded-full flex items-center justify-center transition-colors">
                      <i className="fab fa-twitter"></i>
                    </button>
                    <button className="w-10 h-10 bg-gray-800 hover:bg-primary-500 rounded-full flex items-center justify-center transition-colors">
                      <i className="fab fa-instagram"></i>
                    </button>
                    <button className="w-10 h-10 bg-gray-800 hover:bg-primary-500 rounded-full flex items-center justify-center transition-colors">
                      <i className="fab fa-facebook"></i>
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
                  <ul className="space-y-3 text-gray-400">
                    <li><a href="#" className="hover:text-primary-400 transition-colors">How it Works</a></li>
                    <li><a href="#" className="hover:text-primary-400 transition-colors">About Us</a></li>
                    <li><a href="#" className="hover:text-primary-400 transition-colors">Contact</a></li>
                    <li><a href="#" className="hover:text-primary-400 transition-colors">FAQ</a></li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-lg font-semibold mb-4">Legal</h4>
                  <ul className="space-y-3 text-gray-400">
                    <li><a href="#" className="hover:text-primary-400 transition-colors">Privacy Policy</a></li>
                    <li><a href="#" className="hover:text-primary-400 transition-colors">Terms of Service</a></li>
                    <li><a href="#" className="hover:text-primary-400 transition-colors">Cookie Policy</a></li>
                    <li><a href="#" className="hover:text-primary-400 transition-colors">Accessibility</a></li>
                  </ul>
                </div>
              </div>

              <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
                <p>&copy; 2024 Spin2Dine. All rights reserved. Made with ❤️ for food lovers everywhere.</p>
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
