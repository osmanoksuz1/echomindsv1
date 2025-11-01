import axios from 'axios';
import { API_KEYS, ELEVENLABS_CONFIG } from '../config/api';

export class ElevenLabsService {
  private apiKey: string;
  private baseURL = 'https://api.elevenlabs.io/v1';

  constructor() {
    this.apiKey = API_KEYS.ELEVENLABS;
  }

  async generateSpeech(text: string, filename: string): Promise<Blob> {
    try {
      const response = await axios.post(
        `${this.baseURL}/text-to-speech/${ELEVENLABS_CONFIG.VOICE_ID}`,
        {
          text,
          model_id: ELEVENLABS_CONFIG.MODEL_ID,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        },
        {
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json',
          },
          responseType: 'blob',
        }
      );

      return response.data;
    } catch (error) {
      console.error('ElevenLabs API Error:', error);
      throw new Error('Ses oluşturulamadı');
    }
  }

  async generateAndSaveAudio(text: string, sentenceId: string): Promise<string> {
    const audioBlob = await this.generateSpeech(text, sentenceId);
    const audioUrl = URL.createObjectURL(audioBlob);
    
    // IndexedDB'ye kaydet
    await this.saveToIndexedDB(sentenceId, audioBlob);
    
    return audioUrl;
  }

  private async saveToIndexedDB(id: string, blob: Blob): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('SuolingoDB', 2);

      request.onerror = () => reject(request.error);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('audio')) {
          db.createObjectStore('audio', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('video')) {
          db.createObjectStore('video', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(['audio'], 'readwrite');
        const store = transaction.objectStore('audio');
        store.put({ id, blob, timestamp: Date.now() });
        
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      };
    });
  }

  async getAudioFromCache(sentenceId: string): Promise<string | null> {
    return new Promise((resolve) => {
      const request = indexedDB.open('SuolingoDB', 2);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('audio')) {
          db.createObjectStore('audio', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('video')) {
          db.createObjectStore('video', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('audio')) {
          resolve(null);
          return;
        }
        const transaction = db.transaction(['audio'], 'readonly');
        const store = transaction.objectStore('audio');
        const getRequest = store.get(sentenceId);

        getRequest.onsuccess = () => {
          if (getRequest.result) {
            const url = URL.createObjectURL(getRequest.result.blob);
            resolve(url);
          } else {
            resolve(null);
          }
        };

        getRequest.onerror = () => resolve(null);
      };

      request.onerror = () => resolve(null);
    });
  }
}

export const elevenLabsService = new ElevenLabsService();
