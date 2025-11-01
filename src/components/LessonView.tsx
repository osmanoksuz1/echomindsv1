import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, Mic, CheckCircle, XCircle } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { elevenLabsService } from '../services/elevenLabs';
import { heyGenService } from '../services/heygen';
import { deepgramService } from '../services/deepgram';

export const LessonView: React.FC = () => {
  const {
    currentSentence,
    isRecording,
    isPlaying,
    transcription,
    score,
    setIsRecording,
    setIsPlaying,
    setTranscription,
    setScore,
  } = useAppStore();

  const [videoUrl, setVideoUrl] = React.useState<string>('');
  const [audioUrl, setAudioUrl] = React.useState<string>('');
  const [loading, setLoading] = React.useState(false);
  const [showResults, setShowResults] = React.useState(false);
  const [mediaRecorder, setMediaRecorder] = React.useState<MediaRecorder | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  React.useEffect(() => {
    if (currentSentence) {
      loadContent();
    }
  }, [currentSentence]);

  const loadContent = async () => {
    if (!currentSentence) return;

    setLoading(true);
    setShowResults(false);
    setTranscription('');
    setScore(0);

    try {
      // Önce cache'den kontrol et
      let cachedVideo = await heyGenService.getVideoFromCache(currentSentence.id);
      let cachedAudio = await elevenLabsService.getAudioFromCache(currentSentence.id);

      if (cachedVideo && cachedAudio) {
        console.log('✅ Cache\'den yüklendi');
        setVideoUrl(cachedVideo);
        setAudioUrl(cachedAudio);
        setLoading(false);
        return;
      }

      // Public folder'dan kontrol et
      const videoPath = `/videos/${currentSentence.id}.mp4`;
      const audioPath = `/audio/${currentSentence.id}.mp3`;
      
      const videoResponse = await fetch(videoPath);
      const audioResponse = await fetch(audioPath);
      
      if (videoResponse.ok && audioResponse.ok) {
        console.log('✅ Public folder\'dan yüklendi');
        setVideoUrl(videoPath);
        setAudioUrl(audioPath);
        setLoading(false);
        return;
      }

      // Hiçbir yerde yoksa oluştur
      console.log('🎬 Video ve ses oluşturuluyor...');
      
      // Önce sesi oluştur
      const audio = await elevenLabsService.generateAndSaveAudio(
        currentSentence.text,
        currentSentence.id
      );
      setAudioUrl(audio);

      // Sonra videoyu oluştur (HeyGen avatarlı lip-sync)
      const video = await heyGenService.generateVideo(currentSentence.text);
      await heyGenService.saveVideoToCache(currentSentence.id, video);
      
      const cachedVid = await heyGenService.getVideoFromCache(currentSentence.id);
      if (cachedVid) {
        setVideoUrl(cachedVid);
        console.log('✅ Video oluşturuldu ve cache\'e kaydedildi');
      }

    } catch (error) {
      console.error('İçerik yükleme hatası:', error);
      alert('İçerik yüklenirken hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const playVideo = () => {
    if (videoRef.current) {
      setIsPlaying(true);
      videoRef.current.play();
      videoRef.current.onended = () => setIsPlaying(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        await analyzeRecording(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error) {
      console.error('Recording error:', error);
      alert('Mikrofon erişimi sağlanamadı.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const analyzeRecording = async (audioBlob: Blob) => {
    if (!currentSentence) return;

    try {
      setLoading(true);
      const result = await deepgramService.transcribeAudio(audioBlob);
      setTranscription(result.transcript);

      const accuracy = deepgramService.calculateAccuracy(
        currentSentence.text,
        result.transcript
      );
      
      setScore(Math.round(accuracy));
      setShowResults(true);
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Ses analiz edilirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentSentence) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-xl text-gray-500">Bir ders seçin</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4">
      <div className="max-w-2xl mx-auto space-y-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="inline-block px-6 py-2 bg-white rounded-full shadow-md mb-4">
            <span className="text-sm font-semibold text-gray-600">
              Seviye: {currentSentence.level}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Pratik Yap
          </h1>
        </motion.div>

        {/* Video Section - AVATARLI VIDEO */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-purple-200 to-pink-200 rounded-3xl overflow-hidden shadow-xl aspect-[9/16] max-h-[500px] mx-auto relative"
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-purple-600"></div>
              <p className="text-purple-700 font-medium">Video oluşturuluyor...</p>
              <p className="text-sm text-purple-600">Bu 30-60 saniye sürebilir</p>
            </div>
          ) : videoUrl ? (
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full h-full object-cover"
              playsInline
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="w-32 h-32 bg-purple-500 rounded-full flex items-center justify-center">
                <span className="text-6xl font-bold text-white">S</span>
              </div>
            </div>
          )}

          {!isPlaying && videoUrl && !loading && (
            <button
              onClick={playVideo}
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 hover:bg-opacity-30 transition-all group"
            >
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl transform group-hover:scale-110 transition-transform">
                <Volume2 className="w-10 h-10 text-purple-600" />
              </div>
            </button>
          )}
        </motion.div>

        {/* Sentence Display */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-lg font-medium text-gray-800">
              {currentSentence.text}
            </p>
            <button
              onClick={playVideo}
              disabled={!videoUrl || isPlaying || loading}
              className="p-3 bg-purple-500 text-white rounded-full hover:bg-purple-600 disabled:opacity-50 transition-all"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-gray-500">{currentSentence.translation}</p>
          
          <div className="mt-4 text-center text-sm text-gray-400">
            {currentSentence.id.split('_')[0].toUpperCase()} / 20
          </div>
        </motion.div>

        {/* Recording Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
            Şimdi Sen Dene!
          </h3>

          <div className="flex justify-center mb-6">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={loading || !videoUrl}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform hover:scale-110 ${
                isRecording
                  ? 'bg-red-500 animate-pulse'
                  : 'bg-purple-500 hover:bg-purple-600'
              } disabled:opacity-50 shadow-lg`}
            >
              <Mic className="w-8 h-8 text-white" />
            </button>
          </div>

          {loading && <div className="text-center text-gray-500">Analiz ediliyor...</div>}

          {showResults && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Score */}
              <div className="flex items-center justify-center gap-4">
                {score >= 70 ? (
                  <CheckCircle className="w-12 h-12 text-green-500" />
                ) : (
                  <XCircle className="w-12 h-12 text-red-500" />
                )}
                <div className="text-center">
                  <div className="text-4xl font-bold text-gray-800">{score}%</div>
                  <div className="text-sm text-gray-500">Doğruluk Oranı</div>
                </div>
              </div>

              {/* Transcription */}
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-2">Senin Söylediğin:</p>
                <p className="text-gray-800">{transcription}</p>
              </div>

              {/* Retry Button */}
              <button
                onClick={() => {
                  setShowResults(false);
                  setTranscription('');
                  setScore(0);
                }}
                className="w-full py-3 bg-purple-500 text-white rounded-xl font-semibold hover:bg-purple-600 transition-all"
              >
                Tekrar Dene
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
