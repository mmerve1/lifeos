import { ModuleCategory } from '../types';

export interface LifeStageOption {
  key: 'student' | 'job_seeker' | 'working' | 'freelancer' | 'entrepreneur' | 'other';
  tr: string;
  en: string;
}

export const CANONICAL_LIFE_STAGES: LifeStageOption[] = [
  { key: 'student', tr: 'Öğrenciyim', en: 'Student' },
  { key: 'job_seeker', tr: 'İş arıyorum', en: 'Job Seeker' },
  { key: 'working', tr: 'Çalışıyorum', en: 'Working Professional' },
  { key: 'freelancer', tr: 'Serbest çalışıyorum', en: 'Freelancer' },
  { key: 'entrepreneur', tr: 'Kendi işimi yürütüyorum', en: 'Entrepreneur' },
  { key: 'other', tr: 'Farklı bir dönemdeyim', en: 'In a different stage' },
];

export interface SpaceProgressiveTool {
  key: string;
  trLabel: string;
  enLabel: string;
  trDesc: string;
  enDesc: string;
  defaultEnabled?: boolean;
}

export interface LifeSpaceDefinition {
  key: Exclude<ModuleCategory, 'ai'>;
  emoji: string;
  iconName: string;
  color: string;
  trName: string;
  enName: string;
  trTagline: string;
  enTagline: string;
  trCapabilities: string[];
  enCapabilities: string[];
  tools: SpaceProgressiveTool[];
}

export const LIFE_SPACES_CATALOG: LifeSpaceDefinition[] = [
  {
    key: 'career',
    emoji: '💼',
    iconName: 'Briefcase',
    color: '#FFB454',
    trName: 'Kariyer',
    enName: 'Career',
    trTagline: 'İş arama, başvurular ve profesyonel gelişim.',
    enTagline: 'Job search, applications, and career growth.',
    trCapabilities: [
      'İş başvurularını ve süreç aşamalarını takip edebilirsin.',
      'Mülakat tarihlerini takviminle senkronize edebilirsin.',
      'CV, portföy ve teknik hazırlık görevlerini planlayabilirsin.',
      'Kariyer hedeflerini adım adım izleyebilirsin.',
    ],
    enCapabilities: [
      'Track job applications and interview stages.',
      'Sync interview dates directly with your calendar.',
      'Plan CV, portfolio, and interview prep tasks.',
      'Monitor your career milestones step by step.',
    ],
    tools: [
      {
        key: 'applications',
        trLabel: 'Başvuru Takibi',
        enLabel: 'Application Tracker',
        trDesc: 'Başvurulan şirketler ve aşama durumu',
        enDesc: 'Companies applied to and stage status',
        defaultEnabled: true,
      },
      {
        key: 'interviews',
        trLabel: 'Mülakat Hazırlığı',
        enLabel: 'Interview Prep',
        trDesc: 'Mülakat notları ve soru listeleri',
        enDesc: 'Interview notes and prep checklists',
      },
      {
        key: 'portfolio',
        trLabel: 'CV & Portföy',
        enLabel: 'CV & Portfolio',
        trDesc: 'Özgeçmiş ve proje güncellemeleri',
        enDesc: 'Resume and project showcase milestones',
      },
    ],
  },
  {
    key: 'academic',
    emoji: '🎓',
    iconName: 'GraduationCap',
    color: '#5FD6E8',
    trName: 'Akademik',
    enName: 'Academic',
    trTagline: 'Eğitim ve akademik yaşamını düzenli yönet.',
    enTagline: 'Organize courses, exams, and study plans.',
    trCapabilities: [
      'Derslerini ve haftalık ders programını yönetebilirsin.',
      'Sınav ve ödev teslim tarihlerini takip edebilirsin.',
      'Verimli çalışma blokları oluşturabilirsin.',
      'Akademik hedeflerini ve dönem ilerlemeni izleyebilirsin.',
    ],
    enCapabilities: [
      'Manage your courses and weekly class schedule.',
      'Track exam dates and assignment deadlines.',
      'Build focused study plans.',
      'Track semester and academic goals.',
    ],
    tools: [
      {
        key: 'exams',
        trLabel: 'Sınav & Ödev Takvimi',
        enLabel: 'Exams & Deadlines',
        trDesc: 'Yaklaşan sınav ve teslim tarihleri',
        enDesc: 'Upcoming exams and assignment due dates',
        defaultEnabled: true,
      },
      {
        key: 'courses',
        trLabel: 'Ders Programı',
        enLabel: 'Course Schedule',
        trDesc: 'Haftalık ders ve not takibi',
        enDesc: 'Weekly classes and study notes',
      },
    ],
  },
  {
    key: 'learning',
    emoji: '📚',
    iconName: 'BookOpen',
    color: '#C9A6FF',
    trName: 'Öğrenme',
    enName: 'Learning',
    trTagline: 'Dil öğrenme, kitaplar ve yeni beceriler.',
    enTagline: 'Languages, reading, and new skills.',
    trCapabilities: [
      'Dil çalışma ve günlük pratik rutinleri kurabilirsin.',
      'Okuduğun kitapları ve kurs modüllerini takip edebilirsin.',
      'Yeni beceri hedeflerini küçük adımlara bölebilirsin.',
      'Öğrenme serilerini koruyarak istikrar kazanabilirsin.',
    ],
    enCapabilities: [
      'Build daily language and skill practice routines.',
      'Track books and online course progress.',
      'Break new skills into small actionable steps.',
      'Maintain learning streaks for consistency.',
    ],
    tools: [
      {
        key: 'language',
        trLabel: 'Dil Pratiği',
        enLabel: 'Language Practice',
        trDesc: 'Günlük kelime, dinleme ve konuşma rutinleri',
        enDesc: 'Daily vocabulary and speaking practice',
        defaultEnabled: true,
      },
      {
        key: 'reading',
        trLabel: 'Kitap & Kurs Listesi',
        enLabel: 'Reading & Courses',
        trDesc: 'Devam eden kitap ve eğitim takibi',
        enDesc: 'Ongoing books and courses tracker',
      },
    ],
  },
  {
    key: 'health',
    emoji: '❤️',
    iconName: 'HeartPulse',
    color: '#FF8FA3',
    trName: 'Sağlık & Fitness',
    enName: 'Health & Fitness',
    trTagline: 'Hareket, uyku ve günlük iyi yaşam dengesi.',
    enTagline: 'Movement, sleep, and daily well-being.',
    trCapabilities: [
      'Egzersiz ve yürüyüş alışkanlıklarını takip edebilirsin.',
      'Uyku, su ve dinlenme rutinlerini düzenleyebilirsin.',
      'Haftalık spor hedefleri belirleyip serini koruyabilirsin.',
      'Enerji ritmine göre gününü dengeli planlayabilirsin.',
    ],
    enCapabilities: [
      'Track workout and walking habits.',
      'Maintain sleep, hydration, and rest routines.',
      'Set weekly fitness goals and keep streaks.',
      'Plan your day around your natural energy rhythm.',
    ],
    tools: [
      {
        key: 'workouts',
        trLabel: 'Egzersiz Rutini',
        enLabel: 'Workout Routine',
        trDesc: 'Haftalık spor ve hareket takibi',
        enDesc: 'Weekly exercise and movement tracking',
        defaultEnabled: true,
      },
      {
        key: 'sleep_water',
        trLabel: 'Uyku & Su Takibi',
        enLabel: 'Sleep & Hydration',
        trDesc: 'Günlük temel sağlık alışkanlıkları',
        enDesc: 'Core daily wellness check-ins',
      },
    ],
  },
  {
    key: 'finance',
    emoji: '💰',
    iconName: 'Wallet',
    color: '#7BE3A1',
    trName: 'Finans',
    enName: 'Finance',
    trTagline: 'Bütçe farkındalığı, ödemeler ve birikim hedefleri.',
    enTagline: 'Budget clarity, bills, and savings goals.',
    trCapabilities: [
      'Aylık bütçe ve düzenli ödeme hatırlatıcıları kurabilirsin.',
      'Birikim hedeflerini adım adım izleyebilirsin.',
      'Finansal kararlarını sakin ve sade bir özetle görebilirsin.',
      'Gereksiz harcamaları azaltmak için alışkanlık oluşturabilirsin.',
    ],
    enCapabilities: [
      'Set up bill reminders and monthly budget checks.',
      'Track savings milestones step by step.',
      'Review finances with a calm, clear overview.',
      'Build mindful spending habits.',
    ],
    tools: [
      {
        key: 'bills',
        trLabel: 'Ödeme & Fatura Hatırlatıcı',
        enLabel: 'Bill Reminders',
        trDesc: 'Düzenli ödeme tarihlerini kaçırma',
        enDesc: 'Never miss recurring payment dates',
        defaultEnabled: true,
      },
      {
        key: 'savings',
        trLabel: 'Birikim Hedefleri',
        enLabel: 'Savings Goals',
        trDesc: 'Kısa ve uzun vadeli birikim planı',
        enDesc: 'Short and long-term savings milestones',
      },
    ],
  },
  {
    key: 'social',
    emoji: '👥',
    iconName: 'Users',
    color: '#F5E06B',
    trName: 'Sosyal Yaşam',
    enName: 'Social Life',
    trTagline: 'Sevdiklerin, etkinlikler ve anlamlı ilişkiler.',
    enTagline: 'Relationships, events, and meaningful time.',
    trCapabilities: [
      'Özel günleri, buluşmaları ve etkinlikleri planlayabilirsin.',
      'Aile ve arkadaşlarınla düzenli iletişim alışkanlığı kurabilirsin.',
      'Sosyal etkinlikleri iş/okul yoğunluğuyla dengeleyebilirsin.',
      'Topluluk ve networking hedeflerini takip edebilirsin.',
    ],
    enCapabilities: [
      'Plan meetups, events, and special occasions.',
      'Keep regular touchpoints with family and friends.',
      'Balance social life with work and study.',
      'Track community and networking goals.',
    ],
    tools: [
      {
        key: 'events',
        trLabel: 'Buluşma & Etkinlikler',
        enLabel: 'Meetups & Events',
        trDesc: 'Sosyal takvim ve özel gün hatırlatıcıları',
        enDesc: 'Social calendar and important dates',
        defaultEnabled: true,
      },
    ],
  },
  {
    key: 'personal',
    emoji: '🧭',
    iconName: 'Compass',
    color: '#8FA2FF',
    trName: 'Kişisel Düzen',
    enName: 'Personal',
    trTagline: 'Günlük yaşam işleri, zihin berraklığı ve rutinler.',
    enTagline: 'Daily life errands, clarity, and personal routines.',
    trCapabilities: [
      'Günlük kişisel görevlerini tek yerde toplayabilirsin.',
      'Haftalık gözden geçirme ve planlama ritmi kurabilirsin.',
      'Kendine ayırdığın zamanı ve hobilerini koruyabilirsin.',
      'Kişisel hedeflerini diğer alanlarla dengede tutabilirsin.',
    ],
    enCapabilities: [
      'Keep daily personal tasks organized in one place.',
      'Build a weekly review and planning rhythm.',
      'Protect personal time and hobbies.',
      'Balance personal goals alongside other spaces.',
    ],
    tools: [
      {
        key: 'weekly_review',
        trLabel: 'Haftalık Değerlendirme',
        enLabel: 'Weekly Review',
        trDesc: 'Hafta sonu 15 dakikalık yansıtma rutini',
        enDesc: '15-minute weekend reflection routine',
        defaultEnabled: true,
      },
    ],
  },
];

export function getLifeSpaceByKey(key: string): LifeSpaceDefinition | undefined {
  return LIFE_SPACES_CATALOG.find((s) => s.key === key);
}

export function getSpaceLabel(key: string, language: 'tr' | 'en'): string {
  if (key === 'ai') return 'LifeOS AI';
  const space = getLifeSpaceByKey(key);
  if (!space) {
    return key ? key.charAt(0).toUpperCase() + key.slice(1) : '';
  }
  return language === 'tr' ? space.trName : space.enName;
}
