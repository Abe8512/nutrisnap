
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from './ui/glass-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { ChatMessage, FoodItem } from '@/utils/types';
import { Search, MessageCircle, Utensils } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

const HistoryLog: React.FC = () => {
  const { foodItems, chatMessages } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filter items based on search query
  const filteredFoodItems = foodItems.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const filteredChatMessages = chatMessages.filter(message => 
    message.content.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Group food items by day
  const groupedFoodItems = filteredFoodItems.reduce<Record<string, FoodItem[]>>((groups, item) => {
    const day = format(new Date(item.timestamp), 'yyyy-MM-dd');
    if (!groups[day]) {
      groups[day] = [];
    }
    groups[day].push(item);
    return groups;
  }, {});
  
  // Group chat messages by day
  const groupedChatMessages = filteredChatMessages.reduce<Record<string, ChatMessage[]>>((groups, message) => {
    const day = format(new Date(message.timestamp), 'yyyy-MM-dd');
    if (!groups[day]) {
      groups[day] = [];
    }
    groups[day].push(message);
    return groups;
  }, {});
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) {
      return 'Today';
    } else if (format(date, 'yyyy-MM-dd') === format(yesterday, 'yyyy-MM-dd')) {
      return 'Yesterday';
    } else {
      return format(date, 'MMMM d, yyyy');
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-medium mb-2">History</h1>
        <p className="text-muted-foreground">
          Everything you have logged in this browser
        </p>
      </div>
      
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-muted-foreground" />
        </div>
        <input
          type="text"
          placeholder="Search your history..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      
      <Tabs defaultValue="food" className="w-full">
        <TabsList className="w-full mb-4">
          <TabsTrigger value="food" className="flex-1">
            <Utensils className="h-4 w-4 mr-2" />
            Food Log
          </TabsTrigger>
          <TabsTrigger value="chat" className="flex-1">
            <MessageCircle className="h-4 w-4 mr-2" />
            Chat History
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="food" className="space-y-6">
          {Object.entries(groupedFoodItems).length > 0 ? (
            Object.entries(groupedFoodItems)
              .sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime())
              .map(([date, items]) => (
                <div key={date}>
                  <h3 className="font-medium text-sm text-muted-foreground mb-2">
                    {formatDate(date)}
                  </h3>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3"
                  >
                    {items.map((item) => (
                      <GlassCard key={item.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(item.timestamp), 'h:mm a')}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{item.calories} kcal</p>
                            <p className="text-xs text-muted-foreground">
                              P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g
                            </p>
                          </div>
                        </div>
                      </GlassCard>
                    ))}
                  </motion.div>
                </div>
              ))
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No food items found</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="chat" className="space-y-6">
          {Object.entries(groupedChatMessages).length > 0 ? (
            Object.entries(groupedChatMessages)
              .sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime())
              .map(([date, messages]) => (
                <div key={date}>
                  <h3 className="font-medium text-sm text-muted-foreground mb-2">
                    {formatDate(date)}
                  </h3>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3"
                  >
                    {messages
                      .filter(msg => msg.role === 'user')
                      .map((message) => {
                        // Find the AI response that follows this user message
                        const userMessageIndex = filteredChatMessages.findIndex(m => m.id === message.id);
                        const aiResponse = filteredChatMessages.find((m, index) => 
                          index > userMessageIndex && 
                          m.role === 'assistant'
                        );
                        
                        return (
                          <GlassCard key={message.id} className="p-4">
                            <div className="mb-2">
                              <p className="font-medium text-sm">
                                Your question at {format(new Date(message.timestamp), 'h:mm a')}
                              </p>
                            </div>
                            <div className="bg-muted p-3 rounded-lg text-sm mb-2">
                              {message.content}
                            </div>
                            {aiResponse && (
                              <div className="bg-accent/10 p-3 rounded-lg text-sm">
                                <p className="text-xs font-medium mb-1 text-primary">AI Response:</p>
                                {aiResponse.content}
                              </div>
                            )}
                          </GlassCard>
                        );
                      })}
                  </motion.div>
                </div>
              ))
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No chat messages found</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HistoryLog;
