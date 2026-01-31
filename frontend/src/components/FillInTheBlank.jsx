import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle } from 'lucide-react';

export const FillInTheBlank = ({ sentences, words, isPrintMode = false }) => {
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState({});

  const handleAnswerChange = (index, value) => {
    setAnswers(prev => ({
      ...prev,
      [index]: value.toLowerCase().trim()
    }));
  };

  const checkAnswer = (index) => {
    setShowResults(prev => ({
      ...prev,
      [index]: true
    }));
  };

  const isCorrect = (index, sentence) => {
    return answers[index] === sentence.answer.toLowerCase();
  };

  if (!sentences || sentences.length === 0) {
    return null;
  }

  return (
    <div className={isPrintMode ? 'mt-1' : 'mt-4'}>
      <p className={`text-muted-foreground ${isPrintMode ? 'text-xs mb-2' : 'text-sm mb-3'}`}>
        Use the words from above to complete these sentences:
      </p>
      
      {/* Word bank - compact for print */}
      <div className={`flex flex-wrap gap-1 ${isPrintMode ? 'mb-2 p-2 text-xs' : 'mb-4 p-3'} bg-secondary/30 rounded-lg border border-border`}>
        <span className={`font-medium text-muted-foreground mr-1 ${isPrintMode ? 'text-xs' : 'text-sm'}`}>Words:</span>
        {words.slice(0, 10).map((wordObj, index) => {
          const wordText = typeof wordObj === 'string' ? wordObj : wordObj.word;
          return (
            <span
              key={index}
              className={`px-2 py-0.5 bg-card rounded-full font-medium text-foreground border border-border ${isPrintMode ? 'text-xs' : 'text-sm'}`}
            >
              {wordText}
            </span>
          );
        })}
      </div>
      
      {/* Sentences - compact layout */}
      <div className={isPrintMode ? 'space-y-2' : 'space-y-4'}>
        {sentences.map((sentence, index) => (
          <div
            key={index}
            className={cn(
              'rounded-lg border transition-colors',
              isPrintMode ? 'p-2' : 'p-3',
              showResults[index]
                ? isCorrect(index, sentence)
                  ? 'bg-success/10 border-success/30'
                  : 'bg-destructive/10 border-destructive/30'
                : 'bg-card border-border'
            )}
          >
            <div className="flex items-start gap-2">
              <span className={`flex-shrink-0 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary ${isPrintMode ? 'w-4 h-4 text-xs' : 'w-5 h-5 text-sm'}`}>
                {index + 1}
              </span>
              
              <div className="flex-1">
                <div className={`flex flex-wrap items-center gap-1 ${isPrintMode ? 'text-sm' : 'text-base'}`}>
                  {sentence.sentence.split('___').map((part, partIndex, arr) => (
                    <React.Fragment key={partIndex}>
                      <span className="text-foreground">{part}</span>
                      {partIndex < arr.length - 1 && (
                        isPrintMode ? (
                          <span className="inline-block min-w-[60px] border-b border-dashed border-trace-line mx-1">
                            &nbsp;
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={answers[index] || ''}
                            onChange={(e) => handleAnswerChange(index, e.target.value)}
                            onBlur={() => answers[index] && checkAnswer(index)}
                            className={cn(
                              'fill-blank-input min-w-[80px] text-base font-medium',
                              showResults[index] && (
                                isCorrect(index, sentence)
                                  ? 'text-success border-success'
                                  : 'text-destructive border-destructive'
                              )
                            )}
                            placeholder="________"
                            disabled={isPrintMode}
                          />
                        )
                      )}
                    </React.Fragment>
                  ))}
                </div>
                
                {/* Hint - only in interactive mode */}
                {sentence.hint && !isPrintMode && (
                  <p className="mt-1 text-xs text-muted-foreground italic">
                    Hint: {sentence.hint}
                  </p>
                )}
                
                {/* Result feedback */}
                {showResults[index] && !isPrintMode && (
                  <div className="flex items-center gap-2 mt-2">
                    {isCorrect(index, sentence) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-success" />
                        <span className="text-xs font-medium text-success">Correct!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-destructive" />
                        <span className="text-xs text-destructive">
                          Answer: <strong>{sentence.answer}</strong>
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FillInTheBlank;
