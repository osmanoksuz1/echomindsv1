export interface Sentence {
  id: string;
  level: Level;
  text: string;
  translation: string;
  audioPath?: string;
  videoPath?: string;
}

export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const SENTENCES: Sentence[] = [
  // A1 Level - Beginner
  {
    id: 'a1_1',
    level: 'A1',
    text: 'Hello, how are you today?',
    translation: 'Merhaba, bugün nasılsın?',
  },
  {
    id: 'a1_2',
    level: 'A1',
    text: 'My name is Anna and I live in London.',
    translation: 'Benim adım Anna ve Londra\'da yaşıyorum.',
  },
  {
    id: 'a1_3',
    level: 'A1',
    text: 'I like to eat pizza for dinner.',
    translation: 'Akşam yemeğinde pizza yemeyi severim.',
  },
  
  // A2 Level - Elementary
  {
    id: 'a2_1',
    level: 'A2',
    text: 'Could you please help me find the nearest bus stop?',
    translation: 'En yakın otobüs durağını bulmama yardım edebilir misiniz?',
  },
  {
    id: 'a2_2',
    level: 'A2',
    text: 'I usually wake up at seven and have breakfast with my family.',
    translation: 'Genellikle yedide uyanırım ve ailemle kahvaltı ederim.',
  },
  {
    id: 'a2_3',
    level: 'A2',
    text: 'She has been studying English for two years now.',
    translation: 'O iki yıldır İngilizce çalışıyor.',
  },
  
  // B1 Level - Intermediate
  {
    id: 'b1_1',
    level: 'B1',
    text: 'Despite the challenging weather conditions, we managed to complete the hiking trail successfully.',
    translation: 'Zorlu hava koşullarına rağmen, yürüyüş parkurunu başarıyla tamamlamayı başardık.',
  },
  {
    id: 'b1_2',
    level: 'B1',
    text: 'I would appreciate it if you could send me the documents by the end of the week.',
    translation: 'Belgeleri hafta sonuna kadar gönderebilirseniz minnettar olurum.',
  },
  {
    id: 'b1_3',
    level: 'B1',
    text: 'The movie was so captivating that I completely lost track of time.',
    translation: 'Film o kadar büyüleyiciydi ki zamanın nasıl geçtiğini anlamadım.',
  },
  
  // B2 Level - Upper Intermediate
  {
    id: 'b2_1',
    level: 'B2',
    text: 'The implementation of renewable energy sources has significantly reduced our carbon footprint over the past decade.',
    translation: 'Yenilenebilir enerji kaynaklarının uygulanması son on yılda karbon ayak izimizi önemli ölçüde azalttı.',
  },
  {
    id: 'b2_2',
    level: 'B2',
    text: 'Having thoroughly analyzed the market trends, our team has developed a comprehensive strategy for sustainable growth.',
    translation: 'Pazar trendlerini kapsamlı bir şekilde analiz ettikten sonra, ekibimiz sürdürülebilir büyüme için kapsamlı bir strateji geliştirdi.',
  },
  {
    id: 'b2_3',
    level: 'B2',
    text: 'The unprecedented technological advancements have revolutionized the way we communicate and collaborate globally.',
    translation: 'Benzeri görülmemiş teknolojik ilerlemeler, küresel olarak iletişim kurma ve iş birliği yapma şeklimizde devrim yarattı.',
  },
  
  // C1 Level - Advanced
  {
    id: 'c1_1',
    level: 'C1',
    text: 'The intricacies of quantum mechanics continue to perplex even the most seasoned physicists, prompting ongoing debates about the fundamental nature of reality.',
    translation: 'Kuantum mekaniğinin karmaşıklıkları en deneyimli fizikçileri bile şaşırtmaya devam ediyor ve gerçekliğin temel doğası hakkında süregelen tartışmalara yol açıyor.',
  },
  {
    id: 'c1_2',
    level: 'C1',
    text: 'Notwithstanding the considerable obstacles we encountered, our unwavering commitment to excellence enabled us to achieve remarkable breakthroughs in our research.',
    translation: 'Karşılaştığımız önemli engellere rağmen, mükemmelliğe olan sarsılmaz bağlılığımız araştırmalarımızda dikkate değer atılımlar elde etmemizi sağladı.',
  },
  {
    id: 'c1_3',
    level: 'C1',
    text: 'The subtle nuances of diplomatic discourse require not only linguistic proficiency but also a profound understanding of cultural contexts and historical precedents.',
    translation: 'Diplomatik söylemin ince nüansları yalnızca dilsel yeterlilik değil, aynı zamanda kültürel bağlamların ve tarihsel emsallerin derin bir şekilde anlaşılmasını gerektirir.',
  },
  
  // C2 Level - Mastery
  {
    id: 'c2_1',
    level: 'C2',
    text: 'The epistemological implications of postmodern philosophical discourse have engendered a paradigmatic shift in our conception of objective truth and subjective interpretation.',
    translation: 'Postmodern felsefi söylemin epistemolojik çıkarımları, nesnel gerçek ve öznel yorumlama anlayışımızda paradigmatik bir değişim yaratmıştır.',
  },
  {
    id: 'c2_2',
    level: 'C2',
    text: 'His erudite exposition on the interrelationship between socioeconomic structures and cultural hegemony demonstrates an exceptional command of critical theory and empirical analysis.',
    translation: 'Sosyoekonomik yapılar ve kültürel hegemonya arasındaki ilişki üzerine yaptığı bilgili açıklama, eleştirel teori ve ampirik analizde olağanüstü bir hakimiyeti göstermektedir.',
  },
  {
    id: 'c2_3',
    level: 'C2',
    text: 'The multifaceted ramifications of globalization transcend mere economic considerations, encompassing profound transformations in cultural identity, political sovereignty, and existential consciousness.',
    translation: 'Küreselleşmenin çok yönlü sonuçları salt ekonomik değerlendirmelerin ötesine geçerek, kültürel kimlik, siyasi egemenlik ve varoluşsal bilinçte derin dönüşümleri kapsamaktadır.',
  },
];

export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const LEVEL_INFO = {
  A1: { name: 'Başlangıç', color: '#8b5cf6', description: 'Temel seviye' },
  A2: { name: 'Temel', color: '#3b82f6', description: 'Başlangıç sonrası' },
  B1: { name: 'Orta', color: '#06b6d4', description: 'Orta seviye' },
  B2: { name: 'Orta-İleri', color: '#10b981', description: 'İyi seviye' },
  C1: { name: 'İleri', color: '#f59e0b', description: 'İleri seviye' },
  C2: { name: 'Uzman', color: '#ef4444', description: 'Ana dil seviyesi' },
};
