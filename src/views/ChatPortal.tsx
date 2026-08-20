import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';

export const ChatPortal: React.FC = () => {
  const { chatHistory, sendChatMessage, resetChat, language, setView } = useAppContext();
  const [inputValue, setInputValue] = useState('');
  const [showBreathingWidget, setShowBreathingWidget] = useState(false);
  const [breathText, setBreathText] = useState('Ready');
  const [breathSec, setBreathSec] = useState(4);
  const breathingTimer = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto Scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Breathing Box logic: 4s inhale, 4s hold, 4s exhale, 4s hold
  useEffect(() => {
    if (showBreathingWidget) {
      let cycle = 0; // 0: inhale, 1: hold, 2: exhale, 3: hold
      let seconds = 4;
      setBreathText(language === 'hi' ? 'सांस लें (Inhale)' : 'Breathe In');
      setBreathSec(4);

      breathingTimer.current = setInterval(() => {
        seconds -= 1;
        if (seconds <= 0) {
          cycle = (cycle + 1) % 4;
          seconds = 4;
          if (cycle === 0) {
            setBreathText(language === 'hi' ? 'सांस लें (Inhale)' : 'Breathe In');
          } else if (cycle === 1) {
            setBreathText(language === 'hi' ? 'सांस रोकें (Hold)' : 'Hold Breath');
          } else if (cycle === 2) {
            setBreathText(language === 'hi' ? 'सांस छोड़ें (Exhale)' : 'Breathe Out');
          } else {
            setBreathText(language === 'hi' ? 'सांस रोकें (Hold)' : 'Hold Breath');
          }
        }
        setBreathSec(seconds);
      }, 1000);
    } else {
      if (breathingTimer.current) clearInterval(breathingTimer.current);
      setBreathText('Ready');
    }

    return () => {
      if (breathingTimer.current) clearInterval(breathingTimer.current);
    };
  }, [showBreathingWidget, language]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    sendChatMessage(inputValue);
    setInputValue('');
  };

  const handleOptionClick = (option: string) => {
    sendChatMessage(option);
    
    // Auto-trigger tools based on button clicks
    if (option.includes('Breathing') || option.includes('सांस')) {
      setShowBreathingWidget(true);
    }
    if (option.includes('Counsellor') || option.includes('काउंसलर') || option.includes('Book')) {
      setView('booking');
    }
    if (option.includes('Resource') || option.includes('संसाधन') || option.includes('Sleep') || option.includes('स्लीप')) {
      setView('resources');
    }
    if (option.includes('Forum') || option.includes('फोरम')) {
      setView('forum');
    }
  };

  const suggestions = language === 'hi' 
    ? [
        { text: 'मुझे पढ़ाई से बहुत तनाव हो रहा है', label: '📖 पढ़ाई तनाव' },
        { text: 'मुझे सोने में परेशानी हो रही है', label: '😴 नींद की समस्या' },
        { text: 'मुझे सांस लेने का अभ्यास करना है', label: '🧘‍♀️ रिलैक्स' },
        { text: 'संकट कालीन हेल्पलाइन नंबर क्या हैं?', label: '🚨 संकट (Crisis)' }
      ]
    : [
        { text: 'I am feeling overwhelmed by exams', label: '📖 Study Burnout' },
        { text: 'I cannot sleep and feel exhausted', label: '😴 Sleep Issues' },
        { text: 'Help me relax and breathe', label: '🧘‍♀️ Anxiety Help' },
        { text: 'Show me helpline numbers', label: '🚨 Crisis Helpline' }
      ];

  const hasCrisis = chatHistory.some(m => m.isCrisis);

  return (
    <div className="view-container">
      {/* Page Header */}
      <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>{language === 'hi' ? 'कलंक-मुक्त AI सहायक' : 'Stigma-Free AI Support'}</h1>
          <p>{language === 'hi' ? 'गोपनीय बातचीत, संकट पहचान, और रिलैक्सेशन टूल्स' : 'Confidential counseling first aid, crisis safety, and guided exercises'}</p>
        </div>
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={resetChat}
          style={{ fontSize: '0.8rem' }}
        >
          🔄 {language === 'hi' ? 'चैट रीसेट करें' : 'Clear Chat'}
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: showBreathingWidget ? '2fr 1fr' : '1fr',
        gap: '20px',
        alignItems: 'stretch',
        transition: 'grid-template-columns 0.3s ease'
      }}>
        {/* Chat Box */}
        <div className="glass" style={{
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          flexDirection: 'column',
          height: '600px',
          overflow: 'hidden',
          position: 'relative',
          border: hasCrisis ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid var(--border-color)',
          boxShadow: hasCrisis ? '0 0 20px rgba(239, 68, 68, 0.15)' : 'var(--shadow-lg)'
        }}>
          {/* AI Info Bar */}
          <div style={{
            padding: '12px 20px',
            background: hasCrisis ? 'rgba(239, 68, 68, 0.15)' : 'rgba(15, 23, 42, 0.6)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: hasCrisis ? 'var(--accent-danger)' : 'var(--accent-secondary)',
                boxShadow: hasCrisis ? '0 0 10px var(--accent-danger)' : '0 0 10px var(--accent-secondary)'
              }}></div>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {hasCrisis ? '⚠️ Crisis Care Mode' : '🛡️ SereneMind AI Session (Encrypted)'}
              </span>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {language === 'hi' ? 'पहचान: अनाम (Guest)' : 'ID: Anonymous Guest'}
            </span>
          </div>

          {/* Disclaimer Banner */}
          <div style={{
            padding: '6px 20px',
            background: 'rgba(245, 158, 11, 0.08)',
            borderBottom: '1px solid rgba(245, 158, 11, 0.2)',
            fontSize: '0.75rem',
            color: 'var(--accent-warning)',
            textAlign: 'center'
          }}>
            ⚠️ {language === 'hi' 
              ? 'अस्वीकरण: AI पेशेवर चिकित्सा उपचार का विकल्प नहीं है। गंभीर समस्याओं में सीधे काउंसलर से मिलें।' 
              : 'Disclaimer: AI support is a first-aid guide, not a substitute for clinical therapy.'}
          </div>

          {/* Message List */}
          <div style={{
            flexGrow: 1,
            padding: '20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {chatHistory.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div 
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: isUser ? 'flex-end' : 'flex-start',
                    animation: isUser ? 'slideInRight 0.25s ease-out' : 'slideInLeft 0.25s ease-out'
                  }}
                >
                  <div style={{
                    maxWidth: '80%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}>
                    <div style={{
                      background: isUser ? 'var(--accent-primary)' : 'rgba(255,255,255,0.04)',
                      border: isUser ? 'none' : '1px solid var(--border-color)',
                      color: '#fff',
                      padding: '12px 16px',
                      borderRadius: isUser ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                      fontSize: '0.95rem',
                      lineHeight: '1.5',
                      boxShadow: isUser ? '0 4px 10px rgba(99, 102, 241, 0.15)' : 'none'
                    }}>
                      {msg.text}

                      {/* Embed Helpline inside AI message if it is a Crisis message */}
                      {msg.isCrisis && msg.sender === 'ai' && (
                        <div className="glass" style={{
                          marginTop: '12px',
                          padding: '12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid rgba(239, 68, 68, 0.3)',
                          background: 'rgba(239, 68, 68, 0.08)'
                        }}>
                          <h4 style={{ color: '#fca5a5', fontSize: '0.85rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            🚨 NATIONAL HELPLINES (INDIA):
                          </h4>
                          <ul style={{ fontSize: '0.8rem', paddingLeft: '14px', color: '#f3f4f6', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <li><strong>KIRAN Mental Health:</strong> 1800-599-0019 (24/7, Toll-Free)</li>
                            <li><strong>AASRA Helpline:</strong> +91-9820466726 (24/7)</li>
                            <li><strong>Vandrevala Foundation:</strong> 9999-666-555</li>
                          </ul>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                alert('Mock Call Triggered! Dialing helpline 1800-599-0019 in crisis mode.');
                              }}
                              style={{ flex: 1 }}
                            >
                              📞 Call Kiran Now
                            </button>
                            <button 
                              className="btn btn-secondary btn-sm"
                              onClick={() => setView('booking')}
                              style={{ flex: 1, color: '#fff', borderColor: 'var(--border-color)' }}
                            >
                              📅 Book Counsellor Slot
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    <span style={{
                      fontSize: '0.7rem',
                      color: 'var(--text-muted)',
                      alignSelf: isUser ? 'flex-end' : 'flex-start'
                    }}>
                      {msg.timestamp}
                    </span>

                    {/* Render Quick-reply Options */}
                    {!isUser && msg.options && msg.options.length > 0 && (
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginTop: '4px'
                      }}>
                        {msg.options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleOptionClick(opt)}
                            style={{
                              background: 'rgba(99, 102, 241, 0.1)',
                              border: '1px solid rgba(99, 102, 241, 0.3)',
                              color: '#a5b4fc',
                              padding: '6px 12px',
                              borderRadius: '20px',
                              fontSize: '0.8rem',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(99, 102, 241, 0.25)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)';
                            }}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Typing Area */}
          <form 
            onSubmit={handleSubmit}
            style={{
              padding: '16px 20px',
              borderTop: '1px solid var(--border-color)',
              background: 'rgba(15, 23, 42, 0.8)',
              display: 'flex',
              gap: '12px',
              alignItems: 'center'
            }}
          >
            {/* Relaxation Box Trigger */}
            <button
              type="button"
              className={`btn btn-secondary ${showBreathingWidget ? 'btn-primary' : ''}`}
              onClick={() => setShowBreathingWidget(!showBreathingWidget)}
              style={{
                width: '42px',
                height: '42px',
                padding: 0,
                borderRadius: '50%',
                flexShrink: 0
              }}
              title={language === 'hi' ? 'सांस लेने का व्यायाम' : 'Toggle Box Breathing'}
            >
              🧘‍♀️
            </button>

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                hasCrisis 
                  ? (language === 'hi' ? 'यहाँ हेल्पलाइन और सपोर्ट उपलब्ध है...' : 'Helplines displayed. Type to chat with AI...') 
                  : (language === 'hi' ? 'कैसा महसूस कर रहे हैं? अनाम रूप से लिखें...' : 'How are you feeling? Type anonymously here...')
              }
              className="form-input"
              style={{ flexGrow: 1, borderRadius: '24px' }}
            />
            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ 
                borderRadius: '24px',
                padding: '10px 24px',
                boxShadow: hasCrisis ? '0 0 15px rgba(239, 68, 68, 0.4)' : undefined,
                background: hasCrisis ? 'var(--accent-danger)' : undefined
              }}
            >
              {language === 'hi' ? 'भेजें' : 'Send'}
            </button>
          </form>
        </div>

        {/* Guided Box Breathing Sidebar Widget */}
        {showBreathingWidget && (
          <div className="glass glow-card" style={{
            borderRadius: 'var(--radius-md)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            animation: 'slideInRight 0.3s ease-out',
            border: '1px solid var(--border-color)',
            background: 'rgba(30, 41, 59, 0.5)'
          }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>
              🧘‍♀️ {language === 'hi' ? 'बॉक्स ब्रीदिंग (Box Breathing)' : 'Box Breathing'}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              {language === 'hi' 
                ? 'तनाव कम करने के लिए इस सर्कल की गति के साथ सांस लें' 
                : 'A simple technique to quiet your mind. Match your breath to the circle.'}
            </p>

            {/* Pulsing Breathing Circle */}
            <div className="breath-circle animating">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{breathText}</span>
                <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{breathSec}s</span>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
              fontSize: '0.7rem',
              textAlign: 'left',
              marginTop: '16px',
              color: 'var(--text-secondary)'
            }}>
              <div>1. 🌬️ <strong>Inhale:</strong> Expand chest (4s)</div>
              <div>2. 🛑 <strong>Hold:</strong> Retain breath (4s)</div>
              <div>3. 💨 <strong>Exhale:</strong> Soft release (4s)</div>
              <div>4. 🛑 <strong>Hold:</strong> Rest empty (4s)</div>
            </div>

            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => setShowBreathingWidget(false)}
              style={{ marginTop: '24px', width: '100%' }}
            >
              {language === 'hi' ? 'व्यायाम बंद करें' : 'Close Exercise'}
            </button>
          </div>
        )}
      </div>

      {/* Suggested Prompt Chips */}
      {!hasCrisis && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          animation: 'fadeIn 0.5s ease-out'
        }}>
          <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            💡 {language === 'hi' ? 'जल्दी बातचीत के लिए सुझाव:' : 'Suggested topics to begin:'}
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {suggestions.map((sug, i) => (
              <button
                key={i}
                onClick={() => sendChatMessage(sug.text)}
                className="btn btn-secondary btn-sm"
                style={{
                  fontSize: '0.8rem',
                  borderRadius: '16px',
                  background: 'rgba(15, 23, 42, 0.4)',
                  borderColor: 'var(--border-color)'
                }}
              >
                {sug.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
