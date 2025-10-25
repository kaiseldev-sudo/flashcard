import { useState, useEffect } from 'react';
import { Question } from '@/data/questions';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { simplifyTextWithAI } from '@/services/openai';

interface FlashcardProps {
  question: Question;
  onRemove: (questionId: number) => void;
}

export const Flashcard = ({ question, onRemove }: FlashcardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSimplified, setIsSimplified] = useState(false);
  const [simplifiedText, setSimplifiedText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset states when question changes
  useEffect(() => {
    setIsSimplified(false);
    setSimplifiedText(null);
    setError(null);
    setIsLoading(false);
  }, [question.id]);

  const handleSimplify = async () => {
    if (isSimplified) {
      // Toggle back to full answer
      setIsSimplified(false);
      return;
    }

    // If we already have simplified text, just show it
    if (simplifiedText) {
      setIsSimplified(true);
      return;
    }

    // Otherwise, call the AI to simplify
    setIsLoading(true);
    setError(null);

    try {
      const simplified = await simplifyTextWithAI(question.answer);
      setSimplifiedText(simplified);
      setIsSimplified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to simplify');
      console.error('Error simplifying:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const displayAnswer = isSimplified && simplifiedText ? simplifiedText : question.answer;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY':
        return 'border-easy bg-easy-subtle';
      case 'MEDIUM':
        return 'border-medium bg-medium-subtle';
      case 'HARD':
        return 'border-hard bg-hard-subtle';
      default:
        return 'border-border';
    }
  };

  const getDifficultyBadgeColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY':
        return 'bg-easy text-easy-foreground';
      case 'MEDIUM':
        return 'bg-medium text-medium-foreground';
      case 'HARD':
        return 'bg-hard text-hard-foreground';
      default:
        return 'bg-muted';
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    if (isFlipped) {
      // Reset simplified state when flipping back to question
      setIsSimplified(false);
      setError(null);
    }
  };

  return (
    <Card 
      className={`relative h-[400px] cursor-pointer transition-all duration-500 hover:shadow-xl ${getDifficultyColor(question.difficulty)} border-2`}
      onClick={handleFlip}
      style={{
        transformStyle: 'preserve-3d',
        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
      }}
    >
      {/* Front of card - Question */}
      <div 
        className="absolute inset-0 p-8 flex flex-col"
        style={{
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getDifficultyBadgeColor(question.difficulty)}`}>
            {question.difficulty}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Question #{question.id}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(question.id);
              }}
              className="h-8 w-8 p-0 hover:bg-destructive hover:text-destructive-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          <p className="text-lg font-medium text-foreground leading-relaxed text-center">
            {question.question}
          </p>
        </div>
        
        <div className="text-center text-sm text-muted-foreground">
          Click to reveal answer
        </div>
      </div>

      {/* Back of card - Answer */}
      <div 
        className="absolute inset-0 p-8 flex flex-col"
        style={{
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getDifficultyBadgeColor(question.difficulty)}`}>
            {question.difficulty}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Answer #{question.id}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(question.id);
              }}
              className="h-8 w-8 p-0 hover:bg-destructive hover:text-destructive-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center overflow-y-auto">
          <p className="text-base text-foreground leading-relaxed">
            {displayAnswer}
          </p>
        </div>
        
        <div className="flex flex-col items-center gap-2">
          {question.answer.length > 200 && (
            <div className="flex flex-col items-center gap-2 mb-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSimplify();
                }}
                disabled={isLoading}
                className="min-w-[140px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Simplifying...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isSimplified ? 'Show Full Answer' : 'Simplify with AI'}
                  </>
                )}
              </Button>
              {error && (
                <p className="text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>
          )}
          <div className="text-center text-sm text-muted-foreground">
            Click to see question
          </div>
        </div>
      </div>
    </Card>
  );
};
