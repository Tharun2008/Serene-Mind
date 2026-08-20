import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Counsellor {
  id: string;
  name: string;
  role: string;
  avatar: string;
  specialties: string[];
  languages: string[];
  slots: string[];
  rating: number;
  bio: string;
}

export interface Appointment {
  id: string;
  counsellorId: string;
  date: string;
  slot: string;
  anonymous: boolean;
  bookingCode: string;
  studentName?: string;
  status: 'active' | 'cancelled';
}

export interface ForumPost {
  id: string;
  category: string;
  title: string;
  content: string;
  anonymousName: string;
  date: string;
  reports: number;
  flagged?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'system';
  text: string;
  timestamp: string;
  isCrisis?: boolean;
  intent?: string;
  options?: string[];
}

export interface AnalyticsTrend {
  week: string;
  stressLevel: number; // 0-100
  crisisCount: number;
  examStressCount: number;
  sleepIssueCount: number;
  chatVolume: number;
}

export type ViewType = 'home' | 'chat' | 'booking' | 'resources' | 'forum' | 'admin';

interface AppContextType {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
  isAnonymous: boolean;
  setAnonymous: (val: boolean) => void;
  
  // Chat
  chatHistory: ChatMessage[];
  sendChatMessage: (text: string) => void;
  resetChat: () => void;
  
  // Bookings
  counsellors: Counsellor[];
  appointments: Appointment[];
  bookAppointment: (counsellorId: string, date: string, slot: string, anonymous: boolean, name?: string) => string;
  cancelAppointment: (id: string) => void;
  
  // Forum
  forumPosts: ForumPost[];
  addForumPost: (category: string, title: string, content: string) => { success: boolean; error?: string };
  reportPost: (id: string) => void;
  
  // Resources
  sleepResetProgress: number[]; // Day numbers (1-7)
  toggleSleepResetDay: (day: number) => void;
  
  // Admin & Counsellor Auth
  isAdminLoggedIn: boolean;
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
  isCounsellorLoggedIn: boolean;
  loginCounsellor: (password: string) => boolean;
  logoutCounsellor: () => void;
  
  // Analytics
  trendsData: AnalyticsTrend[];
  selectedCohort: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_COUNSELLORS: Counsellor[] = [
  {
    id: 'c1',
    name: 'Dr. Ananya Sharma',
    role: 'Chief Clinical Psychologist',
    avatar: '👩‍⚕️',
    specialties: ['Anxiety Relief', 'Severe Depression', 'Crisis Intervention'],
    languages: ['English', 'Hindi', 'Punjabi'],
    slots: ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'],
    rating: 4.9,
    bio: 'Over 12 years of experience helping young adults navigate trauma, grief, and chronic anxiety. Dedicated to providing safe spaces.'
  },
  {
    id: 'c2',
    name: 'Prof. Rajeev Verma',
    role: 'Academic & Career Counsellor',
    avatar: '👨‍🏫',
    specialties: ['Academic Burnout', 'Exam Stress', 'Career Direction'],
    languages: ['English', 'Hindi'],
    slots: ['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM'],
    rating: 4.8,
    bio: 'Specialist in student psychology. Focuses on resolving performance anxiety, time management, and imposter syndrome.'
  },
  {
    id: 'c3',
    name: 'Ms. Sarah D\'Souza',
    role: 'Wellness & Relationship Coach',
    avatar: '🧘‍♀️',
    specialties: ['Sleep Hygiene', 'Relationship Issues', 'Self-Esteem'],
    languages: ['English', 'Konkani', 'Hindi'],
    slots: ['08:00 AM', '11:30 AM', '01:30 PM', '04:30 PM'],
    rating: 4.7,
    bio: 'Certified mindfulness expert. Combines cognitive behavioral coaching with meditation techniques to restore balance.'
  },
  {
    id: 'c4',
    name: 'Mr. Amit Patel',
    role: 'Student Support Counsellor',
    avatar: '🧑‍💼',
    specialties: ['Homesickness', 'Social Adjustment', 'Peer Conflict'],
    languages: ['English', 'Hindi', 'Gujarati'],
    slots: ['09:30 AM', '01:00 PM', '02:30 PM', '06:00 PM'],
    rating: 4.8,
    bio: 'Dedicated to helping campus newcomers adapt to hostel life, manage roommate issues, and build meaningful networks.'
  }
];

const INITIAL_POSTS: ForumPost[] = [
  {
    id: 'p1',
    category: 'Homesickness',
    title: 'First month in hostel and crying every night',
    content: 'I moved from a small town in UP to this huge campus. Everything is so loud, and everyone seems to know English so well. I feel completely left out. Missing my family food and room. How do people cope?',
    anonymousName: 'SolitaryStar81',
    date: '2026-08-15',
    reports: 0
  },
  {
    id: 'p2',
    category: 'Exam Stress',
    title: 'Terrified of failing the upcoming math end-sem',
    content: 'I have studied day and night but my mind blanks out during tests. The stakes are so high because of my education loan. Can anyone share tips on how to handle test anxiety? The exam is in 5 days.',
    anonymousName: 'QuietLearner05',
    date: '2026-08-16',
    reports: 0
  },
  {
    id: 'p3',
    category: 'General Venting',
    title: 'Is it normal to feel burnt out in semester 3?',
    content: 'We have back-to-back labs, club activities, assignments, and placement prep. I sleep 4 hours a night. I don\'t even find joy in gaming anymore. I just want to pause everything for a week.',
    anonymousName: 'DrowsyPanda22',
    date: '2026-08-17',
    reports: 0
  }
];

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'die', 'end it', 'self harm', 'hurt myself', 'ending my life', 
  'jump off', 'hang myself', 'no point living', 'poison', 'kill me', 'cut my wrist', 'better off dead'
];

export const AppContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setView] = useState<ViewType>('home');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [isAnonymous, setAnonymous] = useState<boolean>(true);
  
  // Administrative and Counselor Session Simulation
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [isCounsellorLoggedIn, setIsCounsellorLoggedIn] = useState<boolean>(false);
  const [selectedCohort] = useState<string>('All Students');

  // Load from localStorage or defaults
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('sih_chat_history');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'welcome',
        sender: 'ai',
        text: 'Hello. I am your stigma-free mental health support assistant. I am here to listen, guide you through relaxation, or help you book support. Everything you say to me is confidential. How are you feeling today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        options: ['Feeling anxious', 'Overwhelmed by studies', 'Trouble sleeping', 'Just need to vent']
      }
    ];
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('sih_appointments');
    return saved ? JSON.parse(saved) : [];
  });

  const [forumPosts, setForumPosts] = useState<ForumPost[]>(() => {
    const saved = localStorage.getItem('sih_forum_posts');
    return saved ? JSON.parse(saved) : INITIAL_POSTS;
  });

  const [sleepResetProgress, setSleepResetProgress] = useState<number[]>(() => {
    const saved = localStorage.getItem('sih_sleep_progress');
    return saved ? JSON.parse(saved) : [];
  });

  // Keep localStorage updated
  useEffect(() => {
    localStorage.setItem('sih_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem('sih_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('sih_forum_posts', JSON.stringify(forumPosts));
  }, [forumPosts]);

  useEffect(() => {
    localStorage.setItem('sih_sleep_progress', JSON.stringify(sleepResetProgress));
  }, [sleepResetProgress]);

  // Auth Simulation
  const loginAdmin = (password: string): boolean => {
    if (password === 'admin123') {
      setIsAdminLoggedIn(true);
      setIsCounsellorLoggedIn(false);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
  };

  const loginCounsellor = (password: string): boolean => {
    if (password === 'counsellor123') {
      setIsCounsellorLoggedIn(true);
      setIsAdminLoggedIn(false);
      return true;
    }
    return false;
  };

  const logoutCounsellor = () => {
    setIsCounsellorLoggedIn(false);
  };

  // Helper: Intent classifier
  const classifyIntent = (text: string): { intent: string; isCrisis: boolean } => {
    const lowerText = text.toLowerCase();
    
    // Check Crisis first (priority)
    const matchesCrisis = CRISIS_KEYWORDS.some(kw => lowerText.includes(kw));
    if (matchesCrisis) {
      return { intent: 'crisis', isCrisis: true };
    }
    
    // Academic Stress
    if (lowerText.includes('exam') || lowerText.includes('fail') || lowerText.includes('test') || 
        lowerText.includes('study') || lowerText.includes('grade') || lowerText.includes('placement') ||
        lowerText.includes('cgpa') || lowerText.includes('backlog')) {
      return { intent: 'academic', isCrisis: false };
    }

    // Sleep
    if (lowerText.includes('sleep') || lowerText.includes('insomnia') || lowerText.includes('awake') || 
        lowerText.includes('tired') || lowerText.includes('nightmare') || lowerText.includes('exhausted')) {
      return { intent: 'sleep', isCrisis: false };
    }

    // Anxiety / Panic
    if (lowerText.includes('anxious') || lowerText.includes('panic') || lowerText.includes('worry') || 
        lowerText.includes('fear') || lowerText.includes('scared') || lowerText.includes('breath') ||
        lowerText.includes('heart beat')) {
      return { intent: 'anxiety', isCrisis: false };
    }

    // Homesickness
    if (lowerText.includes('home') || lowerText.includes('hostel') || lowerText.includes('lonely') || 
        lowerText.includes('miss') || lowerText.includes('parents') || lowerText.includes('isolate')) {
      return { intent: 'homesickness', isCrisis: false };
    }

    return { intent: 'general', isCrisis: false };
  };

  // Chat Responses Dictionary
  const getBotResponse = (intent: string, language: 'en' | 'hi'): { text: string; options?: string[] } => {
    if (language === 'hi') {
      switch (intent) {
        case 'crisis':
          return {
            text: '🚨 आपातकालीन संकट चेतावनी: ऐसा लगता है कि आप बहुत गहरे दर्द से गुजर रहे हैं। कृपया जानें कि आप अकेले नहीं हैं और यहाँ तुरंत मदद उपलब्ध है। नीचे दिए गए हेल्पलाइन नंबरों पर संपर्क करें या तत्काल कॉन्सिलर से बात करें।'
          };
        case 'academic':
          return {
            text: 'मुझे पता है कि परीक्षा और करियर का तनाव बहुत भारी हो सकता है। यह महसूस करना पूरी तरह से सामान्य है। क्या हम 2 मिनट का सांस लेने का अभ्यास (Box Breathing) करें, या आप उपलब्ध काउंसलर से बात करना चाहेंगे?',
            options: ['सांस लेने का अभ्यास शुरू करें', 'काउंसलर स्लॉट देखें', 'तनाव कम करने के टिप्स']
          };
        case 'sleep':
          return {
            text: 'नींद की कमी हमारी मानसिक सेहत पर बहुत बुरा असर डालती है। तनाव के कारण ऐसा होना आम है। हमारे पास एक "7-दिवसीय स्लीप रीसेट" कार्यक्रम और सुकून देने वाली ध्वनियां हैं। क्या आप उन्हें देखना चाहेंगे?',
            options: ['स्लीप रीसेट कार्यक्रम', 'सुकून संगीत सुनें', 'कुछ और बात करें']
          };
        case 'anxiety':
          return {
            text: 'चिंता होने पर शरीर में घबराहट और सांस फूलना महसूस हो सकता है। कृपया एक जगह बैठें, थोड़ा पानी पिएं। चलिए साथ मिलकर 4-7-8 सांस लेने का अभ्यास करते हैं। मैं आपके साथ हूँ।',
            options: ['सांस लेने का व्यायाम', 'काउंसलर बुक करें', 'चिंता दूर करने के तरीके']
          };
        case 'homesickness':
          return {
            text: 'घर से दूर नए माहौल में ढलना आसान नहीं होता। कई छात्र इस अकेलेपन से गुजरते हैं। हमारे फोरम में एक "Homesickness" रूम है जहाँ आप दूसरों से बिना पहचान बताए बात कर सकते हैं।',
            options: ['फोरम में जाएं', 'काउंसलर से मिलें', 'मन बहलाने की तकनीक']
          };
        default:
          return {
            text: 'मैं सुन रहा हूँ। कृपया मुझे और बताएं। मानसिक स्वास्थ्य एक सफर है, और छोटे कदम भी मायने रखते हैं। आप क्या करना चाहेंगे?',
            options: ['रिलैक्सेशन टूल्स', 'काउंसलर से बात करें', 'फोरम पोस्ट पढ़ें']
          };
      }
    } else {
      switch (intent) {
        case 'crisis':
          return {
            text: '🚨 Emergency Crisis Warning: It sounds like you are carrying an incredibly heavy burden. Please know that you are not alone, and help is available right now. We strongly encourage you to speak to a professional immediately using the helpline numbers below, or tap the button to call our campus crisis response team.'
          };
        case 'academic':
          return {
            text: 'Academic pressure and exam burnout can feel incredibly overwhelming, especially when you are balancing placements and grades. Take a slow breath. Your worth is not defined by an exam score. Would you like to try a short breathing exercise to center yourself, or browse free counselling slots?',
            options: ['Start Breathing Exercise', 'Browse Counsellors', 'Read Stress Articles']
          };
        case 'sleep':
          return {
            text: 'Getting quality sleep is vital for mental recovery. Stress and late-night screen time often trigger insomnia. I can guide you to our "7-day Sleep Reset Program" or play ambient white noise directly in our Resource Hub.',
            options: ['View Sleep Reset Program', 'Listen to Ambient Sounds', 'Coping tips for insomnia']
          };
        case 'anxiety':
          return {
            text: 'I hear you. Anxiety can make your chest feel tight and your thoughts spin out of control. Let\'s do a quick anchoring exercise: Name 3 things you can see, 2 things you can touch, and 1 sound you can hear. How does that feel?',
            options: ['Box Breathing Widget', 'Book Counselling Session', 'Read Anxiety Resources']
          };
        case 'homesickness':
          return {
            text: 'Adjusting to hostel life, roommate dynamics, and being away from your family is a major transition. It is completely okay to feel lonely. Many students feel this exact same way. Our Peer Support forum has dedicated rooms for Homesickness.',
            options: ['Go to Peer Forum', 'Book a Friendly Chat', 'Self-soothing activities']
          };
        default:
          return {
            text: 'Thank you for sharing that with me. I am here to support you without judgment. Would you like to explore self-help resources, browse campus counselors, or vent about what is on your mind?',
            options: ['Explore Resource Hub', 'Book Appointment', 'Go to Peer Support']
          };
      }
    }
  };

  const sendChatMessage = (text: string) => {
    if (!text.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text,
      timestamp
    };

    const { intent, isCrisis } = classifyIntent(text);
    userMsg.intent = intent;
    userMsg.isCrisis = isCrisis;

    setChatHistory(prev => [...prev, userMsg]);

    // Simulate AI thinking and response
    setTimeout(() => {
      const responseDetails = getBotResponse(intent, language);
      const aiMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'ai',
        text: responseDetails.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isCrisis,
        options: responseDetails.options
      };

      setChatHistory(prev => [...prev, aiMsg]);

      // If crisis, log an anonymous macro event for admin stats
      if (isCrisis) {
        logMacroEvent('crisis');
      } else if (intent !== 'general') {
        logMacroEvent(intent);
      }
    }, 800);
  };

  const resetChat = () => {
    setChatHistory([
      {
        id: 'welcome',
        sender: 'ai',
        text: language === 'hi' 
          ? 'नमस्ते। मैं आपका कलंक-मुक्त मानसिक स्वास्थ्य सहायता सहायक हूँ। मैं यहाँ आपकी बात सुनने, विश्राम करने में आपका मार्गदर्शन करने, या सहायता बुक करने में मदद करने के लिए हूँ। आप मुझसे जो भी कहते हैं वह पूरी तरह से गोपनीय रहता है। आज आप कैसा महसूस कर रहे हैं?' 
          : 'Hello. I am your stigma-free mental health support assistant. I am here to listen, guide you through relaxation, or help you book support. Everything you say to me is confidential. How are you feeling today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        options: language === 'hi' 
          ? ['चिंता महसूस हो रही है', 'पढ़ाई से तनाव', 'नींद में समस्या', 'बस मन हल्का करना है']
          : ['Feeling anxious', 'Overwhelmed by studies', 'Trouble sleeping', 'Just need to vent']
      }
    ]);
  };

  // Log aggregate trends locally for admin simulation
  const logMacroEvent = (type: string) => {
    const savedTrends = localStorage.getItem('sih_admin_trends');
    let trends: AnalyticsTrend[] = savedTrends ? JSON.parse(savedTrends) : MOCK_TRENDS_DATA;
    
    // Add count to the last week (current week)
    const currentWeekData = { ...trends[trends.length - 1] };
    currentWeekData.chatVolume += 1;
    
    if (type === 'crisis') currentWeekData.crisisCount += 1;
    if (type === 'academic') currentWeekData.examStressCount += 1;
    if (type === 'sleep') currentWeekData.sleepIssueCount += 1;
    if (type === 'anxiety') currentWeekData.stressLevel = Math.min(100, currentWeekData.stressLevel + 1);

    trends[trends.length - 1] = currentWeekData;
    localStorage.setItem('sih_admin_trends', JSON.stringify(trends));
  };

  // Appointment Booking
  const bookAppointment = (
    counsellorId: string,
    date: string,
    slot: string,
    anonymous: boolean,
    name?: string
  ): string => {
    const bookingCode = `MIND-${Math.floor(100 + Math.random() * 900)}-${anonymous ? 'ANON' : 'CONF'}`;
    const newAppointment: Appointment = {
      id: Math.random().toString(),
      counsellorId,
      date,
      slot,
      anonymous,
      bookingCode,
      studentName: anonymous ? undefined : (name || 'Anonymous Student'),
      status: 'active'
    };

    setAppointments(prev => [newAppointment, ...prev]);

    // Book slot on counsellor
    logMacroEvent('booking');
    return bookingCode;
  };

  const cancelAppointment = (id: string) => {
    setAppointments(prev => prev.map(app => app.id === id ? { ...app, status: 'cancelled' as const } : app));
  };

  // Peer Forum
  const addForumPost = (category: string, title: string, content: string): { success: boolean; error?: string } => {
    const { isCrisis } = classifyIntent(title + ' ' + content);
    
    if (isCrisis) {
      return { 
        success: false, 
        error: 'Crisis detected. Please use the crisis chat instead of posting on the forum. Help is available immediately.' 
      };
    }

    const animalAdjectives = ['Calm', 'Silent', 'Mindful', 'Gentle', 'Wise', 'Peaceful', 'Brave'];
    const animals = ['Panda', 'River', 'Star', 'Lotus', 'Koala', 'Breeze', 'Forest', 'Deer'];
    const anonName = `${animalAdjectives[Math.floor(Math.random() * animalAdjectives.length)]}${animals[Math.floor(Math.random() * animals.length)]}${Math.floor(10 + Math.random() * 90)}`;

    const newPost: ForumPost = {
      id: Math.random().toString(),
      category,
      title,
      content,
      anonymousName: anonName,
      date: new Date().toISOString().split('T')[0],
      reports: 0
    };

    setForumPosts(prev => [newPost, ...prev]);
    return { success: true };
  };

  const reportPost = (id: string) => {
    setForumPosts(prev => prev.map(post => {
      if (post.id === id) {
        const updated = { ...post, reports: post.reports + 1 };
        // If reported more than twice, flag it so admins see it
        if (updated.reports >= 2) {
          updated.flagged = true;
        }
        return updated;
      }
      return post;
    }));
  };

  // Resources Sleep program tracking
  const toggleSleepResetDay = (day: number) => {
    setSleepResetProgress(prev => {
      if (prev.includes(day)) {
        return prev.filter(d => d !== day);
      } else {
        return [...prev, day].sort();
      }
    });
  };

  // Mock trends data
  const MOCK_TRENDS_DATA: AnalyticsTrend[] = [
    { week: 'Week 28', stressLevel: 42, crisisCount: 1, examStressCount: 12, sleepIssueCount: 22, chatVolume: 120 },
    { week: 'Week 29', stressLevel: 45, crisisCount: 0, examStressCount: 15, sleepIssueCount: 20, chatVolume: 135 },
    { week: 'Week 30', stressLevel: 49, crisisCount: 2, examStressCount: 19, sleepIssueCount: 26, chatVolume: 148 },
    { week: 'Week 31', stressLevel: 58, crisisCount: 4, examStressCount: 31, sleepIssueCount: 35, chatVolume: 192 },
    { week: 'Week 32', stressLevel: 72, crisisCount: 5, examStressCount: 54, sleepIssueCount: 48, chatVolume: 264 }, // Exam week spike
    { week: 'Week 33 (Current)', stressLevel: 62, crisisCount: 2, examStressCount: 28, sleepIssueCount: 39, chatVolume: 180 }
  ];

  const [trendsData] = useState<AnalyticsTrend[]>(() => {
    const saved = localStorage.getItem('sih_admin_trends');
    return saved ? JSON.parse(saved) : MOCK_TRENDS_DATA;
  });

  return (
    <AppContext.Provider value={{
      currentView,
      setView,
      language,
      setLanguage,
      isAnonymous,
      setAnonymous,
      
      chatHistory,
      sendChatMessage,
      resetChat,
      
      counsellors: INITIAL_COUNSELLORS,
      appointments,
      bookAppointment,
      cancelAppointment,
      
      forumPosts,
      addForumPost,
      reportPost,
      
      sleepResetProgress,
      toggleSleepResetDay,
      
      isAdminLoggedIn,
      loginAdmin,
      logoutAdmin,
      isCounsellorLoggedIn,
      loginCounsellor,
      logoutCounsellor,
      
      trendsData,
      selectedCohort
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppContextProvider');
  return context;
};
