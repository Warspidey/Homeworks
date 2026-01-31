import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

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
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
          <HelpCircle className="w-4 h-4 text-accent-foreground" />
        </div>
        <h3 className="font-display text-xl font-bold text-foreground">
          Fill in the Blanks
        </h3>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4">
        Use the words from above to complete these sentences:
      </p>
      
      {/* Word bank */}
      {!isPrintMode && (
        <div className="flex flex-wrap gap-2 mb-6 p-4 bg-secondary/50 rounded-xl border border-border">
          <span className="text-sm font-medium text-muted-foreground mr-2">Word Bank:</span>
          {words.slice(0, 10).map((word, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-card rounded-full text-sm font-medium text-foreground border border-border"
            >
              {word}
            </span>
          ))}
        </div>
      )}
      
      {/* Sentences */}
      <div className="space-y-6">
        {sentences.map((sentence, index) => (
          <div
            key={index}
            className={cn(
              'p-4 rounded-xl border-2 transition-colors',
              showResults[index]
                ? isCorrect(index, sentence)
                  ? 'bg-success/10 border-success/30'
                  : 'bg-destructive/10 border-destructive/30'
                : 'bg-card border-border'
            )}
          >
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                {index + 1}
              </span>
              
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 text-lg">
                  {sentence.sentence.split('___').map((part, partIndex, arr) => (
                    <React.Fragment key={partIndex}>
                      <span className="text-foreground">{part}</span>
                      {partIndex < arr.length - 1 && (
                        isPrintMode ? (
                          <span className="inline-block min-w-[100px] border-b-2 border-dashed border-trace-line mx-1">
                            &nbsp;
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={answers[index] || ''}
                            onChange={(e) => handleAnswerChange(index, e.target.value)}
                            onBlur={() => answers[index] && checkAnswer(index)}
                            className={cn(
                              'fill-blank-input min-w-[100px] text-lg font-medium',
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
                
                {/* Hint */}
                {sentence.hint && !isPrintMode && (
                  <p className="mt-2 text-sm text-muted-foreground italic">
                    Hint: {sentence.hint}
                  </p>
                )}
                
                {/* Result feedback */}
                {showResults[index] && !isPrintMode && (
                  <div className="flex items-center gap-2 mt-3">
                    {isCorrect(index, sentence) ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-success" />
                        <span className="text-sm font-medium text-success">Correct! Well done!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-destructive" />
                        <span className="text-sm text-destructive">
                          Not quite. The answer is: <strong>{sentence.answer}</strong>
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
