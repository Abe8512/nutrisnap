import React, { createContext, useContext, useState, useEffect } from 'react';
import { FoodItem, ChatMessage, UserPreferences } from '@/utils/types';
import { sampleFoods } from '@/utils/sampleFoods';
import { defaultPreferences } from '@/utils/defaults';
import { toast } from 'sonner';

interface AppContextType {
  foodItems: FoodItem[];
  addFoodItems: (items: Omit<FoodItem, 'id' | 'timestamp'>[]) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  userPreferences: UserPreferences;
  updateUserPreferences: (preferences: Partial<UserPreferences>) => void;
  getRecentFoodItems: (hours: number) => FoodItem[];
  loadTestFoodData: () => void;
  clearFoodData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Everything is kept in this browser's localStorage
  const [foodItems, setFoodItems] = useState<FoodItem[]>(() => {
    const stored = localStorage.getItem('foodItems');
    return stored ? JSON.parse(stored) : [];
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const stored = localStorage.getItem('chatMessages');
    return stored ? JSON.parse(stored) : [];
  });

  const [userPreferences, setUserPreferences] = useState<UserPreferences>(() => {
    const stored = localStorage.getItem('userPreferences');
    return { ...defaultPreferences, ...(stored ? JSON.parse(stored) : {}) };
  });

  // Save to localStorage when state changes
  useEffect(() => {
    localStorage.setItem('foodItems', JSON.stringify(foodItems));
  }, [foodItems]);

  useEffect(() => {
    localStorage.setItem('chatMessages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem('userPreferences', JSON.stringify(userPreferences));
  }, [userPreferences]);

  useEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle(
      'dark', userPreferences.theme === 'dark' || (userPreferences.theme === 'system' && dark.matches));
    apply();
    dark.addEventListener('change', apply);
    return () => dark.removeEventListener('change', apply);
  }, [userPreferences.theme]);

  const addFoodItems = (items: Omit<FoodItem, 'id' | 'timestamp'>[]) => {
    const added = items.map((item) => ({ ...item, id: crypto.randomUUID(), timestamp: new Date() }));
    setFoodItems(prev => [...added, ...prev]);
    toast.success(`Added ${items.length} item${items.length === 1 ? '' : 's'} to your food log`);
  };

  const addChatMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: crypto.randomUUID(),
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, newMessage]);
    return newMessage;
  };

  const updateUserPreferences = (preferences: Partial<UserPreferences>) => {
    setUserPreferences(prev => ({ ...prev, ...preferences }));
  };

  const getRecentFoodItems = (hours: number = 12): FoodItem[] => {
    const now = new Date();
    const cutoff = new Date(now.getTime() - hours * 60 * 60 * 1000);
    
    return foodItems.filter(item => {
      const itemDate = new Date(item.timestamp);
      return itemDate >= cutoff;
    });
  };

  // Add a function to load test food data
  const loadTestFoodData = () => {
    setFoodItems(sampleFoods());
    toast.success('Loaded a sample day');
  };

  // Add a function to clear food data
  const clearFoodData = () => {
    setFoodItems([]);
    toast.success('Cleared all food data');
  };

  return (
    <AppContext.Provider value={{
      foodItems,
      addFoodItems,
      chatMessages,
      addChatMessage,
      userPreferences,
      updateUserPreferences,
      getRecentFoodItems,
      loadTestFoodData,
      clearFoodData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
