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

  // A4 paper styles for print mode
  const printStyles = isPrintMode ? {
    width: '210mm',
    minHeight: '297mm',
    maxHeight: '297mm',
    padding: '12mm 15mm',
    backgroundColor: 'white',
    boxShadow: 'none',
    borderRadius: 0,
    overflow: 'hidden',
    fontSize: '11px',
  } : {};

  return (
    <div 
      ref={ref}
      className={`bg-card ${isPrintMode ? '' : 'rounded-2xl p-4 sm:p-6 shadow-card'}`}
      style={printStyles}
    >
      {/* Header - Compact for A4 */}
      <div className={`text-center ${isPrintMode ? 'mb-3 pb-2' : 'mb-4 pb-3'} border-b border-border`}>
        <h1 className={`font-display font-bold text-foreground ${isPrintMode ? 'text-xl' : 'text-2xl sm:text-3xl'} mb-1`}>
          Letter <span className="text-primary">{letter}</span> Vocabulary Worksheet
        </h1>
        <p className={`text-muted-foreground ${isPrintMode ? 'text-xs' : 'text-sm'}`}>
          Trace each {wordLength}-letter word 5 times, then complete the sentences below.
        </p>
      </div>

      {/* Instructions - Compact */}
      <div className={`${isPrintMode ? 'mb-2 p-2 text-xs' : 'mb-4 p-3 text-sm'} bg-accent/30 rounded-lg border border-accent/50`}>
        <p className="text-accent-foreground font-medium">
          ✏️ Trace each word carefully following the dotted letters.
        </p>
      </div>

      {/* Tracing Section */}
      <div className={isPrintMode ? 'mb-3' : 'mb-6'}>
        <h2 className={`font-display font-bold text-foreground ${isPrintMode ? 'text-sm mb-2' : 'text-lg mb-3'} flex items-center gap-2`}>
          <span className={`${isPrintMode ? 'w-5 h-5 text-xs' : 'w-6 h-6 text-sm'} rounded-full bg-primary/10 flex items-center justify-center text-primary`}>
            1
          </span>
          Trace the Words
        </h2>
        <div className="space-y-0">
          {words.map((word, index) => (
            <TracingWord key={index} word={word} index={index} />
          ))}
        </div>
      </div>

      {/* Fill in the Blank Section - Compact */}
      <div className={`${isPrintMode ? 'pt-2' : 'pt-4'} border-t border-border`}>
        <h2 className={`font-display font-bold text-foreground ${isPrintMode ? 'text-sm mb-2' : 'text-lg mb-3'} flex items-center gap-2`}>
          <span className={`${isPrintMode ? 'w-5 h-5 text-xs' : 'w-6 h-6 text-sm'} rounded-full bg-primary/10 flex items-center justify-center text-primary`}>
            2
          </span>
          Fill in the Blanks
        </h2>
        <FillInTheBlank 
          sentences={sentences} 
          words={words} 
          isPrintMode={isPrintMode}
        />
      </div>

      {/* Footer for print */}
      {isPrintMode && (
        <div className="mt-3 pt-2 border-t border-border text-center text-xs text-muted-foreground">
          <p>Letter {letter} • {wordLength}-Letter Words • Name: _________________ Date: _________</p>
        </div>
      )}
    </div>
  );
});

WorksheetPreview.displayName = 'WorksheetPreview';

export default WorksheetPreview;
