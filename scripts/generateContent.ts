import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_KEYS = {
  HEYGEN: 'sk_V2_hgu_kU5Jv5wsWHn_9RIYZXVSrjRkAIcFvUgUxckFqojnFOzp',
  ELEVENLABS: '3c43547266e4910d5c03d75fa10a14bad619dbe9034fdbc32a0f06d90aaeb10b',
};

const SENTENCES = [
  { id: 'a1_1', text: 'Hello, how are you today?' },
  { id: 'a1_2', text: 'My name is Anna and I live in London.' },
  { id: 'a1_3', text: 'I like to eat pizza for dinner.' },
  { id: 'a2_1', text: 'Could you please help me find the nearest bus stop?' },
  { id: 'a2_2', text: 'I usually wake up at seven and have breakfast with my family.' },
  { id: 'a2_3', text: 'She has been studying English for two years now.' },
  { id: 'b1_1', text: 'Despite the challenging weather conditions, we managed to complete the hiking trail successfully.' },
  { id: 'b1_2', text: 'I would appreciate it if you could send me the documents by the end of the week.' },
  { id: 'b1_3', text: 'The movie was so captivating that I completely lost track of time.' },
  { id: 'b2_1', text: 'The implementation of renewable energy sources has significantly reduced our carbon footprint over the past decade.' },
  { id: 'b2_2', text: 'Having thoroughly analyzed the market trends, our team has developed a comprehensive strategy for sustainable growth.' },
  { id: 'b2_3', text: 'The unprecedented technological advancements have revolutionized the way we communicate and collaborate globally.' },
  { id: 'c1_1', text: 'The intricacies of quantum mechanics continue to perplex even the most seasoned physicists, prompting ongoing debates about the fundamental nature of reality.' },
  { id: 'c1_2', text: 'Notwithstanding the considerable obstacles we encountered, our unwavering commitment to excellence enabled us to achieve remarkable breakthroughs in our research.' },
  { id: 'c1_3', text: 'The subtle nuances of diplomatic discourse require not only linguistic proficiency but also a profound understanding of cultural contexts and historical precedents.' },
  { id: 'c2_1', text: 'The epistemological implications of postmodern philosophical discourse have engendered a paradigmatic shift in our conception of objective truth and subjective interpretation.' },
  { id: 'c2_2', text: 'His erudite exposition on the interrelationship between socioeconomic structures and cultural hegemony demonstrates an exceptional command of critical theory and empirical analysis.' },
  { id: 'c2_3', text: 'The multifaceted ramifications of globalization transcend mere economic considerations, encompassing profound transformations in cultural identity, political sovereignty, and existential consciousness.' },
];

async function generateAudio(text: string, sentenceId: string): Promise<void> {
  try {
    console.log(`🎵 Generating audio for ${sentenceId}...`);
    
    const response = await axios.post(
      'https://api.elevenlabs.io/v1/text-to-speech/EXAVITQu4vr4xnSDxMaL',
      {
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      },
      {
        headers: {
          'xi-api-key': API_KEYS.ELEVENLABS,
          'Content-Type': 'application/json',
        },
        responseType: 'arraybuffer',
      }
    );

    const audioDir = path.join(process.cwd(), 'public', 'audio');
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir, { recursive: true });
    }

    const audioPath = path.join(audioDir, `${sentenceId}.mp3`);
    fs.writeFileSync(audioPath, Buffer.from(response.data));
    
    console.log(`✅ Audio saved: ${audioPath}`);
  } catch (error: any) {
    console.error(`❌ Error generating audio for ${sentenceId}:`, error.response?.data || error.message);
  }
}

async function generateVideo(text: string, sentenceId: string): Promise<void> {
  try {
    console.log(`🎬 Generating video for ${sentenceId}...`);
    
    const response = await axios.post(
      'https://api.heygen.com/v2/video/generate',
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
          'X-Api-Key': API_KEYS.HEYGEN,
          'Content-Type': 'application/json',
        },
      }
    );

    const videoId = response.data.data.video_id;
    console.log(`⏳ Video ID: ${videoId}, waiting for completion...`);

    // Poll for video completion
    const videoUrl = await pollVideoStatus(videoId);
    
    // Download video
    const videoResponse = await axios.get(videoUrl, { responseType: 'arraybuffer' });
    
    const videoDir = path.join(process.cwd(), 'public', 'videos');
    if (!fs.existsSync(videoDir)) {
      fs.mkdirSync(videoDir, { recursive: true });
    }

    const videoPath = path.join(videoDir, `${sentenceId}.mp4`);
    fs.writeFileSync(videoPath, Buffer.from(videoResponse.data));
    
    console.log(`✅ Video saved: ${videoPath}`);
  } catch (error: any) {
    console.error(`❌ Error generating video for ${sentenceId}:`);
    console.error('Full error:', JSON.stringify(error.response?.data || error.message, null, 2));
    
    // Video hatası durumunda sadece sesi kullan
    console.log(`⚠️ Continuing without video for ${sentenceId}`);
  }
}

async function pollVideoStatus(videoId: string): Promise<string> {
  for (let i = 0; i < 60; i++) {
    await new Promise(resolve => setTimeout(resolve, 5000));

    try {
      const response = await axios.get(
        `https://api.heygen.com/v1/video_status.get?video_id=${videoId}`,
        {
          headers: {
            'X-Api-Key': API_KEYS.HEYGEN,
          },
        }
      );

      const status = response.data.data.status;
      const error = response.data.data.error;
      
      console.log(`  Status: ${status}${error ? ` - Error: ${JSON.stringify(error)}` : ''}`);
      
      if (status === 'completed') {
        return response.data.data.video_url;
      } else if (status === 'failed') {
        throw new Error(`Video generation failed: ${JSON.stringify(error || 'Unknown error')}`);
      }
    } catch (error: any) {
      console.error('Status check error:', error.message);
      if (error.message.includes('failed')) {
        throw error;
      }
    }
  }

  throw new Error('Video generation timeout');
}

async function generateAllContent() {
  console.log('🚀 Starting content generation...\n');
  
  for (const sentence of SENTENCES) {
    console.log(`\n📝 Processing: ${sentence.text}`);
    
    // Generate audio
    await generateAudio(sentence.text, sentence.id);
    
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate video
    await generateVideo(sentence.text, sentence.id);
    
    // Wait between sentences
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  
  console.log('\n🎉 All content generated successfully!');
}

generateAllContent().catch(console.error);
