import React from 'react';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

export const WordLengthSelector = ({ wordLength, onWordLengthChange }) => {
  const lengthDescriptions = {
    3: 'Easy (3 letters)',
    4: 'Simple (4 letters)',
    5: 'Medium (5 letters)',
    6: 'Standard (6 letters)',
    7: 'Intermediate (7 letters)',
    8: 'Advanced (8 letters)',
    9: 'Challenging (9 letters)',
    10: 'Difficult (10 letters)',
    11: 'Expert (11 letters)',
    12: 'Master (12 letters)',
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-semibold text-foreground">
          Word Length
        </h3>
        <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
          {wordLength} letters
        </span>
      </div>
      
      <div className="px-2">
        <Slider
          value={[wordLength]}
          onValueChange={(value) => onWordLengthChange(value[0])}
          min={3}
          max={12}
          step={1}
          className="w-full"
        />
      </div>
      
      <div className="flex justify-between mt-3 text-xs text-muted-foreground">
        <span>3</span>
        <span className="font-medium text-primary">{lengthDescriptions[wordLength]}</span>
        <span>12</span>
      </div>
      
      {/* Visual letter boxes */}
      <div className="flex justify-center gap-1 mt-4">
        {Array.from({ length: wordLength }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'w-6 h-8 rounded border-2 border-dashed border-trace-line',
              'flex items-center justify-center text-xs font-medium text-muted-foreground',
              'animate-fade-in'
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {index + 1}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WordLengthSelector;
