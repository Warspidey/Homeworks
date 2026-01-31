import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

export const LoadingState = ({ message = 'Generating your worksheet...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center animate-pulse">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-24 h-24 text-primary/30 animate-spin" />
        </div>
      </div>
      
      <h3 className="font-display text-xl font-semibold text-foreground mt-6 mb-2">
        {message}
      </h3>
      <p className="text-muted-foreground text-center max-w-sm">
        Our AI is crafting the perfect vocabulary words for your worksheet...
      </p>
      
      {/* Animated dots */}
      <div className="flex gap-1 mt-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-primary animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );
};

export default LoadingState;
