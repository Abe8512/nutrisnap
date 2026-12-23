
import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GlassCard } from './ui/glass-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, User, Bot, Sparkles, AlertCircle, LogIn } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { askAssistant } from '@/services/ai';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

const AIChat: React.FC = () => {
  const { chatMessages, addChatMessage, userPreferences, getRecentFoodItems } = useAppContext();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsAuthenticated(!!data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setIsAuthenticated(!!session));
    return () => subscription.unsubscribe();
  }, []);
  
  // Auto-scroll to the bottom of the chat
  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleSendMessage = async () => {
    const question = input.trim();
    if (!question || !isAuthenticated || isTyping) return;

    const sent = addChatMessage({ role: 'user', content: question });
    setInput('');
    setIsTyping(true);
    try {
      const reply = await askAssistant([...chatMessages, sent], getRecentFoodItems(12), userPreferences);
      addChatMessage({ role: 'assistant', content: reply });
    } catch (error) {
      // Shown as a notice, not saved as a reply, so it never becomes part of the conversation.
      toast.error('No answer', { description: error instanceof Error ? error.message : undefined });
    } finally {
      setIsTyping(false);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  // Suggestion chips
  const suggestions = [
    "What should I eat before a workout?",
    "How much protein do I still need today?",
    "What was my biggest source of fat?",
    "Suggest a dinner that fits my goals"
  ];
  
  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };
  
  const handleSignIn = () => {
    navigate('/auth');
  };

  // Show loading state while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-12rem)]">
        <div className="flex flex-col items-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)]">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-medium mb-2">Nutrition assistant</h1>
        <p className="text-muted-foreground">
          Answers based on your food log and goals
        </p>
      </div>
      
      {!isAuthenticated && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-4 flex items-center">
          <AlertCircle className="h-5 w-5 text-yellow-500 mr-2 flex-shrink-0" />
          <div className="text-sm flex-1">
            <p className="font-medium text-yellow-500">Authentication Required</p>
            <p className="text-muted-foreground">Sign in to use the AI chat feature</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignIn} className="ml-2">
            <LogIn className="h-4 w-4 mr-2" />
            Sign In
          </Button>
        </div>
      )}
      
      <GlassCard className="flex-1 p-4 overflow-hidden flex flex-col">
        <div className="overflow-y-auto flex-1 pr-2">
          <AnimatePresence initial={false}>
            {chatMessages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index, 5) * 0.05 }}
                className={`flex mb-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    message.role === 'user' ? 'bg-primary text-white ml-2' : 'bg-accent text-accent-foreground mr-2'
                  }`}>
                    {message.role === 'user' ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                  
                  <div className={`p-3 rounded-xl ${
                    message.role === 'user' 
                      ? 'bg-primary text-primary-foreground rounded-tr-none' 
                      : 'bg-muted text-foreground rounded-tl-none'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <div className={`text-xs mt-1 ${
                      message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                    }`}>
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex mb-4 justify-start"
              >
                <div className="flex items-start max-w-[80%]">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-accent text-accent-foreground mr-2">
                    <Bot className="h-4 w-4" />
                  </div>
                  
                  <div className="p-3 rounded-xl bg-muted text-foreground rounded-tl-none">
                    <div className="flex space-x-2">
                      <div className="h-2 w-2 rounded-full bg-foreground/40 animate-pulse" style={{ animationDelay: '0ms' }}></div>
                      <div className="h-2 w-2 rounded-full bg-foreground/40 animate-pulse" style={{ animationDelay: '300ms' }}></div>
                      <div className="h-2 w-2 rounded-full bg-foreground/40 animate-pulse" style={{ animationDelay: '600ms' }}></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
        
        {chatMessages.length === 0 && (
          <div className="text-center py-8">
            <Sparkles className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-lg font-medium">How can I help you today?</p>
            <p className="text-muted-foreground text-sm mt-1">
              Ask about your food, macros or goals
            </p>
          </div>
        )}
        
        {/* Suggestions */}
        {chatMessages.length === 0 && (
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-2">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        )}
      </GlassCard>
      
      <div className="mt-4 relative">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your question here..."
          className="pr-10 min-h-[60px] resize-none"
          rows={2}
          disabled={!isAuthenticated}
        />
        <Button
          className="absolute right-2 bottom-2"
          size="icon"
          aria-label="Send"
          disabled={!input.trim() || !isAuthenticated || isTyping}
          onClick={handleSendMessage}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default AIChat;
