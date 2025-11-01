import React from 'react';
import { LevelSelector } from './components/LevelSelector';
import { LessonView } from './components/LessonView';
import { useAppStore } from './store/appStore';
import { Sentence } from './data/sentences';
import { ArrowLeft } from 'lucide-react';

function App() {
  const { currentSentence, setCurrentSentence, resetLesson } = useAppStore();

  const handleSelectSentence = (sentence: Sentence) => {
    setCurrentSentence(sentence);
    resetLesson();
  };

  const handleBackToLevels = () => {
    setCurrentSentence(null);
    resetLesson();
  };

  return (
    <div className="relative">
      {currentSentence && (
        <button
          onClick={handleBackToLevels}
          className="fixed top-4 left-4 z-50 p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
        >
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </button>
      )}

      {currentSentence ? (
        <LessonView />
      ) : (
        <LevelSelector onSelectSentence={handleSelectSentence} />
      )}
    </div>
  );
}

export default App;
