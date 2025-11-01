import { API_KEYS } from '../config/api';

export interface WordScore {
  word: string;
  confidence: number;
  start: number;
  end: number;
}

export interface TranscriptionResult {
  transcript: string;
  words: WordScore[];
  averageConfidence: number;
  accuracy: number;
}

export class DeepgramService {
  private apiKey: string;

  constructor() {
    this.apiKey = API_KEYS.DEEPGRAM;
  }

  async transcribeAudio(audioBlob: Blob): Promise<TranscriptionResult> {
    try {
      // Deepgram REST API - direkt çağrı (CORS sorunu yok, fetch kullanıyoruz)
      const formData = new FormData();
      formData.append('audio', audioBlob);

      const response = await fetch('https://api.deepgram.com/v1/listen?model=nova-2&language=en&smart_format=true&punctuate=true', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.apiKey}`,
        },
        body: audioBlob,
      });

      if (!response.ok) {
        throw new Error(`Deepgram API error: ${response.status}`);
      }

      const result = await response.json();

      const words: WordScore[] = result.results.channels[0].alternatives[0].words.map((w: any) => ({
        word: w.word,
        confidence: w.confidence,
        start: w.start,
        end: w.end,
      }));

      const transcript = result.results.channels[0].alternatives[0].transcript;
      const averageConfidence = words.reduce((sum, w) => sum + w.confidence, 0) / words.length;

      return {
        transcript,
        words,
        averageConfidence,
        accuracy: averageConfidence * 100,
      };
    } catch (error) {
      console.error('Deepgram transcription error:', error);
      throw new Error('Ses analiz edilemedi');
    }
  }

  calculateAccuracy(originalText: string, spokenText: string): number {
    const original = originalText.toLowerCase().split(/\s+/);
    const spoken = spokenText.toLowerCase().split(/\s+/);

    let matches = 0;
    const maxLength = Math.max(original.length, spoken.length);

    for (let i = 0; i < Math.min(original.length, spoken.length); i++) {
      if (original[i] === spoken[i]) {
        matches++;
      }
    }

    return (matches / maxLength) * 100;
  }
}

export const deepgramService = new DeepgramService();
