
import React from 'react';
import { GlassCard } from './ui/glass-card';
import { Progress } from '@/components/ui/progress';
import AnimationWrapper from './ui/animation-wrapper';
import { Heart, Activity, Search, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppContext } from '@/context/AppContext';
import { onDay, total } from '@shared/nutrition';

const Dashboard: React.FC = () => {
  const { foodItems, userPreferences } = useAppContext();
  const { calorieGoal, proteinGoal, carbsGoal, fatGoal } = userPreferences;
  const today = onDay(foodItems, new Date());
  const { calories: totalCalories, protein: totalProtein, carbs: totalCarbs, fat: totalFat } = total(today);
  
  const caloriePercentage = Math.min(100, (totalCalories / calorieGoal) * 100);
  const proteinPercentage = Math.min(100, (totalProtein / proteinGoal) * 100);
  const carbsPercentage = Math.min(100, (totalCarbs / carbsGoal) * 100);
  const fatPercentage = Math.min(100, (totalFat / fatGoal) * 100);

  const features = [
    {
      icon: <Search className="h-6 w-6 text-blue-500" />,
      title: 'Food Scanner',
      description: 'Scan your meals to track nutrition',
      color: 'bg-blue-500/10',
      link: '/scan'
    },
    {
      icon: <MessageCircle className="h-6 w-6 text-indigo-500" />,
      title: 'AI Chat',
      description: 'Ask about what you have eaten',
      color: 'bg-indigo-500/10',
      link: '/chat'
    },
    {
      icon: <Activity className="h-6 w-6 text-green-500" />,
      title: 'History',
      description: 'Look back at your food log',
      color: 'bg-green-500/10',
      link: '/history'
    }
  ];

  return (
    <div className="space-y-6">
      <AnimationWrapper animation="slide-up" delay={100}>
        <div className="text-center mb-8 mt-2">
          <h1 className="text-3xl font-medium tracking-tight">
            NutriSnap
          </h1>
          <p className="text-muted-foreground mt-2">
            Calories and macros from a photo
          </p>
        </div>
      </AnimationWrapper>
      
      <AnimationWrapper animation="slide-up" delay={200}>
        <div className="mb-6">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Heart className="h-6 w-6 text-rose-500 mr-2" />
                <h2 className="text-xl font-medium">Today's Nutrition</h2>
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Calories</span>
                  <span className="font-medium">{totalCalories} / {calorieGoal}</span>
                </div>
                <Progress value={caloriePercentage} className="h-2" />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Protein</span>
                    <span className="font-medium">{totalProtein} / {proteinGoal}g</span>
                  </div>
                  <Progress value={proteinPercentage} className="h-2 bg-blue-100 dark:bg-blue-950" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Carbs</span>
                    <span className="font-medium">{totalCarbs} / {carbsGoal}g</span>
                  </div>
                  <Progress value={carbsPercentage} className="h-2 bg-amber-100 dark:bg-amber-950" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Fat</span>
                    <span className="font-medium">{totalFat} / {fatGoal}g</span>
                  </div>
                  <Progress value={fatPercentage} className="h-2 bg-rose-100 dark:bg-rose-950" />
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </AnimationWrapper>
      
      <AnimationWrapper animation="slide-up" delay={300}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {features.map((feature) => (
            <Link
              key={feature.link}
              to={feature.link}
              className="block group"
            >
              <GlassCard 
                className={`p-5 h-full transition-all duration-300 hover:translate-y-[-4px] ${feature.color}`}
              >
                <div className="mb-3">
                  {feature.icon}
                </div>
                <h3 className="font-medium mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      </AnimationWrapper>
      
      <AnimationWrapper animation="slide-up" delay={400}>
        <GlassCard className="p-6 mt-8">
          <h3 className="font-medium mb-3">Latest Activity</h3>
          {today.length === 0 && <p className="text-sm text-muted-foreground">Nothing logged today yet.</p>}
          {today.slice(0, 5).map((item) => (
            <div key={item.id} className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">{item.calories} kcal</p>
                <p className="text-xs text-muted-foreground">P: {item.protein}g • C: {item.carbs}g • F: {item.fat}g</p>
              </div>
            </div>
          ))}
          <Link to="/history" className="block mt-3 text-sm text-center text-primary hover:underline">
            View all activity
          </Link>
        </GlassCard>
      </AnimationWrapper>
    </div>
  );
};

export default Dashboard;
