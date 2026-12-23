
import React from 'react';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';
import { TestTube, Trash2 } from 'lucide-react';
import { GlassCard } from './ui/glass-card';

const SampleData: React.FC = () => {
  const { loadTestFoodData, clearFoodData } = useAppContext();

  return (
    <GlassCard className="p-4 mb-4">
      <div className="flex flex-col space-y-2">
        <h2 className="text-lg font-medium mb-2">Sample data</h2>
        <p className="text-sm text-muted-foreground mb-2">
          Load a made-up day to see how the assistant uses your food log. This replaces the current log.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadTestFoodData}
            className="flex items-center"
          >
            <TestTube className="h-4 w-4 mr-1" />
            Load sample day
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearFoodData}
            className="flex items-center"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Clear food log
          </Button>
        </div>
      </div>
    </GlassCard>
  );
};

export default SampleData;
