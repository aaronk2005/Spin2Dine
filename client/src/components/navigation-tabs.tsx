import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RotateCcw, Heart, History, Search, Settings, Home } from 'lucide-react';

interface NavigationTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onNewSpin: () => void;
}

export function NavigationTabs({ activeTab, onTabChange, onNewSpin }: NavigationTabsProps) {
  const tabs = [
    { id: 'home', label: 'New Search', icon: Home },
    { id: 'spin', label: 'Spin Again', icon: RotateCcw },
    { id: 'favorites', label: 'Favorites', icon: Heart },
    { id: 'history', label: 'History', icon: History },
    { id: 'preferences', label: 'Settings', icon: Settings },
  ];

  return (
    <Card className="bg-white/90 backdrop-blur-sm border border-orange-200 shadow-lg">
      <div className="p-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <div key={tab.id} className="flex items-center">
                <Button
                  onClick={() => tab.id === 'spin' ? onNewSpin() : onTabChange(tab.id)}
                  variant={isActive ? "default" : "outline"}
                  className={`flex items-center gap-2 px-4 py-2 transition-all duration-200 ${
                    isActive 
                      ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg' 
                      : 'bg-white hover:bg-orange-50 text-gray-700 border-orange-200 hover:border-orange-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{tab.label}</span>
                </Button>
                {index < tabs.length - 1 && (
                  <Separator orientation="vertical" className="h-6 mx-2 bg-orange-200" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}