import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export const HomeView: React.FC = () => {
  const { setView, language } = useAppContext();
  
  // Self-Assessment quiz state
  const [quizStep, setQuizStep] = useState(0); // 0: intro, 1: Q1, 2: Q2, 3: Q3, 4: Q4, 5: result
  const [answers, setAnswers] = useState<number[]>([]);
  
  const questionsEn = [
    { text: 'How often have you been bothered by feeling nervous, anxious, or on edge over the last 2 weeks?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
    { text: 'How often have you been bothered by trouble relaxing or sitting still?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
    { text: 'How often have you felt little interest or pleasure in doing things?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] },
    { text: 'How often have you felt down, depressed, or hopeless?', options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'] }
  ];

  const questionsHi = [
    { text: 'पिछले २ हफ़्तों में आप कितनी बार घबराहट, चिंता या बेचैनी से परेशान रहे हैं?', options: ['बिल्कुल नहीं', 'कई दिन', 'आधे से अधिक दिन', 'लगभग हर दिन'] },
    { text: 'पिछले २ हफ़्तों में आपको आराम करने या शांत बैठने में कितनी बार परेशानी हुई है?', options: ['बिल्कुल नहीं', 'कई दिन', 'आधे से अधिक दिन', 'लगभग हर दिन'] },
    { text: 'चीजों को करने में कितनी बार आपकी रुचि या खुशी कम रही है?', options: ['बिल्कुल नहीं', 'कई दिन', 'आधे से अधिक दिन', 'लगभग हर दिन'] },
    { text: 'आप कितनी बार उदास, हताश या निराश महसूस कर चुके हैं?', options: ['बिल्कुल नहीं', 'कई दिन', 'आधे से अधिक दिन', 'लगभग हर दिन'] }
  ];

  const questions = language === 'hi' ? questionsHi : questionsEn;

  const handleAnswerSelect = (score: number) => {
    const nextAnswers = [...answers, score];
    setAnswers(nextAnswers);
    
    if (quizStep < questions.length) {
      setQuizStep(quizStep + 1);
    }
  };

  const resetQuiz = () => {
    setAnswers([]);
    setQuizStep(0);
  };

  const getQuizResult = () => {
    const totalScore = answers.reduce((a, b) => a + b, 0);
    
    if (totalScore <= 3) {
      return {
        level: language === 'hi' ? 'सामान्य मानसिक स्वास्थ्य' : 'Healthy / Mild Stress',
        color: 'var(--accent-secondary)',
        emoji: '🌱',
        text: language === 'hi'
          ? 'आप मानसिक रूप से संतुलित स्थिति में दिख रहे हैं। कभी-कभार तनाव होना सामान्य है। स्व-सहायता संसाधनों को एक्सप्लोर करें।'
          : 'You are showing healthy resilience. Minor fluctuations are normal. Check out our self-help resource guides to maintain balance.',
        actionView: 'resources',
        actionLabel: language === 'hi' ? 'संसाधन हब खोलें' : 'Go to Resource Hub'
      };
    } else if (totalScore <= 7) {
      return {
        level: language === 'hi' ? 'मध्यम तनाव / चिंता' : 'Moderate Anxiety / Stress',
        color: 'var(--accent-warning)',
        emoji: '🧘‍♀️',
        text: language === 'hi'
          ? 'आपको मध्यम स्तर की चिंता या तनाव हो सकता है। हमारे अनाम AI सहायक से बात करना या रिलैक्सेशन व्यायाम करना मददगार हो सकता है।'
          : 'You may be experiencing moderate anxiety or academic stress. Conversing with our AI assistant or trying breathing exercises could help.',
        actionView: 'chat',
        actionLabel: language === 'hi' ? 'AI चैट सहायक' : 'Talk to AI Assistant'
      };
    } else {
      return {
        level: language === 'hi' ? 'उच्च तनाव (सपोर्ट की आवश्यकता)' : 'High Stress / Crisis Warning',
        color: 'var(--accent-danger)',
        emoji: '🚨',
        text: language === 'hi'
          ? 'आपके तनाव का स्तर काफी बढ़ा हुआ है। हम दृढ़ता से अनुशंसा करते हैं कि आप हमारे उपलब्ध कैंपस काउंसलर्स के साथ एक पूरी तरह से अनाम सत्र बुक करें।'
          : 'Your stress scores are elevated. We strongly encourage scheduling a confidential support consultation with a campus wellness officer.',
        actionView: 'booking',
        actionLabel: language === 'hi' ? 'काउंसलर से स्लॉट लें' : 'Book Support Session'
      };
    }
  };

  const result = quizStep > questions.length ? getQuizResult() : null;

  return (
    <div className="view-container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      
      {/* Hero Welcome banner */}
      <div className="glass glow-card" style={{
        borderRadius: 'var(--radius-lg)',
        padding: '60px 40px',
        textAlign: 'center',
        border: '1px solid var(--border-color)',
        marginBottom: '20px',
        position: 'relative'
      }}>
        <div style={{
          position: 'absolute',
          top: '-1px', left: '50%', transform: 'translateX(-50%)',
          width: '200px', height: '2px',
          background: 'linear-gradient(90deg, transparent, var(--accent-primary), transparent)'
        }}></div>

        <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '16px' }}>🧠</span>
        <h1 style={{ 
          fontSize: '2.8rem', 
          marginBottom: '16px',
          background: 'linear-gradient(135deg, #fff 40%, #a5b4fc 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          {language === 'hi' ? 'आपका सुरक्षित और अनाम सहायता केंद्र' : 'Your Confidential Mental Health Safe Space'}
        </h1>
        <p style={{ 
          fontSize: '1.2rem', 
          color: 'var(--text-secondary)', 
          maxWidth: '700px', 
          margin: '0 auto 32px' 
        }}>
          {language === 'hi'
            ? 'बिना नाम बताए, कलंक-मुक्त मानसिक स्वास्थ्य सहायता, निर्देशित श्वास अभ्यास, फोरम और डॉक्टर परामर्श तक पहुँच प्राप्त करें।'
            : 'Access anonymous-by-default crisis counseling, structured booking, peer support rooms, and browser-synthesized relaxation tools. Compliant with privacy regulations.'}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => setView('chat')}>
            💬 {language === 'hi' ? 'AI चैट शुरू करें' : 'Start AI Chat First-Aid'}
          </button>
          <button className="btn btn-secondary" onClick={() => setView('booking')}>
            📅 {language === 'hi' ? 'अपॉइंटमेंट बुक करें' : 'Browse Counselor Slots'}
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Quiz + Navigation Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'stretch' }}>
        
        {/* Interactive Self-Assessment Quiz */}
        <div className="glass" style={{
          borderRadius: 'var(--radius-md)',
          padding: '30px',
          border: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          minHeight: '350px'
        }}>
          {quizStep === 0 && (
            <div style={{ textAlign: 'center', animation: 'fadeIn 0.3s ease' }}>
              <span style={{ fontSize: '2.5rem' }}>📋</span>
              <h2 style={{ fontSize: '1.4rem', margin: '12px 0 8px' }}>
                {language === 'hi' ? 'शीघ्र मानसिक स्वास्थ्य मूल्यांकन' : 'Quick Stress Self-Assessment'}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                {language === 'hi'
                  ? '४ सरल प्रश्नों के उत्तर दें और जानें कि आपको किस सहायता विकल्प की आवश्यकता है (पूरी तरह से निजी)।'
                  : 'Answer 4 standardized wellness questions to evaluate stress levels and receive custom guidance. Completely anonymous.'}
              </p>
              <button className="btn btn-primary btn-sm" onClick={() => setQuizStep(1)}>
                {language === 'hi' ? 'मूल्यांकन शुरू करें' : 'Start Evaluation'}
              </button>
            </div>
          )}

          {quizStep > 0 && quizStep <= questions.length && (
            <div style={{ animation: 'fadeIn 0.3s ease' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                <span>{language === 'hi' ? `प्रश्न ${quizStep} / ४` : `Question ${quizStep} of 4`}</span>
                <span>{Math.round(((quizStep - 1) / questions.length) * 100)}%</span>
              </div>

              {/* Progress bar */}
              <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginBottom: '20px', overflow: 'hidden' }}>
                <div style={{ width: `${((quizStep - 1) / questions.length) * 100}%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.3s ease' }}></div>
              </div>

              <h3 style={{ fontSize: '1.15rem', marginBottom: '20px', color: '#fff', lineHeight: '1.4' }}>
                {questions[quizStep - 1].text}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {questions[quizStep - 1].options.map((opt, i) => (
                  <button 
                    key={i} 
                    className="btn btn-secondary"
                    onClick={() => handleAnswerSelect(i)}
                    style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '12px 16px', fontSize: '0.9rem' }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {quizStep > questions.length && result && (
            <div style={{ textAlign: 'center', animation: 'fadeIn 0.3s ease' }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: '8px' }}>{result.emoji}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {language === 'hi' ? 'मूल्यांकन परिणाम' : 'Assessment Result'}
              </span>
              <h2 style={{ color: result.color, fontSize: '1.5rem', marginTop: '4px', marginBottom: '12px' }}>
                {result.level}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px' }}>
                {result.text}
              </p>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button className="btn btn-secondary btn-sm" onClick={resetQuiz}>
                  🔄 {language === 'hi' ? 'पुनः जांचें' : 'Retake'}
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => setView(result.actionView as any)}>
                  {result.actionLabel}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Feature Cards Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Box Breathing Quick Card */}
          <div className="glass glow-card" style={{
            borderRadius: 'var(--radius-md)', padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', cursor: 'pointer'
          }} onClick={() => setView('chat')}>
            <span style={{ fontSize: '2rem' }}>🧘‍♀️</span>
            <div>
              <h3 style={{ fontSize: '1.05rem', margin: 0 }}>
                {language === 'hi' ? 'बॉक्स ब्रीदिंग व्यायाम' : 'Relaxing Breathing Exercises'}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'सांस लेने के अभ्यास से तनाव तुरंत दूर करें' : 'Guided circle scaling exercises to relieve academic anxiety in seconds.'}
              </p>
            </div>
          </div>

          {/* Sound Synth Quick Card */}
          <div className="glass glow-card" style={{
            borderRadius: 'var(--radius-md)', padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', cursor: 'pointer'
          }} onClick={() => setView('resources')}>
            <span style={{ fontSize: '2rem' }}>🌧️</span>
            <div>
              <h3 style={{ fontSize: '1.05rem', margin: 0 }}>
                {language === 'hi' ? 'रिलैक्स ऑडियो जनरेटर' : 'Ambient Noise Synthesizer'}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'पढ़ाई के समय ध्यान केंद्रित करने के लिए ध्वनियां' : 'Listen to white noise waves directly synthesized browser-side.'}
              </p>
            </div>
          </div>

          {/* Peer Forum Quick Card */}
          <div className="glass glow-card" style={{
            borderRadius: 'var(--radius-md)', padding: '20px', display: 'flex', gap: '16px', alignItems: 'center', cursor: 'pointer'
          }} onClick={() => setView('forum')}>
            <span style={{ fontSize: '2rem' }}>👥</span>
            <div>
              <h3 style={{ fontSize: '1.05rem', margin: 0 }}>
                {language === 'hi' ? 'सुरक्षित सहकर्मी कम्युनिटी' : 'Moderated Peer Community'}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {language === 'hi' ? 'साथियों के साथ बिना पहचान बताए बात करें' : 'A supportive, harassment-free forum with crisis auto-interception.'}
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Compliance Stats Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginTop: '12px'
      }}>
        <div className="glass" style={{ padding: '16px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
          <strong style={{ fontSize: '1.1rem', color: 'var(--accent-secondary)', display: 'block' }}>🛡️ Default Anonymous</strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>No forced credentials required</span>
        </div>
        <div className="glass" style={{ padding: '16px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
          <strong style={{ fontSize: '1.1rem', color: 'var(--accent-primary)', display: 'block' }}>🔐 End-to-End Encrypted</strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Local persistence secure sandbox</span>
        </div>
        <div className="glass" style={{ padding: '16px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
          <strong style={{ fontSize: '1.1rem', color: 'var(--accent-warning)', display: 'block' }}>⚖️ DPDP Act 2023 Compliant</strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Aggregated cohort tracking n &ge; 10</span>
        </div>
      </div>

    </div>
  );
};
