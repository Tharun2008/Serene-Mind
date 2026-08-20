import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';

interface ResourceContent {
  id: string;
  category: string;
  titleEn: string;
  titleHi: string;
  type: 'article' | 'video' | 'audio';
  readTimeEn: string;
  readTimeHi: string;
  summaryEn: string;
  summaryHi: string;
  url: string;
}

const RESOURCES: ResourceContent[] = [
  {
    id: 'res1',
    category: 'Anxiety Relief',
    titleEn: 'Understanding and Defeating Panic Attacks',
    titleHi: 'घबराहट के हमलों को समझना और उन पर विजय पाना',
    type: 'article',
    readTimeEn: '5 min read',
    readTimeHi: '5 मिनट पठन',
    summaryEn: 'Learn the biological mechanics of panic attacks, how adrenaline affects your body, and scientific grounding strategies to shut down an attack in under 2 minutes.',
    summaryHi: 'घबराहट के हमलों के पीछे की जैविक प्रक्रिया को समझें और जानें कैसे वैज्ञानिक तकनीकों के द्वारा 2 मिनट के भीतर शांत हुआ जा सकता है।',
    url: '#'
  },
  {
    id: 'res2',
    category: 'Sleep Reset',
    titleEn: 'Circadian Rhythms: Resetting Your Biological Clock',
    titleHi: 'सर्कैडियन रिदम: अपनी जैविक घड़ी को कैसे ठीक करें',
    type: 'video',
    readTimeEn: '12 min video',
    readTimeHi: '12 मिनट वीडियो',
    summaryEn: 'A short guide explaining how blue light, late-night workouts, and irregular hostel meals disrupt sleep, and a plan to fix it.',
    summaryHi: 'नीली रोशनी (मोबाइल स्क्रीन), देर रात कसरत और अनियमित भोजन किस प्रकार आपकी नींद को बिगाड़ते हैं और इसे कैसे सुधारें।',
    url: '#'
  },
  {
    id: 'res3',
    category: 'Exam Stress',
    titleEn: 'Cognitive Offloading: Staying Calm Under Pressure',
    titleHi: 'कॉग्निटिव ऑफलोडिंग: परीक्षा के दबाव में शांत रहें',
    type: 'article',
    readTimeEn: '4 min read',
    readTimeHi: '4 मिनट पठन',
    summaryEn: 'How journaling and brain-dumping before starting an exam releases cognitive load, leaving your working memory free to retrieve answers.',
    summaryHi: 'परीक्षा शुरू होने से पहले मन के विचारों को लिखने से तनाव कैसे कम होता है और दिमाग में उत्तर खोजने की क्षमता कैसे बढ़ती है।',
    url: '#'
  },
  {
    id: 'res4',
    category: 'Burnout',
    titleEn: 'Mindfulness Practice for College Burnout',
    titleHi: 'कॉलेज बर्नआउट से बचने के लिए माइंडफुलनेस',
    type: 'audio',
    readTimeEn: '10 min guided',
    readTimeHi: '10 मिनट ऑडियो',
    summaryEn: 'A deep muscle relaxation script designed for students feeling overwhelmed by labs, placement stress, and endless deadlines.',
    summaryHi: 'लैब, प्लेसमेंट और लगातार समय सीमाओं (Deadlines) से थके हुए छात्रों के लिए एक विशेष मांसपेशी छूट ध्यान मार्गदर्शन।',
    url: '#'
  }
];

export const ResourceHub: React.FC = () => {
  const { language, sleepResetProgress, toggleSleepResetDay } = useAppContext();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Ambient Sound Generator States
  const [soundPlaying, setSoundPlaying] = useState<string | null>(null);
  const [volume, setVolume] = useState<number>(0.5);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  // Initialize Web Audio Context for generating relaxing ambient noise (Rain/Ocean) synthesizer client-side!
  // This avoids requiring external audio files that might fail to load.
  const startAmbientSynth = (type: string) => {
    stopAmbientSynth();

    // Create audio context
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.connect(ctx.destination);
    gainNodeRef.current = gainNode;

    // Generate White Noise Buffer
    const bufferSize = ctx.sampleRate * 2; // 2 seconds
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    // Low-pass state variables for filtration (shaping sound)
    let lastOut = 0.0;
    
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      
      if (type === 'rain') {
        // Rain is roughly Pink/Brown noise (filter white noise to lower frequencies)
        // Simple first-order filter
        output[i] = (lastOut * 0.95 + white * 0.05);
      } else if (type === 'ocean') {
        // Ocean is filtered noise with LFO (low frequency oscillator) sweeping the gain
        output[i] = (lastOut * 0.98 + white * 0.02);
      } else {
        // Forest wind/rustle (high frequencies with minor variance)
        output[i] = (lastOut * 0.8 + white * 0.2);
      }
      lastOut = output[i];
    }

    // Play buffer in loop
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Add modulation if Ocean (waves swelling)
    if (type === 'ocean') {
      const modulator = ctx.createOscillator();
      modulator.frequency.value = 0.12; // 1 wave every ~8 seconds
      const modulatorGain = ctx.createGain();
      modulatorGain.gain.value = 0.35;
      
      modulator.connect(modulatorGain);
      // Modulate the primary gain node
      modulatorGain.connect(gainNode.gain);
      modulator.start();
    }

    source.connect(gainNode);
    source.start();
    sourceNodeRef.current = source;
    setSoundPlaying(type);
  };

  const stopAmbientSynth = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch (e) {}
      sourceNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setSoundPlaying(null);
  };

  const handleSoundToggle = (type: string) => {
    if (soundPlaying === type) {
      stopAmbientSynth();
    } else {
      startAmbientSynth(type);
    }
  };

  // Adjust volume
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopAmbientSynth();
    };
  }, []);

  const categories = ['All', 'Anxiety Relief', 'Sleep Reset', 'Exam Stress', 'Burnout'];

  const filteredResources = selectedCategory === 'All' 
    ? RESOURCES 
    : RESOURCES.filter(r => r.category === selectedCategory);

  return (
    <div className="view-container">
      {/* View Header */}
      <div className="view-header">
        <h1>{language === 'hi' ? 'स्व-सहायता संसाधन हब' : 'Self-Help Resource Hub'}</h1>
        <p>{language === 'hi' ? 'मानसिक स्वास्थ्य लेख, निर्देशित श्वास तकनीक, और सुकून संगीत' : 'Bilingual guides, cognitive techniques, and relaxing sound generators'}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 1fr', gap: '24px', alignItems: 'flex-start' }}>
        
        {/* Main Content List */}
        <div>
          {/* Category Filter Pills */}
          <div style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '20px'
          }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '20px' }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Resources Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredResources.map(res => (
              <div key={res.id} className="glass" style={{
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                border: '1px solid var(--border-color)',
                display: 'flex',
                gap: '16px',
                alignItems: 'flex-start'
              }}>
                <div style={{ fontSize: '2rem' }}>
                  {res.type === 'video' ? '📺' : res.type === 'audio' ? '🎧' : '📄'}
                </div>
                <div style={{ flexGrow: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>{res.category}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {language === 'hi' ? res.readTimeHi : res.readTimeEn}
                    </span>
                  </div>
                  
                  <h3 style={{ fontSize: '1.15rem', margin: '8px 0' }}>
                    {language === 'hi' ? res.titleHi : res.titleEn}
                  </h3>
                  
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    {language === 'hi' ? res.summaryHi : res.summaryEn}
                  </p>

                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => alert(language === 'hi' ? 'संसाधन खोला जा रहा है... (डेमो मोड)' : 'Opening Resource... (Demo Mode)')}
                  >
                    {res.type === 'video' ? '▶️ Watch Video' : res.type === 'audio' ? '🔊 Listen Guided' : '📖 Read Guide'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Tools Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Ambient Sound Synthesizer */}
          <div className="glass glow-card" style={{ borderRadius: 'var(--radius-md)', padding: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>
              🎧 {language === 'hi' ? 'सुकून संगीत जनरेटर' : 'Ambient Relax Sound'}
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              {language === 'hi' 
                ? 'ध्यान केंद्रित करने या सोने के लिए प्राकृतिक तरंग ध्वनि चलाएं' 
                : 'Synthesized directly in your browser. Perfect for blocking out hostel noise.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              <button 
                className={`btn btn-sm ${soundPlaying === 'rain' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleSoundToggle('rain')}
                style={{ justifyContent: 'flex-start' }}
              >
                🌧️ {soundPlaying === 'rain' ? 'Stop Rain Sound' : 'Play Soft Rain'}
              </button>
              <button 
                className={`btn btn-sm ${soundPlaying === 'ocean' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleSoundToggle('ocean')}
                style={{ justifyContent: 'flex-start' }}
              >
                🌊 {soundPlaying === 'ocean' ? 'Stop Ocean Swell' : 'Play Ocean Waves'}
              </button>
              <button 
                className={`btn btn-sm ${soundPlaying === 'wind' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleSoundToggle('wind')}
                style={{ justifyContent: 'flex-start' }}
              >
                🌲 {soundPlaying === 'wind' ? 'Stop Forest Breeze' : 'Play Forest Wind'}
              </button>
            </div>

            {soundPlaying && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem' }}>
                  <span>Volume</span>
                  <span>{Math.round(volume * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.05" 
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
                />
              </div>
            )}
          </div>

          {/* 7-Day Sleep Program */}
          <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>
              😴 {language === 'hi' ? '7-दिवसीय स्लीप रीसेट' : '7-Day Sleep Reset'}
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              {language === 'hi' 
                ? 'नियमित चक्र स्थापित करने के लिए प्रतिदिन सोने की आदतों को पूरा करें।' 
                : 'Build consistent sleep hygiene. Track your weekly milestones.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[1, 2, 3, 4, 5, 6, 7].map(day => {
                const isCompleted = sleepResetProgress.includes(day);
                return (
                  <div 
                    key={day} 
                    onClick={() => toggleSleepResetDay(day)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: isCompleted ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${isCompleted ? 'rgba(16, 185, 129, 0.2)' : 'var(--border-color)'}`,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                      Day {day}: {day === 1 ? 'Early Bedtime' : day === 2 ? 'No Screen 30m' : day === 3 ? 'Deep Breathing' : day === 4 ? 'No Caffeine' : day === 5 ? 'Dark Room Setup' : day === 6 ? 'Read a Book' : '7h Rest'}
                    </span>
                    <span style={{ fontSize: '1rem' }}>
                      {isCompleted ? '✅' : '⬜'}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <div style={{
              marginTop: '16px',
              borderTop: '1px solid rgba(255,255,255,0.05)',
              paddingTop: '12px',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Progress:{' '}
                <strong>
                  {Math.round((sleepResetProgress.length / 7) * 100)}% Complete
                </strong>
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
