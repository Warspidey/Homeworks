import React from 'react';
import { cn } from '@/lib/utils';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const letterColors = [
  'bg-letter-coral/20 hover:bg-letter-coral/40 border-letter-coral/30',
  'bg-letter-sky/20 hover:bg-letter-sky/40 border-letter-sky/30',
  'bg-letter-mint/20 hover:bg-letter-mint/40 border-letter-mint/30',
  'bg-letter-lavender/20 hover:bg-letter-lavender/40 border-letter-lavender/30',
  'bg-letter-sunshine/20 hover:bg-letter-sunshine/40 border-letter-sunshine/30',
  'bg-letter-peach/20 hover:bg-letter-peach/40 border-letter-peach/30',
];

export const LetterSelector = ({ selectedLetter, onSelectLetter }) => {
  return (
    <div className="w-full">
      <h3 className="font-display text-lg font-semibold text-foreground mb-4">
        Choose a Letter
      </h3>
      <div className="grid grid-cols-9 sm:grid-cols-13 gap-2">
        {ALPHABET.map((letter, index) => {
          const colorClass = letterColors[index % letterColors.length];
          const isSelected = selectedLetter === letter;
          
          return (
            <button
              key={letter}
              onClick={() => onSelectLetter(letter)}
              className={cn(
                'w-10 h-10 sm:w-11 sm:h-11 rounded-xl font-display font-bold text-lg',
                'border-2 transition-all duration-200',
                'flex items-center justify-center',
                colorClass,
                isSelected && 'ring-2 ring-primary ring-offset-2 scale-110 shadow-card',
                !isSelected && 'hover:scale-105'
              )}
            >
              {letter}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LetterSelector;
