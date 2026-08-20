import React, { useState } from 'react';
import { useAppContext, type Counsellor } from '../context/AppContext';

export const BookingPortal: React.FC = () => {
  const { 
    counsellors, 
    appointments, 
    bookAppointment, 
    cancelAppointment, 
    language,
    isCounsellorLoggedIn,
    loginCounsellor,
    logoutCounsellor
  } = useAppContext();

  // Booking states
  const [selectedCounsellor, setSelectedCounsellor] = useState<Counsellor | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [anonymousBooking, setAnonymousBooking] = useState(true);
  const [studentName, setStudentName] = useState('');
  const [bookingResult, setBookingResult] = useState<{ code: string; name: string } | null>(null);
  const [bookingError, setBookingError] = useState('');

  // Counsellor login states
  const [showCounsellorLogin, setShowCounsellorLogin] = useState(false);
  const [counsellorPassword, setCounsellorPassword] = useState('');
  const [counsellorLoginError, setCounsellorLoginError] = useState('');

  // Trigger Booking Confirmation
  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCounsellor || !bookingDate || !selectedSlot) {
      setBookingError(language === 'hi' ? 'कृपया सभी जानकारी भरें' : 'Please fill all details');
      return;
    }
    if (!anonymousBooking && !studentName.trim()) {
      setBookingError(language === 'hi' ? 'कृपया अपना नाम दर्ज करें' : 'Please enter your name');
      return;
    }

    setBookingError('');
    const code = bookAppointment(
      selectedCounsellor.id,
      bookingDate,
      selectedSlot,
      anonymousBooking,
      anonymousBooking ? undefined : studentName
    );

    setBookingResult({
      code,
      name: selectedCounsellor.name
    });

    // Reset fields
    setBookingDate('');
    setSelectedSlot('');
    setStudentName('');
  };

  const handleCounsellorLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = loginCounsellor(counsellorPassword);
    if (success) {
      setCounsellorPassword('');
      setCounsellorLoginError('');
      setShowCounsellorLogin(false);
    } else {
      setCounsellorLoginError(language === 'hi' ? 'गलत पासवर्ड (सुझाव: counsellor123)' : 'Incorrect Password (Hint: counsellor123)');
    }
  };

  // Helper to map counsellor ID to name
  const getCounsellorName = (id: string) => {
    return counsellors.find(c => c.id === id)?.name || 'Counsellor';
  };

  const getCounsellorAvatar = (id: string) => {
    return counsellors.find(c => c.id === id)?.avatar || '👤';
  };

  return (
    <div className="view-container">
      {/* Page Header */}
      <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1>{isCounsellorLoggedIn ? 'Counsellor Portal View' : (language === 'hi' ? 'काउंसलिंग अपॉइंटमेंट बुकिंग' : 'Counselling Appointments')}</h1>
          <p>
            {isCounsellorLoggedIn 
              ? 'Confidential view of booked slots for active campus counselors.'
              : (language === 'hi' ? 'कलंक-मुक्त तरीके से मुफ्त अपॉइंटमेंट बुक करें' : 'Book a safe, anonymous-by-default support slot on campus.')}
          </p>
        </div>
        
        {/* Portal Switching Button */}
        <div>
          {isCounsellorLoggedIn ? (
            <button className="btn btn-secondary btn-sm" onClick={logoutCounsellor}>
              🚪 Leave Counsellor View
            </button>
          ) : (
            <button 
              className="btn btn-secondary btn-sm" 
              onClick={() => {
                if (isCounsellorLoggedIn) {
                  logoutCounsellor();
                } else {
                  setShowCounsellorLogin(true);
                }
              }}
            >
              🔒 {language === 'hi' ? 'काउंसलर लॉगिन' : 'Counsellor Login'}
            </button>
          )}
        </div>
      </div>

      {/* COUNSELLOR PORTAL ACTIVE STATE */}
      {isCounsellorLoggedIn ? (
        <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '24px' }}>
          <h2 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
            📅 Registered Sessions (Masked Patient Identity)
          </h2>
          {appointments.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No appointments have been booked yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {appointments.map(app => (
                <div key={app.id} className="glass" style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderLeft: app.status === 'cancelled' 
                    ? '4px solid var(--accent-danger)' 
                    : '4px solid var(--accent-secondary)'
                }}>
                  <div>
                    <span className="badge badge-info" style={{ marginBottom: '6px' }}>
                      🔑 Pseudonym: {app.bookingCode}
                    </span>
                    <h3 style={{ fontSize: '1.1rem', margin: '4px 0' }}>
                      Counsellor: {getCounsellorName(app.counsellorId)}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      📅 Date: {app.date} | ⏰ Slot: {app.slot}
                    </p>
                    <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      🔒 Student Identity Mode:{' '}
                      {app.anonymous ? (
                        <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>
                          [FULLY MASKED - ANONYMOUS APPOINTMENT]
                        </span>
                      ) : (
                        <span style={{ color: 'var(--accent-warning)', fontWeight: 600 }}>
                          {app.studentName} (Public Mode)
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className={`badge ${app.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                      {app.status === 'active' ? 'Confirmed' : 'Cancelled'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* STANDARD STUDENT BOOKING FLOW */
        <div style={{ display: 'grid', gridTemplateColumns: appointments.length > 0 ? '1.5fr 1fr' : '1fr', gap: '24px' }}>
          
          {/* Booking / Counsellor Selection list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {selectedCounsellor ? (
              /* Selected Counsellor booking form */
              <div className="glass glow-card" style={{ borderRadius: 'var(--radius-md)', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                  <span style={{ fontSize: '2.5rem' }}>{selectedCounsellor.avatar}</span>
                  <div>
                    <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Book with {selectedCounsellor.name}</h2>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{selectedCounsellor.role}</p>
                  </div>
                </div>

                <form onSubmit={handleConfirmBooking}>
                  {/* Select Date */}
                  <div className="form-group">
                    <label className="form-label">{language === 'hi' ? 'दिनांक चुनें' : 'Choose Date'}</label>
                    <input 
                      type="date" 
                      className="form-input" 
                      required 
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  {/* Select Slot */}
                  <div className="form-group">
                    <label className="form-label">{language === 'hi' ? 'समय स्लॉट चुनें' : 'Available Time Slots'}</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' }}>
                      {selectedCounsellor.slots.map(slot => (
                        <button
                          key={slot}
                          type="button"
                          className={`btn btn-sm ${selectedSlot === slot ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => setSelectedSlot(slot)}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Anonymous check */}
                  <div className="form-group" style={{ 
                    marginTop: '20px', 
                    background: 'rgba(99, 102, 241, 0.05)', 
                    padding: '12px', 
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid rgba(99, 102, 241, 0.15)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong style={{ fontSize: '0.9rem', display: 'block' }}>
                          🛡️ {language === 'hi' ? 'अनाम बुकिंग (Stigma-Free)' : 'Book Anonymously (Default)'}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {language === 'hi' 
                            ? 'यदि सक्रिय है, तो काउंसलर को केवल एक कोड दिखेगा' 
                            : 'Counsellor only sees a secure booking code. Identity is hidden.'}
                        </span>
                      </div>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={anonymousBooking} 
                          onChange={(e) => setAnonymousBooking(e.target.checked)}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>

                    {!anonymousBooking && (
                      <div className="form-group" style={{ marginTop: '12px' }}>
                        <label className="form-label">{language === 'hi' ? 'अपना वास्तविक नाम लिखें' : 'Full Name (Visible to Counsellor)'}</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="Tharun Sundram..." 
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  {bookingError && (
                    <div style={{ color: 'var(--accent-danger)', fontSize: '0.85rem', margin: '12px 0' }}>
                      ⚠️ {bookingError}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      style={{ flex: 1 }}
                      onClick={() => {
                        setSelectedCounsellor(null);
                        setBookingResult(null);
                      }}
                    >
                      {language === 'hi' ? 'पीछे जाएं' : 'Back'}
                    </button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                      ✅ {language === 'hi' ? 'बुकिंग पक्की करें' : 'Confirm Appointment'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Counselor List */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h2 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
                  👨‍⚕️ {language === 'hi' ? 'उपलब्ध काउंसलर्स' : 'Available Counsellors & Wellness Coaches'}
                </h2>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {counsellors.map(c => (
                    <div key={c.id} className="glass glow-card" style={{
                      padding: '20px',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      gap: '16px',
                      alignItems: 'flex-start',
                      border: '1px solid var(--border-color)'
                    }}>
                      <span style={{ fontSize: '3rem', flexShrink: 0 }}>{c.avatar}</span>
                      <div style={{ flexGrow: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{c.name}</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', fontWeight: 500 }}>{c.role}</p>
                          </div>
                          <span style={{ fontSize: '0.9rem', color: 'var(--accent-warning)' }}>
                            ⭐ {c.rating}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.85rem', margin: '8px 0', color: 'var(--text-secondary)' }}>{c.bio}</p>
                        
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '12px 0' }}>
                          {c.specialties.map(spec => (
                            <span key={spec} className="badge badge-info" style={{ fontSize: '0.65rem' }}>
                              {spec}
                            </span>
                          ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            🗣️ {c.languages.join(', ')}
                          </span>
                          <button className="btn btn-primary btn-sm" onClick={() => setSelectedCounsellor(c)}>
                            📅 {language === 'hi' ? 'स्लॉट बुक करें' : 'Book a Slot'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Bookings Panel */}
          {appointments.length > 0 && (
            <div className="glass" style={{ borderRadius: 'var(--radius-md)', padding: '20px', height: 'fit-content' }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>
                📂 {language === 'hi' ? 'आपकी बुकिंग्स' : 'Your Booked Slots'}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {appointments.map(app => (
                  <div key={app.id} style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    opacity: app.status === 'cancelled' ? 0.5 : 1
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-info" style={{ fontSize: '0.6rem' }}>
                        {app.bookingCode}
                      </span>
                      <span style={{ fontSize: '0.65rem', color: app.status === 'active' ? '#34d399' : '#fca5a5' }}>
                        {app.status === 'active' ? '✓ Active' : '✗ Cancelled'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                      <span style={{ fontSize: '1.5rem' }}>{getCounsellorAvatar(app.counsellorId)}</span>
                      <div>
                        <h4 style={{ fontSize: '0.85rem', margin: 0 }}>{getCounsellorName(app.counsellorId)}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {app.date} at {app.slot}
                        </span>
                      </div>
                    </div>
                    
                    {app.status === 'active' && (
                      <button 
                        className="btn btn-danger btn-sm"
                        style={{ marginTop: '8px', padding: '4px 8px', fontSize: '0.7rem', width: '100%' }}
                        onClick={() => {
                          if (confirm(language === 'hi' ? 'क्या आप इस बुकिंग को रद्द करना चाहते हैं?' : 'Are you sure you want to cancel this appointment?')) {
                            cancelAppointment(app.id);
                          }
                        }}
                      >
                        Cancel Appointment
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* CONFIRMATION OVERLAY MODAL */}
      {bookingResult && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.8)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'fadeIn 0.2s ease'
        }}>
          <div className="glass glow-card" style={{
            width: '90%',
            maxWidth: '450px',
            padding: '30px',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            border: '1px solid var(--accent-secondary)',
            boxShadow: '0 0 30px rgba(16, 185, 129, 0.2)'
          }}>
            <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '16px' }}>🛡️</span>
            <h2 style={{ color: '#34d399', fontSize: '1.6rem', marginBottom: '8px' }}>
              {language === 'hi' ? 'बुकिंग सफल रही!' : 'Booking Confirmed!'}
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              {language === 'hi' 
                ? 'काउंसलर के साथ आपकी बातचीत कलंक-मुक्त और सुरक्षित है।' 
                : 'Your identity is protected. Keep this code safe for your session.'}
            </p>

            <div style={{
              background: 'rgba(15, 23, 42, 0.6)',
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(255,255,255,0.05)',
              marginBottom: '24px'
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {language === 'hi' ? 'अनाम बुकिंग कोड' : 'Anonymous Booking Token'}
              </span>
              <strong style={{ fontSize: '1.4rem', color: 'var(--accent-primary)', letterSpacing: '2px', display: 'block', marginTop: '4px' }}>
                {bookingResult.code}
              </strong>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
              👤 Counsellor: {bookingResult.name}
            </p>

            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => {
              setBookingResult(null);
              setSelectedCounsellor(null);
            }}>
              Done
            </button>
          </div>
        </div>
      )}

      {/* COUNSELLOR LOGIN MODAL */}
      {showCounsellorLogin && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.8)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <form onSubmit={handleCounsellorLogin} className="glass" style={{
            width: '90%', maxWidth: '350px', padding: '24px', borderRadius: 'var(--radius-md)'
          }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>🔒 Counsellor Authentication</h2>
            
            <div className="form-group">
              <label className="form-label">Counsellor Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Enter password..."
                value={counsellorPassword}
                onChange={(e) => setCounsellorPassword(e.target.value)}
                required
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Demo hint: Use <code>counsellor123</code>
              </span>
            </div>

            {counsellorLoginError && (
              <div style={{ color: 'var(--accent-danger)', fontSize: '0.8rem', margin: '8px 0' }}>
                ⚠️ {counsellorLoginError}
              </div>
            )}

            <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
              <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setShowCounsellorLogin(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                Login
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
