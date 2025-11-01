import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

const API_KEY = '3c43547266e4910d5c03d75fa10a14bad619dbe9034fdbc32a0f06d90aaeb10b';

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
          'xi-api-key': API_KEY,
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

async function generateAllAudio() {
  console.log('🚀 Starting audio generation...\n');
  console.log(`📝 Total sentences: ${SENTENCES.length}\n`);
  
  for (let i = 0; i < SENTENCES.length; i++) {
    const sentence = SENTENCES[i];
    console.log(`\n[${i + 1}/${SENTENCES.length}] Processing: ${sentence.text.substring(0, 50)}...`);
    
    await generateAudio(sentence.text, sentence.id);
    
    // ElevenLabs rate limit kontrolü için bekleme
    if (i < SENTENCES.length - 1) {
      console.log('⏳ Waiting 2 seconds...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  console.log('\n🎉 All audio files generated successfully!');
  console.log(`📁 Files saved to: public/audio/`);
}

generateAllAudio().catch(console.error);
