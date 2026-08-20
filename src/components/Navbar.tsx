import React from 'react';
import { useAppContext } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { 
    currentView, 
    setView, 
    language, 
    setLanguage, 
    isAnonymous, 
    setAnonymous,
    isAdminLoggedIn,
    logoutAdmin,
    isCounsellorLoggedIn,
    logoutCounsellor
  } = useAppContext();

  const isSessionAuth = isAdminLoggedIn || isCounsellorLoggedIn;

  const handleNavClick = (view: any) => {
    setView(view);
  };

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderBottom: '1px solid var(--border-color)',
      padding: '12px 0',
      marginBottom: '20px'
    }}>
      <div className="container" style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Brand Logo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer'
        }} onClick={() => setView('home')}>
          <span style={{ fontSize: '1.8rem' }}>🧠</span>
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            fontSize: '1.3rem',
            letterSpacing: '-0.03em',
            background: 'linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            SereneMind
          </span>
          <span className="badge badge-info" style={{ fontSize: '0.65rem', marginLeft: '4px' }}>SIH 2026</span>
        </div>

        {/* Navigation Links */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: 'rgba(15, 23, 42, 0.4)',
          padding: '4px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid rgba(255,255,255,0.05)'
        }}>
          <button 
            onClick={() => handleNavClick('home')}
            className={`btn btn-sm ${currentView === 'home' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none', background: currentView === 'home' ? undefined : 'transparent' }}
          >
            🏠 {language === 'hi' ? 'मुख्य' : 'Home'}
          </button>

          <button 
            onClick={() => handleNavClick('chat')}
            className={`btn btn-sm ${currentView === 'chat' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none', background: currentView === 'chat' ? undefined : 'transparent' }}
          >
            💬 {language === 'hi' ? 'चैट' : 'AI Chat'}
          </button>
          
          <button 
            onClick={() => handleNavClick('booking')}
            className={`btn btn-sm ${currentView === 'booking' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none', background: currentView === 'booking' ? undefined : 'transparent' }}
          >
            📅 {language === 'hi' ? 'अपॉइंटमेंट' : 'Book Support'}
          </button>

          <button 
            onClick={() => handleNavClick('resources')}
            className={`btn btn-sm ${currentView === 'resources' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none', background: currentView === 'resources' ? undefined : 'transparent' }}
          >
            📚 {language === 'hi' ? 'संसाधन' : 'Self-Help'}
          </button>

          <button 
            onClick={() => handleNavClick('forum')}
            className={`btn btn-sm ${currentView === 'forum' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none', background: currentView === 'forum' ? undefined : 'transparent' }}
          >
            👥 {language === 'hi' ? 'फोरम' : 'Peer Forum'}
          </button>

          <button 
            onClick={() => handleNavClick('admin')}
            className={`btn btn-sm ${currentView === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none', background: currentView === 'admin' ? undefined : 'transparent' }}
          >
            📊 {language === 'hi' ? 'डैशबोर्ड' : 'Portal'}
          </button>
        </div>

        {/* Right Side Options (Anonymity, Language & Auth) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          {/* Anonymity Status Toggle */}
          {!isSessionAuth && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              borderRadius: 'var(--radius-sm)',
              background: isAnonymous ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
              border: `1px solid ${isAnonymous ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`,
              transition: 'all 0.3s ease'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ 
                  fontSize: '0.65rem', 
                  color: isAnonymous ? '#a7f3d0' : '#fde68a',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  {isAnonymous ? '🛡️ DEFAULT ANONYMOUS' : '👤 IDENTITY REVEALED'}
                </span>
                <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>
                  {isAnonymous ? 'Your identity is fully hidden' : 'Needed for appointment sync'}
                </span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox" 
                  checked={!isAnonymous} 
                  onChange={(e) => setAnonymous(!e.target.checked)} 
                />
                <span className="slider"></span>
              </label>
            </div>
          )}

          {isSessionAuth && (
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (isAdminLoggedIn) logoutAdmin();
                if (isCounsellorLoggedIn) logoutCounsellor();
                setView('chat');
              }}
              style={{ borderColor: 'rgba(239, 68, 68, 0.3)', color: '#fca5a5' }}
            >
              🔒 Logout ({isAdminLoggedIn ? 'Admin' : 'Counsellor'})
            </button>
          )}

          {/* Language Selector */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <button 
              onClick={() => setLanguage('en')}
              style={{
                background: language === 'en' ? 'var(--accent-primary)' : 'transparent',
                color: '#fff',
                border: 'none',
                padding: '4px 8px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              EN
            </button>
            <button 
              onClick={() => setLanguage('hi')}
              style={{
                background: language === 'hi' ? 'var(--accent-primary)' : 'transparent',
                color: '#fff',
                border: 'none',
                padding: '4px 8px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
