import React from 'react';
import { motion } from 'framer-motion';
import { LEVELS, LEVEL_INFO, SENTENCES } from '../data/sentences';
import { useAppStore } from '../store/appStore';
import { Volume2, Mic, Star, Target, MessageCircle, User, Settings, Menu } from 'lucide-react';
import { deepgramService } from '../services/deepgram';

export const LevelSelector: React.FC<{ onSelectSentence: (sentence: any) => void }> = () => {
  const { currentLevel, setCurrentLevel, lessonProgress } = useAppStore();
  const idleVideoRef = React.useRef<HTMLVideoElement>(null);
  const sentenceVideoRef = React.useRef<HTMLVideoElement>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  
  const [currentSentenceIndex, setCurrentSentenceIndex] = React.useState(0);
  const [isRecording, setIsRecording] = React.useState(false);
  const [userTranscript, setUserTranscript] = React.useState('');
  const [showFeedback, setShowFeedback] = React.useState(false);
  const [accuracy, setAccuracy] = React.useState(0);
  const [wordAccuracy, setWordAccuracy] = React.useState<boolean[]>([]);
  const [isPlayingSentence, setIsPlayingSentence] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  
  const levelSentences = SENTENCES.filter((s) => s.level === currentLevel);
  const currentSentence = levelSentences[currentSentenceIndex];
  const totalCompleted = levelSentences.filter(s => lessonProgress[s.id]?.completed).length;

  // Idle video loop
  React.useEffect(() => {
    if (idleVideoRef.current) {
      idleVideoRef.current.play().catch(() => {});
    }
  }, []);

  React.useEffect(() => {
    setCurrentSentenceIndex(0);
    setShowFeedback(false);
    setUserTranscript('');
    setIsPlayingSentence(false);
  }, [currentLevel]);

  const handleRecord = async () => {
    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    // Start recording
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());
        
        // Analyze with Deepgram
        setIsLoading(true);
        try {
          const result = await deepgramService.transcribeAudio(audioBlob);
          setUserTranscript(result.transcript);
          
          // Calculate word-by-word accuracy
          const originalWords = currentSentence.text.toLowerCase().split(/\s+/);
          const spokenWords = result.transcript.toLowerCase().split(/\s+/);
          const wordAcc = originalWords.map((word, i) => {
            return spokenWords[i] === word;
          });
          setWordAccuracy(wordAcc);
          
          const acc = deepgramService.calculateAccuracy(currentSentence.text, result.transcript);
          setAccuracy(Math.round(acc));
          setShowFeedback(true);
        } catch (error) {
          console.error('Transcription error:', error);
          alert('Ses tanıma hatası! Lütfen tekrar deneyin.');
        } finally {
          setIsLoading(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Microphone error:', error);
      alert('Mikrofon erişimi reddedildi!');
    }
  };

  const handleListen = () => {
    if (!currentSentence) return;
    
    setIsPlayingSentence(true);
    
    // Try to play video first
    const videoPath = `/videos/${currentSentence.id}.mp4`;
    const audioPath = `/audio/${currentSentence.id}.mp3`;
    
    // Hide idle video, show sentence video
    if (idleVideoRef.current) {
      idleVideoRef.current.style.display = 'none';
    }
    
    if (sentenceVideoRef.current) {
      sentenceVideoRef.current.style.display = 'block';
      sentenceVideoRef.current.src = videoPath;
      sentenceVideoRef.current.play().then(() => {
        console.log('Video playing');
      }).catch((error) => {
        console.error('Video play error:', error);
        // Fallback to audio only
        playAudioOnly();
      });
      
      sentenceVideoRef.current.onended = () => {
        setIsPlayingSentence(false);
        sentenceVideoRef.current!.style.display = 'none';
        if (idleVideoRef.current) {
          idleVideoRef.current.style.display = 'block';
        }
      };
    } else {
      playAudioOnly();
    }
    
    function playAudioOnly() {
      if (audioRef.current) {
        audioRef.current.src = audioPath;
        audioRef.current.play().catch((error) => {
          console.error('Audio play error:', error);
          // Final fallback: browser TTS
          const utterance = new SpeechSynthesisUtterance(currentSentence.text);
          utterance.lang = 'en-US';
          utterance.rate = 0.9;
          window.speechSynthesis.speak(utterance);
          utterance.onend = () => setIsPlayingSentence(false);
        });
        audioRef.current.onended = () => setIsPlayingSentence(false);
      }
    }
  };

  const progressPercentage = (totalCompleted / levelSentences.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex flex-col">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Menu className="w-6 h-6 text-gray-700" />
            </button>
            <h1 className="text-xl font-bold text-gray-800">English Practice</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Settings className="w-6 h-6 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 space-y-6 pb-32">
        {/* Level Pills - Horizontal Scroll */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {LEVELS.map((level) => (
            <motion.button
              key={level}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentLevel(level)}
              className={`px-6 py-3 rounded-full font-semibold whitespace-nowrap transition-all ${
                currentLevel === level
                  ? 'shadow-lg scale-105'
                  : 'bg-white/70 text-gray-600 hover:bg-white'
              }`}
              style={{
                background: currentLevel === level 
                  ? `linear-gradient(135deg, ${LEVEL_INFO[level].color}, ${LEVEL_INFO[level].color}dd)`
                  : undefined,
                color: currentLevel === level ? 'white' : undefined,
                boxShadow: currentLevel === level 
                  ? `0 0 20px ${LEVEL_INFO[level].color}40`
                  : undefined,
              }}
            >
              {level}
            </motion.button>
          ))}
        </div>

        {/* Avatar Area - Glassmorphic Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative rounded-3xl overflow-hidden"
          style={{
            background: 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
          }}
        >
          <div className="relative">
            {/* Animated gradient border */}
            <motion.div
              className="absolute inset-0 rounded-3xl"
              animate={{
                background: [
                  `linear-gradient(0deg, ${LEVEL_INFO[currentLevel].color}40, transparent)`,
                  `linear-gradient(360deg, ${LEVEL_INFO[currentLevel].color}40, transparent)`,
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            
            <div className="relative p-8">
              <div className="w-full max-w-sm mx-auto aspect-square rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-purple-200 to-pink-200 relative">
                {/* Idle video - always looping in background */}
                <video
                  ref={idleVideoRef}
                  className="w-full h-full object-cover absolute inset-0"
                  loop
                  muted
                  playsInline
                  autoPlay
                  src="/videos/a1_1.mp4"
                />
                
                {/* Sentence video - plays on top when needed */}
                <video
                  ref={sentenceVideoRef}
                  className="w-full h-full object-cover absolute inset-0"
                  playsInline
                  style={{ display: 'none' }}
                />
                
                {/* Hidden audio element */}
                <audio ref={audioRef} style={{ display: 'none' }} />
              </div>

              {/* Volume indicator waves */}
              {isRecording && (
                <motion.div
                  className="flex justify-center gap-1 mt-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-purple-500 rounded-full"
                      animate={{
                        height: ['20px', '40px', '20px'],
                      }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </motion.div>
              )}
              
              {/* Loading indicator */}
              {isLoading && (
                <div className="text-center mt-4">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                  <p className="text-sm text-gray-600 mt-2">Analyzing...</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 font-medium">
              Progress: {totalCompleted}/{levelSentences.length}
            </span>
            <span className="text-purple-600 font-bold">{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Target Sentence Card */}
        {currentSentence && (
          <motion.div
            key={currentSentenceIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg space-y-3"
          >
            <div className="flex items-center gap-2 text-purple-600 font-semibold">
              <Target className="w-5 h-5" />
              <span>Target Sentence</span>
            </div>
            <p className="text-2xl font-bold text-green-600 leading-relaxed">
              {currentSentence.text}
            </p>
            <p className="text-sm text-gray-500">
              📖 {LEVEL_INFO[currentLevel].name} • Common Phrase
            </p>
          </motion.div>
        )}

        {/* Your Pronunciation Feedback */}
        {showFeedback && currentSentence && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg space-y-3"
          >
            <div className="flex items-center gap-2 text-blue-600 font-semibold">
              <MessageCircle className="w-5 h-5" />
              <span>Your Pronunciation</span>
            </div>
            <p className="text-xl font-semibold text-blue-600 leading-relaxed">
              {userTranscript}
            </p>
            <div className="flex flex-wrap gap-2">
              {currentSentence.text.split(' ').map((word, i) => {
                const isCorrect = wordAccuracy[i] !== false;
                return (
                  <span
                    key={i}
                    className={`px-2 py-1 rounded ${
                      isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {word} {isCorrect ? '✓' : '✗'}
                  </span>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-200 shadow-lg">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="grid grid-cols-3 gap-3">
            {/* Record Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleRecord}
              disabled={!currentSentence || isLoading || isPlayingSentence}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl font-semibold transition-all ${
                isRecording
                  ? 'bg-red-500 text-white'
                  : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white hover:shadow-xl'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <motion.div
                animate={isRecording ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <Mic className="w-8 h-8 mb-2" />
              </motion.div>
              <span className="text-sm">{isRecording ? 'Recording...' : 'Record'}</span>
            </motion.button>

            {/* Listen Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleListen}
              disabled={!currentSentence || isRecording || isPlayingSentence || isLoading}
              className="flex flex-col items-center justify-center p-4 rounded-2xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Volume2 className="w-8 h-8 mb-2" />
              <span className="text-sm">{isPlayingSentence ? 'Playing...' : 'Listen'}</span>
            </motion.button>

            {/* Score Display */}
            <motion.div
              className="flex flex-col items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-400 text-white font-bold"
              animate={showFeedback ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center mb-1">
                <Star className="w-6 h-6 fill-white" />
                <Star className="w-6 h-6 fill-white" />
                <Star className="w-6 h-6 fill-white" />
              </div>
              <span className="text-2xl">{showFeedback ? accuracy : 0}%</span>
              <span className="text-xs">Score</span>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
