import React from 'react';

export const TracingWord = ({ word, index }) => {
  // Repeat word 5 times with spacing
  const repetitions = 5;
  
  // Render a single word with thin dotted tracing style
  const renderSingleWord = (wordText, repIndex) => {
    return (
      <span key={repIndex} className="inline-flex tracking-widest mr-6">
        {wordText.split('').map((letter, letterIndex) => (
          <span
            key={letterIndex}
            className="inline-block text-xl font-display font-medium"
            style={{
              color: 'transparent',
              WebkitTextStroke: '1px hsl(var(--trace-dot))',
              textStroke: '1px hsl(var(--trace-dot))',
              letterSpacing: '0.15em',
            }}
          >
            {letter.toLowerCase()}
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className="py-2 border-b border-dotted border-paper-line last:border-b-0">
      <div className="flex items-center gap-3">
        {/* Word number */}
        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center print:bg-gray-100">
          <span className="text-xs font-semibold text-primary print:text-gray-600">{index + 1}</span>
        </div>
        
        {/* Word label */}
        <div className="flex-shrink-0 w-16">
          <span className="font-display font-semibold text-sm text-foreground capitalize">
            {word}
          </span>
        </div>
        
        {/* Tracing area - 5 repetitions on single line */}
        <div className="flex-1 relative">
          <div className="flex items-baseline py-1 overflow-hidden">
            {Array.from({ length: repetitions }).map((_, repIndex) => 
              renderSingleWord(word, repIndex)
            )}
          </div>
          {/* Baseline for writing */}
          <div className="absolute bottom-0 left-0 right-0 border-b border-dashed border-trace-line/50" />
        </div>
      </div>
    </div>
  );
};

export default TracingWord;
