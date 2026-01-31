import React, { forwardRef } from 'react';
import { TracingWord } from './TracingWord';
import { FillInTheBlank } from './FillInTheBlank';
import { BookOpen } from 'lucide-react';

export const WorksheetPreview = forwardRef(({ 
  letter, 
  wordLength, 
  words, 
  sentences,
  isPrintMode = false 
}, ref) => {
  if (!words || words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-4">
          <BookOpen className="w-10 h-10 text-muted-foreground" />
        </div>
        <h3 className="font-display text-xl font-semibold text-foreground mb-2">
          No Worksheet Generated
        </h3>
        <p className="text-muted-foreground max-w-sm">
          Select a letter and word length, then click &quot;Generate Worksheet&quot; to create your vocabulary practice sheet.
        </p>
      </div>
    );
  }

  return (
    <div 
      ref={ref}
      className={`bg-card rounded-2xl ${isPrintMode ? 'p-8' : 'p-6 sm:p-8'} shadow-card`}
      style={isPrintMode ? { 
        width: '8.5in',
        minHeight: '11in',
        padding: '0.5in',
        backgroundColor: 'white',
        boxShadow: 'none',
        borderRadius: 0
      } : {}}
    >
      {/* Header */}
      <div className="text-center mb-8 pb-6 border-b border-border">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2">
          Letter <span className="text-primary">{letter}</span> Vocabulary
        </h1>
        <p className="text-muted-foreground">
          Practice tracing {wordLength}-letter words starting with &quot;{letter}&quot;
        </p>
        <div className="flex justify-center gap-4 mt-4 text-sm">
          <span className="px-3 py-1 bg-secondary rounded-full">
            {words.length} Words
          </span>
          <span className="px-3 py-1 bg-secondary rounded-full">
            {wordLength} Letters Each
          </span>
        </div>
      </div>

      {/* Instructions */}
      <div className="mb-6 p-4 bg-accent/50 rounded-xl border border-accent">
        <p className="text-sm text-accent-foreground font-medium">
          ✏️ Instructions: Trace each word carefully following the dotted letters. 
          Then practice writing the word on the line below.
        </p>
      </div>

      {/* Tracing Section */}
      <div className="mb-8">
        <h2 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">
            1
          </span>
          Trace the Words
        </h2>
        <div className="divide-y divide-dashed divide-paper-line">
          {words.map((word, index) => (
            <TracingWord key={index} word={word} index={index} />
          ))}
        </div>
      </div>

      {/* Fill in the Blank Section */}
      <div className="pt-6 border-t border-border">
        <h2 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">
            2
          </span>
          Practice Sentences
        </h2>
        <FillInTheBlank 
          sentences={sentences} 
          words={words} 
          isPrintMode={isPrintMode}
        />
      </div>

      {/* Footer */}
      {isPrintMode && (
        <div className="mt-8 pt-4 border-t border-border text-center text-xs text-muted-foreground">
          <p>Vocabulary Worksheet Generator • Letter {letter} • {wordLength}-Letter Words</p>
        </div>
      )}
    </div>
  );
});

WorksheetPreview.displayName = 'WorksheetPreview';

export default WorksheetPreview;
