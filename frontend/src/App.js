import React, { useState, useRef, useCallback } from 'react';
import { useReactToPrint } from 'react-to-print';
import axios from 'axios';
import { Toaster, toast } from 'sonner';
import { 
  Sparkles, 
  Printer, 
  RefreshCw, 
  BookOpen,
  GraduationCap,
  PenTool
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import LetterSelector from '@/components/LetterSelector';
import WordLengthSelector from '@/components/WordLengthSelector';
import WorksheetPreview from '@/components/WorksheetPreview';
import LoadingState from '@/components/LoadingState';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [wordLength, setWordLength] = useState(5);
  const [words, setWords] = useState([]);
  const [sentences, setSentences] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  
  const worksheetRef = useRef(null);
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Vocabulary-Worksheet-Letter-${selectedLetter}`,
    onAfterPrint: () => {
      toast.success('Worksheet ready for printing!');
    },
  });

  const generateWorksheet = async () => {
    setIsLoading(true);
    setHasGenerated(false);
    
    try {
      const response = await axios.post(`${API}/generate-words`, {
        letter: selectedLetter,
        word_length: wordLength,
        count: 10
      });
      
      setWords(response.data.words);
      setSentences(response.data.sentences);
      setHasGenerated(true);
      toast.success(`Generated ${response.data.words.length} words starting with "${selectedLetter}"!`);
    } catch (error) {
      console.error('Error generating worksheet:', error);
      toast.error('Failed to generate worksheet. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetWorksheet = () => {
    setWords([]);
    setSentences([]);
    setHasGenerated(false);
  };

  return (
    <div className="min-h-screen gradient-bg">
      <Toaster position="top-center" richColors />
      
      {/* Hero Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="container mx-auto px-4 py-8 sm:py-12 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Learning
            </div>
            
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-4">
              Vocabulary & Tracing
              <span className="block text-primary mt-2">Worksheet Generator</span>
            </h1>
            
            <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto">
              Create beautiful, printable worksheets to help students practice vocabulary words with tracing exercises and fill-in-the-blank sentences.
            </p>
            
            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border shadow-soft">
                <GraduationCap className="w-4 h-4 text-letter-coral" />
                <span className="text-sm font-medium">Student-Friendly</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border shadow-soft">
                <PenTool className="w-4 h-4 text-letter-sky" />
                <span className="text-sm font-medium">Traceable Letters</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full border border-border shadow-soft">
                <Printer className="w-4 h-4 text-letter-mint" />
                <span className="text-sm font-medium">Print Ready</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 pb-16">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-6">
            {/* Letter Selection */}
            <Card className="shadow-card border-border/50">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-letter-coral/20 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-letter-coral" />
                  </div>
                  <div>
                    <CardTitle className="font-display text-lg">Step 1</CardTitle>
                    <CardDescription>Select a letter to practice</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <LetterSelector
                  selectedLetter={selectedLetter}
                  onSelectLetter={setSelectedLetter}
                />
              </CardContent>
            </Card>

            {/* Word Length */}
            <Card className="shadow-card border-border/50">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-letter-sky/20 flex items-center justify-center">
                    <PenTool className="w-5 h-5 text-letter-sky" />
                  </div>
                  <div>
                    <CardTitle className="font-display text-lg">Step 2</CardTitle>
                    <CardDescription>Choose word length</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <WordLengthSelector
                  wordLength={wordLength}
                  onWordLengthChange={setWordLength}
                />
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <Card className="shadow-card border-border/50">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-letter-mint/20 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-letter-mint" />
                  </div>
                  <div>
                    <CardTitle className="font-display text-lg">Step 3</CardTitle>
                    <CardDescription>Generate your worksheet</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={generateWorksheet}
                  disabled={isLoading}
                  className="w-full"
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Worksheet
                    </>
                  )}
                </Button>

                {hasGenerated && (
                  <>
                    <Button
                      onClick={handlePrint}
                      variant="outline"
                      className="w-full"
                      size="lg"
                    >
                      <Printer className="w-4 h-4" />
                      Print / Save as PDF
                    </Button>

                    <Button
                      onClick={resetWorksheet}
                      variant="ghost"
                      className="w-full"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Reset & Start Over
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Tips Card */}
            <Card className="bg-accent/30 border-accent/50 shadow-soft">
              <CardContent className="pt-6">
                <h4 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
                  <span className="text-lg">💡</span> Pro Tips
                </h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    Start with shorter words (3-4 letters) for beginners
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    Practice one letter at a time for better retention
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    Use &quot;Save as PDF&quot; for digital worksheets
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Worksheet Preview */}
          <div className="lg:col-span-8">
            <div className="sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Worksheet Preview
                </h2>
                {hasGenerated && (
                  <span className="px-3 py-1 bg-success/10 text-success rounded-full text-sm font-medium">
                    Ready to Print
                  </span>
                )}
              </div>
              
              <div 
                ref={worksheetRef}
                className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden"
              >
                {isLoading ? (
                  <LoadingState />
                ) : (
                  <WorksheetPreview
                    letter={selectedLetter}
                    wordLength={wordLength}
                    words={words}
                    sentences={sentences}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Print-only version (hidden) */}
      <div className="hidden">
        <div ref={printRef}>
          <WorksheetPreview
            letter={selectedLetter}
            wordLength={wordLength}
            words={words}
            sentences={sentences}
            isPrintMode={true}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© 2024 Vocabulary Worksheet Generator. Built for students.</p>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>AI-Powered by OpenAI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
