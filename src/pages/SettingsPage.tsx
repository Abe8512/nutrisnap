import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Monitor, Moon, Palette, Save, Settings, Sun } from 'lucide-react';
import { toast } from 'sonner';
import AnimationWrapper from '@/components/ui/animation-wrapper';
import { useAppContext } from '@/context/AppContext';

const SettingsPage: React.FC = () => {
  const { userPreferences, updateUserPreferences } = useAppContext();
  const [preferences, setPreferences] = useState(userPreferences);

  const updateNutritionGoal = (key: 'calorieGoal' | 'proteinGoal' | 'carbsGoal' | 'fatGoal', value: number[]) => {
    setPreferences({
      ...preferences,
      [key]: value[0]
    });
  };

  const saveSettings = () => {
    updateUserPreferences(preferences);
    toast.success('Settings saved');
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-medium mb-2">Settings</h1>
          <p className="text-muted-foreground">
            Your goals and appearance
          </p>
        </div>
        
        <AnimationWrapper animation="slide-up" delay={200}>
          <GlassCard className="p-5 mb-6">
            <div className="flex items-center mb-4">
              <Palette className="h-5 w-5 text-primary mr-2" />
              <h2 className="text-lg font-medium">Appearance</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="mb-3 font-medium">Theme</p>
                <div className="grid grid-cols-3 gap-3">
                  <Button 
                    variant={preferences.theme === 'light' ? 'default' : 'outline'} 
                    className="flex flex-col items-center justify-center h-20"
                    onClick={() => setPreferences({ ...preferences, theme: 'light' })}
                  >
                    <Sun className="h-6 w-6 mb-2" />
                    <span className="text-xs">Light</span>
                  </Button>
                  <Button 
                    variant={preferences.theme === 'dark' ? 'default' : 'outline'} 
                    className="flex flex-col items-center justify-center h-20"
                    onClick={() => setPreferences({ ...preferences, theme: 'dark' })}
                  >
                    <Moon className="h-6 w-6 mb-2" />
                    <span className="text-xs">Dark</span>
                  </Button>
                  <Button 
                    variant={preferences.theme === 'system' ? 'default' : 'outline'} 
                    className="flex flex-col items-center justify-center h-20"
                    onClick={() => setPreferences({ ...preferences, theme: 'system' })}
                  >
                    <Monitor className="h-6 w-6 mb-2" />
                    <span className="text-xs">System</span>
                  </Button>
                </div>
              </div>
            </div>
          </GlassCard>
        </AnimationWrapper>
        
        <AnimationWrapper animation="slide-up" delay={400}>
          <GlassCard className="p-5 mb-6">
            <div className="flex items-center mb-4">
              <Settings className="h-5 w-5 text-primary mr-2" />
              <h2 className="text-lg font-medium">Nutrition Goals</h2>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Daily Calories</span>
                  <span>{preferences.calorieGoal} cal</span>
                </div>
                <Slider
                  value={[preferences.calorieGoal]}
                  min={1200}
                  max={4000}
                  step={50}
                  onValueChange={(value) => updateNutritionGoal('calorieGoal', value)}
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Protein</span>
                    <span>{preferences.proteinGoal}g</span>
                  </div>
                  <Slider
                    value={[preferences.proteinGoal]}
                    min={50}
                    max={250}
                    step={5}
                    onValueChange={(value) => updateNutritionGoal('proteinGoal', value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Carbs</span>
                    <span>{preferences.carbsGoal}g</span>
                  </div>
                  <Slider
                    value={[preferences.carbsGoal]}
                    min={50}
                    max={400}
                    step={5}
                    onValueChange={(value) => updateNutritionGoal('carbsGoal', value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Fat</span>
                    <span>{preferences.fatGoal}g</span>
                  </div>
                  <Slider
                    value={[preferences.fatGoal]}
                    min={20}
                    max={150}
                    step={5}
                    onValueChange={(value) => updateNutritionGoal('fatGoal', value)}
                  />
                </div>
              </div>
              
              <div>
                <p className="mb-3 font-medium">Dietary Preferences</p>
                <div className="flex flex-wrap gap-2">
                  {['High Protein', 'Low Sugar', 'Low Carb', 'Vegetarian', 'Vegan', 'Keto', 'Paleo'].map((diet) => (
                    <Button
                      key={diet}
                      variant={preferences.dietaryPreferences.includes(diet) ? 'default' : 'outline'}
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        const newPreferences = preferences.dietaryPreferences.includes(diet)
                          ? preferences.dietaryPreferences.filter(p => p !== diet)
                          : [...preferences.dietaryPreferences, diet];
                        setPreferences({ ...preferences, dietaryPreferences: newPreferences });
                      }}
                    >
                      {diet}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>
        </AnimationWrapper>
        
        <Button onClick={saveSettings} className="w-full">
          <Save className="mr-2 h-4 w-4" />
          Save settings
        </Button>
      </div>
    </Layout>
  );
};

export default SettingsPage;
