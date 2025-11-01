import axios from 'axios';
import { API_KEYS, HEYGEN_CONFIG } from '../config/api';

export interface VideoGenerationResponse {
  video_id: string;
  status: string;
  video_url?: string;
}

export class HeyGenService {
  private apiKey: string;
  private baseURL = 'https://api.heygen.com/v2';

  constructor() {
    this.apiKey = API_KEYS.HEYGEN;
  }

  async generateVideo(text: string, audioUrl?: string): Promise<string> {
    try {
      // Create video with talking avatar
      const response = await axios.post(
        `${this.baseURL}/video/generate`,
        {
          video_inputs: [
            {
              character: {
                type: 'avatar',
                avatar_id: 'Kristin_public_3_20240108',
                avatar_style: 'normal',
              },
              voice: {
                type: 'text',
                input_text: text,
                voice_id: '1bd001e7e50f421d891986aad5158bc8',
              },
              background: {
                type: 'color',
                value: '#E9D5FF',
              },
            },
          ],
          dimension: {
            width: 720,
            height: 1280,
          },
          aspect_ratio: '9:16',
          test: false,
        },
        {
          headers: {
            'X-Api-Key': this.apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      const videoId = response.data.data.video_id;
      
      // Poll for video completion
      const videoUrl = await this.pollVideoStatus(videoId);
      return videoUrl;
    } catch (error: any) {
      console.error('HeyGen API Error:', error.response?.data || error.message);
      throw new Error('Video oluşturulamadı');
    }
  }

  private async pollVideoStatus(videoId: string, maxAttempts = 60): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds

      try {
        const response = await axios.get(
          `https://api.heygen.com/v1/video_status.get?video_id=${videoId}`,
          {
            headers: {
              'X-Api-Key': this.apiKey,
            },
          }
        );

        const status = response.data.data.status;
        
        if (status === 'completed') {
          return response.data.data.video_url;
        } else if (status === 'failed') {
          throw new Error('Video oluşturma başarısız');
        }
      } catch (error) {
        console.error('Status check error:', error);
      }
    }

    throw new Error('Video oluşturma zaman aşımına uğradı');
  }

  async saveVideoToCache(sentenceId: string, videoUrl: string): Promise<void> {
    try {
      // Download video
      const response = await axios.get(videoUrl, { responseType: 'blob' });
      const videoBlob = response.data;

      // Save to IndexedDB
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
          const transaction = db.transaction(['video'], 'readwrite');
          const store = transaction.objectStore('video');
          store.put({ id: sentenceId, blob: videoBlob, timestamp: Date.now() });
          
          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(transaction.error);
        };
      });
    } catch (error) {
      console.error('Video save error:', error);
    }
  }

  async getVideoFromCache(sentenceId: string): Promise<string | null> {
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
        if (!db.objectStoreNames.contains('video')) {
          resolve(null);
          return;
        }
        const transaction = db.transaction(['video'], 'readonly');
        const store = transaction.objectStore('video');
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

export const heyGenService = new HeyGenService();
