import React, { useState, useEffect } from 'react';
import { ChevronLeft, Volume2, VolumeX, Sparkles, Shuffle } from 'lucide-react';
import { motion, AnimatePresence, useAnimation } from 'motion/react';
import { Flashcard, Note } from '../../types';
import { playAiVoice, stopAiVoice } from '../../lib/speech';
import { hapticClick, triggerHaptic } from '../../lib/haptics';

interface FlashcardsViewProps {
  selectedNote: Note | null;
  flashcards: Flashcard[];
  currentCardIndex: number;
  isFlipped: boolean;
  setView: (view: any) => void;
  setIsFlipped: (isFlipped: boolean) => void;
  setCurrentCardIndex: (index: number | ((prev: number) => number)) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  selectedNote,
  flashcards,
  currentCardIndex,
  isFlipped,
  setView,
  setIsFlipped,
  setCurrentCardIndex,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [dragX, setDragX] = useState(0);

  useEffect(() => {
    return () => {
      stopAiVoice();
    };
  }, []);

  const handleSpeakCurrent = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    hapticClick();
    if (isSpeaking) {
      stopAiVoice();
      setIsSpeaking(false);
      return;
    }

    if (!flashcards[currentCardIndex]) return;
    const textToSpeak = isFlipped 
      ? `Answer: ${flashcards[currentCardIndex].answer}` 
      : `Question: ${flashcards[currentCardIndex].question}`;

    setIsSpeaking(true);
    playAiVoice(
      textToSpeak,
      'Zephyr',
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      hapticClick();
      stopAiVoice();
      setIsSpeaking(false);
      setCurrentCardIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  const handleNextCard = () => {
    if (currentCardIndex < flashcards.length - 1) {
      hapticClick();
      stopAiVoice();
      setIsSpeaking(false);
      setCurrentCardIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  const handleFlipCard = () => {
    triggerHaptic('light');
    stopAiVoice();
    setIsSpeaking(false);
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="min-h-screen flex flex-col bg-app-bg select-none touch-pan-y">
      <div className="p-4 sm:p-6 flex items-center justify-between">
        <button 
          onClick={() => {
            hapticClick();
            stopAiVoice();
            setView(selectedNote ? 'note' : 'home');
          }} 
          className="p-2 -ml-2 text-app-text rounded-full hover:bg-app-card active:scale-95 transition-transform"
          aria-label="Go back"
        >
          <ChevronLeft size={28} />
        </button>
        <div className="flex flex-col items-center">
          <span className="font-bold text-xs text-app-text-muted italic">
            {flashcards.length > 0 ? `Card ${currentCardIndex + 1} of ${flashcards.length}` : '0 / 0'}
          </span>
          <div className="flex gap-1 mt-1">
            {flashcards.slice(0, 10).map((_, i) => (
              <span 
                key={i} 
                className={`h-1 rounded-full transition-all ${
                  i === currentCardIndex ? 'w-4 bg-indigo-600' : 'w-1 bg-app-border'
                }`}
              />
            ))}
          </div>
        </div>
        <button
          onClick={handleSpeakCurrent}
          className={`p-2.5 rounded-full border transition-all ${
            isSpeaking 
              ? 'bg-indigo-600 text-white border-indigo-500 animate-pulse shadow-md shadow-indigo-300' 
              : 'bg-app-card text-indigo-500 border-app-border hover:bg-indigo-50'
          }`}
          title={isSpeaking ? "Stop Voice" : "Listen to Flashcard"}
          aria-label="Speech audio"
        >
          {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        {flashcards.length > 0 ? (
          <motion.div 
            className="w-full aspect-[3/4] max-w-sm relative perspective-1000 cursor-pointer"
            onClick={handleFlipCard}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(_, info) => {
              if (info.offset.x > 80) {
                handlePrevCard();
              } else if (info.offset.x < -80) {
                handleNextCard();
              }
            }}
          >
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.5, type: 'spring', stiffness: 260, damping: 22 }}
              className="w-full h-full relative preserve-3d"
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden bg-app-card rounded-[36px] shadow-xl border border-app-border p-6 sm:p-8 flex flex-col items-center justify-between text-center">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-500 uppercase tracking-widest italic">
                  <Sparkles size={14} />
                  <span>Question</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-app-text my-auto font-serif italic leading-relaxed">
                  {flashcards[currentCardIndex].question}
                </h2>
                <div className="flex flex-col items-center gap-1 text-app-text-muted text-xs italic">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-app-accent">Tap to flip</span>
                    <span>•</span>
                    <span>Swipe left/right to browse</span>
                  </div>
                </div>
              </div>
              {/* Back */}
              <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[36px] shadow-xl p-6 sm:p-8 flex flex-col items-center justify-between text-center text-white rotate-y-180">
                <span className="text-xs font-bold text-white/80 uppercase tracking-widest italic">Answer</span>
                <h2 className="text-xl sm:text-2xl font-medium my-auto font-serif italic leading-relaxed">
                  {flashcards[currentCardIndex].answer}
                </h2>
                <div className="flex items-center gap-2 text-white/80 text-xs italic">
                  <span>Tap to flip back</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <div className="text-center text-app-text-muted italic">No flashcards generated for this note.</div>
        )}
      </div>

      <div className="p-4 sm:p-6 pb-[calc(1.5rem+var(--safe-bottom))] flex justify-between items-center gap-3">
        <button 
          disabled={currentCardIndex === 0}
          onClick={handlePrevCard}
          className="flex-1 py-4 px-5 rounded-2xl bg-app-card border border-app-border font-bold text-app-text text-sm disabled:opacity-30 active:scale-95 transition-transform italic"
        >
          Previous
        </button>
        <button 
          disabled={currentCardIndex === flashcards.length - 1}
          onClick={handleNextCard}
          className="flex-1 py-4 px-5 rounded-2xl bg-indigo-600 text-white font-bold text-sm disabled:opacity-30 active:scale-95 transition-transform shadow-lg shadow-indigo-600/20 italic"
        >
          Next
        </button>
      </div>
    </div>
  );
};
