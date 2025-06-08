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
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <div className="flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <a href="/" className="flex items-center space-x-3 cursor-pointer group">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                  <i className="fas fa-utensils text-white text-lg"></i>
                </div>
                <h1 className="text-2xl font-semibold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  Spin2Dine
                </h1>
              </a>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleTheme}
                  className="p-2 hover:bg-accent"
                >
                  {theme === 'dark' ? (
                    <i className="fas fa-sun text-lg"></i>
                  ) : (
                    <i className="fas fa-moon text-lg"></i>
                  )}
                </Button>
              </div>
            </div>
          </nav>
        </header>

        {/* Main content */}
        <main className="flex-1">
          <Router />
        </main>

        {/* Footer */}
        <footer className="bg-muted/30 border-t border-border py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                  <i className="fas fa-utensils text-white text-sm"></i>
                </div>
                <h3 className="text-lg font-semibold">Spin2Dine</h3>
              </div>
              <p className="text-muted-foreground text-sm mb-4 max-w-md mx-auto">
                Making restaurant discovery fun and effortless through gamified experiences and smart recommendations.
              </p>
              <div className="border-t border-border pt-4 text-muted-foreground text-sm">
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
