import React from 'react';

export const TracingWord = ({ word, meaning, index }) => {
  // Repeat word 5 times with spacing
  const repetitions = 5;
  
  // Render a single word with thin dotted tracing style - BIGGER size
  const renderSingleWord = (wordText, repIndex) => {
    return (
      <span key={repIndex} className="inline-flex tracking-wide mr-4">
        {wordText.split('').map((letter, letterIndex) => (
          <span
            key={letterIndex}
            className="inline-block text-4xl font-display font-medium"
            style={{
              color: 'transparent',
              WebkitTextStroke: '1px hsl(var(--trace-dot))',
              textStroke: '1px hsl(var(--trace-dot))',
              letterSpacing: '0.1em',
            }}
          >
            {letter.toLowerCase()}
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className="py-3 border-b border-dotted border-paper-line last:border-b-0">
      <div className="flex items-start gap-4">
        {/* Word number */}
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center print:bg-gray-100 mt-1">
          <span className="text-sm font-semibold text-primary print:text-gray-600">{index + 1}</span>
        </div>
        
        {/* Word label and meaning */}
        <div className="flex-shrink-0 w-24">
          <span className="font-display font-bold text-lg text-foreground capitalize block">
            {word}
          </span>
          {meaning && (
            <span className="text-xs text-muted-foreground italic leading-tight block mt-0.5">
              {meaning}
            </span>
          )}
        </div>
        
        {/* Tracing area - 5 repetitions on single line */}
        <div className="flex-1 relative">
          <div className="flex items-baseline py-2 overflow-hidden">
            {Array.from({ length: repetitions }).map((_, repIndex) => 
              renderSingleWord(word, repIndex)
            )}
          </div>
          {/* Baseline for writing */}
          <div className="absolute bottom-0 left-0 right-0 border-b border-dashed border-trace-line/60" />
        </div>
      </div>
    </div>
  );
};

export default TracingWord;
