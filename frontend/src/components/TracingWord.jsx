import React from 'react';
import { cn } from '@/lib/utils';

export const TracingWord = ({ word, index }) => {
  // Create dotted tracing effect
  const renderTracingLetters = () => {
    return word.split('').map((letter, letterIndex) => (
      <span
        key={letterIndex}
        className="inline-block text-4xl sm:text-5xl font-display font-bold tracking-wider"
        style={{
          color: 'transparent',
          WebkitTextStroke: '2px hsl(var(--trace-dot))',
          textStroke: '2px hsl(var(--trace-dot))',
        }}
      >
        {letter.toUpperCase()}
      </span>
    ));
  };

  return (
    <div className="py-4 border-b border-dashed border-paper-line last:border-b-0">
      <div className="flex items-center gap-4">
        {/* Word number */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-sm font-semibold text-primary">{index + 1}</span>
        </div>
        
        {/* Tracing area */}
        <div className="flex-1">
          {/* Reference word (solid) */}
          <div className="mb-2">
            <span className="text-sm font-medium text-muted-foreground mr-2">Word:</span>
            <span className="font-display font-bold text-lg text-foreground capitalize">
              {word}
            </span>
          </div>
          
          {/* Tracing line */}
          <div className="relative">
            <div className="flex items-baseline gap-1 py-2">
              {renderTracingLetters()}
            </div>
            {/* Writing baseline */}
            <div className="absolute bottom-0 left-0 right-0 h-0 border-b-2 border-dashed border-trace-line" />
          </div>
          
          {/* Practice line */}
          <div className="mt-4 h-12 border-b-2 border-dashed border-paper-line relative">
            <div className="absolute top-1/2 left-0 right-0 border-t border-dotted border-paper-line/50" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TracingWord;
