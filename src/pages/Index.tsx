import { useState, useMemo, useEffect } from 'react';
import { questions, Question } from '@/data/questions';
import { Flashcard } from '@/components/Flashcard';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';

const Index = () => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<'ALL' | 'EASY' | 'MEDIUM' | 'HARD'>('ALL');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRandomized, setIsRandomized] = useState(false);
  const [randomSeed, setRandomSeed] = useState(0);
  const [removedQuestions, setRemovedQuestions] = useState<Set<number>>(new Set());

  const filteredQuestions = useMemo(() => {
    const filtered = selectedDifficulty === 'ALL' 
      ? [...questions] 
      : questions.filter(q => q.difficulty === selectedDifficulty);
    
    // Remove questions that are in the removedQuestions set
    const availableQuestions = filtered.filter(q => !removedQuestions.has(q.id));
    
    if (isRandomized) {
      // Fisher-Yates shuffle algorithm
      const shuffled = [...availableQuestions];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    }
    return availableQuestions;
  }, [selectedDifficulty, isRandomized, randomSeed, removedQuestions]);

  const currentQuestion = filteredQuestions[currentIndex];

  // Safety check: ensure currentIndex is within bounds
  useEffect(() => {
    if (filteredQuestions.length > 0 && currentIndex >= filteredQuestions.length) {
      setCurrentIndex(0);
    }
  }, [filteredQuestions.length, currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % filteredQuestions.length);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + filteredQuestions.length) % filteredQuestions.length);
  };

  const handleDifficultyChange = (difficulty: 'ALL' | 'EASY' | 'MEDIUM' | 'HARD') => {
    setSelectedDifficulty(difficulty);
    setCurrentIndex(0);
    setIsRandomized(false);
  };

  const handleRandomize = () => {
    setIsRandomized(true);
    setRandomSeed(prev => prev + 1);
    setCurrentIndex(0);
  };

  const handleRemoveQuestion = (questionId: number) => {
    setRemovedQuestions(prev => new Set([...prev, questionId]));
    
    // Adjust currentIndex based on which question was removed
    const removedIndex = filteredQuestions.findIndex(q => q.id === questionId);
    
    if (removedIndex === -1) return; // Question not found in current filtered list
    
    if (removedIndex === currentIndex) {
      // Removing the current question
      if (filteredQuestions.length === 1) {
        // This was the last question, stay at index 0
        setCurrentIndex(0);
      } else if (currentIndex >= filteredQuestions.length - 1) {
        // This was the last question in a multi-question list, go to previous
        setCurrentIndex(Math.max(0, currentIndex - 1));
      }
      // If it's not the last question, stay at the same index (next question will move up)
    } else if (removedIndex < currentIndex) {
      // Removing a question before the current one, adjust index down
      setCurrentIndex(prev => Math.max(0, prev - 1));
    }
    // If removing a question after current, no index adjustment needed
  };

  const getDifficultyCount = (difficulty: 'EASY' | 'MEDIUM' | 'HARD') => {
    return questions.filter(q => q.difficulty === difficulty && !removedQuestions.has(q.id)).length;
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary to-hard bg-clip-text text-transparent">
            Linked List Flashcards
          </h1>
          <p className="text-muted-foreground text-lg">
            Master 80 essential questions about linked lists
          </p>
        </header>

        {/* Difficulty Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <Button
            variant={selectedDifficulty === 'ALL' ? 'default' : 'outline'}
            onClick={() => handleDifficultyChange('ALL')}
            className="min-w-[120px]"
          >
            All ({questions.length})
          </Button>
          <Button
            variant={selectedDifficulty === 'EASY' ? 'default' : 'outline'}
            onClick={() => handleDifficultyChange('EASY')}
            className={`min-w-[120px] ${selectedDifficulty === 'EASY' ? 'bg-easy hover:bg-easy/90 text-easy-foreground' : ''}`}
          >
            Easy ({getDifficultyCount('EASY')})
          </Button>
          <Button
            variant={selectedDifficulty === 'MEDIUM' ? 'default' : 'outline'}
            onClick={() => handleDifficultyChange('MEDIUM')}
            className={`min-w-[120px] ${selectedDifficulty === 'MEDIUM' ? 'bg-medium hover:bg-medium/90 text-medium-foreground' : ''}`}
          >
            Medium ({getDifficultyCount('MEDIUM')})
          </Button>
          <Button
            variant={selectedDifficulty === 'HARD' ? 'default' : 'outline'}
            onClick={() => handleDifficultyChange('HARD')}
            className={`min-w-[120px] ${selectedDifficulty === 'HARD' ? 'bg-hard hover:bg-hard/90 text-hard-foreground' : ''}`}
          >
            Hard ({getDifficultyCount('HARD')})
          </Button>
        </div>

        {/* Progress Indicator */}
        {filteredQuestions.length > 0 && (
          <div className="text-center mb-6">
            <p className="text-sm text-muted-foreground">
              Card {currentIndex + 1} of {filteredQuestions.length}
            </p>
            <div className="w-full bg-secondary h-2 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary to-hard transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / filteredQuestions.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Flashcard */}
        <div className="mb-8">
          {filteredQuestions.length > 0 ? (
            <Flashcard 
              key={currentQuestion.id} 
              question={currentQuestion} 
              onRemove={handleRemoveQuestion}
            />
          ) : (
            <div className="flex items-center justify-center h-[400px] border-2 border-dashed border-muted-foreground rounded-lg">
              <div className="text-center">
                <p className="text-lg text-muted-foreground mb-2">All questions have been removed!</p>
                <p className="text-sm text-muted-foreground">Refresh the page to restore all questions.</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        {filteredQuestions.length > 0 && (
          <div className="flex flex-col items-center gap-4">
            <div className="flex justify-center gap-4">
              <Button
                onClick={handlePrevious}
                variant="outline"
                size="lg"
                className="min-w-[140px]"
              >
                <ChevronLeft className="mr-2 h-5 w-5" />
                Previous
              </Button>
              <Button
                onClick={handleNext}
                size="lg"
                className="min-w-[140px]"
              >
                Next
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
            
            <Button
              onClick={handleRandomize}
              variant="outline"
              size="lg"
              className="min-w-[200px] transition-all hover:scale-105"
            >
              <Shuffle className="mr-2 h-5 w-5" />
              Randomize
            </Button>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>Study tip: Try to answer each question before flipping the card!</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
