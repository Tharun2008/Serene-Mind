import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export const PeerSupport: React.FC = () => {
  const { forumPosts, addForumPost, reportPost, language, setView } = useAppContext();
  const [selectedCategory, setSelectedCategory] = useState('Exam Stress');
  
  // Post form states
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postError, setPostError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Crisis block intercept state
  const [interceptedCrisis, setInterceptedCrisis] = useState(false);

  const categories = ['Exam Stress', 'Homesickness', 'Social Pressure', 'General Venting'];

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) {
      setPostError(language === 'hi' ? 'कृपया सभी फ़ील्ड भरें' : 'Please fill out all fields');
      return;
    }

    setPostError('');
    const result = addForumPost(selectedCategory, postTitle, postContent);

    if (!result.success) {
      // Intercepted crisis
      setInterceptedCrisis(true);
      return;
    }

    // Reset form
    setPostTitle('');
    setPostContent('');
    setShowCreateModal(false);
  };

  const handleRedirectToCrisis = () => {
    setInterceptedCrisis(false);
    setShowCreateModal(false);
    setView('chat');
  };

  // Filter posts based on category and hide reported ones (or hide if reports > 0 for this user demo session)
  const activePosts = forumPosts.filter(
    post => post.category === selectedCategory && post.reports === 0
  );

  return (
    <div className="view-container">
      {/* Page Header */}
      <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1>{language === 'hi' ? 'कलंक-मुक्त सहकर्मी फोरम' : 'Peer Support Rooms'}</h1>
          <p>{language === 'hi' ? 'साथियों के साथ बिना नाम बताए अपने विचार साझा करें (पूरी तरह से मॉडरेटेड)' : 'Share struggles anonymously, support peers, and read shared experiences.'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          ✍️ {language === 'hi' ? 'नई पोस्ट लिखें' : 'Create Anonymous Post'}
        </button>
      </div>

      {/* Categories Bar */}
      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '12px',
        marginBottom: '8px'
      }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className="btn btn-sm"
            style={{
              borderRadius: '8px',
              border: selectedCategory === cat ? 'none' : '1px solid var(--border-color)',
              background: selectedCategory === cat ? 'var(--accent-primary)' : 'rgba(255,255,255,0.02)',
              color: selectedCategory === cat ? '#fff' : 'var(--text-secondary)'
            }}
          >
            {cat === 'Exam Stress' ? '📖 Exam Stress' : 
             cat === 'Homesickness' ? '🏠 Homesickness' : 
             cat === 'Social Pressure' ? '👥 Social Pressure' : '💬 General Venting'}
          </button>
        ))}
      </div>

      {/* Safety Notice */}
      <div style={{
        background: 'rgba(99, 102, 241, 0.05)',
        border: '1px solid rgba(99, 102, 241, 0.15)',
        borderRadius: 'var(--radius-sm)',
        padding: '12px 16px',
        fontSize: '0.8rem',
        color: '#a5b4fc',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <span>🛡️</span>
        <span>
          {language === 'hi'
            ? 'सुरक्षा सूचना: गालियां, अभद्र भाषा या स्वयं को हानि पहुँचाने वाली बातें लिखना सख्त मना है। सभी पोस्ट सुरक्षित रहने के लिए स्वचालित रूप से मॉडरेट की जाती हैं।'
            : 'Anti-Abuse Controls: Direct messaging is disabled to prevent harassment. Posts containing crisis keywords will be intercepted and routed to medical helplines.'}
        </span>
      </div>

      {/* Posts List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
        {activePosts.length === 0 ? (
          <div className="glass" style={{
            padding: '40px',
            textAlign: 'center',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-muted)'
          }}>
            💭 {language === 'hi' ? 'इस श्रेणी में अभी कोई पोस्ट नहीं है। पहली पोस्ट लिखें!' : 'No posts in this category yet. Be the first to share your thoughts.'}
          </div>
        ) : (
          activePosts.map(post => (
            <div key={post.id} className="glass glow-card" style={{
              padding: '20px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                  👤 Anonymous: {post.anonymousName}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Posted on {post.date}
                </span>
              </div>

              <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', color: '#fff' }}>{post.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{post.content}</p>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '16px',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                paddingTop: '12px'
              }}>
                <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>{post.category}</span>
                <button 
                  onClick={() => {
                    if (confirm(language === 'hi' ? 'क्या आप इस पोस्ट की रिपोर्ट करना चाहते हैं? आपत्तिजनक होने पर इसे तुरंत छुपा दिया जाएगा।' : 'Report this post for community review? It will be hidden from your feed.')) {
                      reportPost(post.id);
                    }
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--accent-danger)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  🚩 Report Post
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE POST MODAL */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.85)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {interceptedCrisis ? (
            /* Crisis Intercept view inside Modal */
            <div className="glass glow-card" style={{
              width: '90%', maxWidth: '450px', padding: '30px', borderRadius: 'var(--radius-lg)',
              textAlign: 'center', border: '1px solid var(--accent-danger)',
              boxShadow: '0 0 30px rgba(239, 68, 68, 0.25)'
            }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🚨</span>
              <h2 style={{ color: '#fca5a5', fontSize: '1.4rem', marginBottom: '8px' }}>
                We are concerned about you
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Our automated moderator detected words that suggest you may be going through a crisis or dealing with thoughts of self-harm. 
                Rather than posting on a forum, we want you to get support immediately.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                <button className="btn btn-danger" onClick={handleRedirectToCrisis}>
                  💬 Open Crisis Chat Now
                </button>
                <button className="btn btn-secondary" onClick={() => {
                  setInterceptedCrisis(false);
                  setShowCreateModal(false);
                }}>
                  Close
                </button>
              </div>
            </div>
          ) : (
            /* Standard Post Creation Form */
            <form onSubmit={handleCreatePost} className="glass" style={{
              width: '95%', maxWidth: '500px', padding: '24px', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)', background: 'var(--bg-secondary)'
            }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                ✍️ Write Anonymously
              </h2>

              <div className="form-group">
                <label className="form-label">Support Category</label>
                <select 
                  className="form-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Title / Main Question</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Struggling with hostel adjustment..." 
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Write your thoughts</label>
                <textarea 
                  className="form-textarea" 
                  placeholder="Describe your situation. Keep it clean and supportive. Do not include names, emails, or phone numbers to preserve anonymity." 
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  required
                />
              </div>

              {postError && (
                <div style={{ color: 'var(--accent-danger)', fontSize: '0.85rem', marginBottom: '12px' }}>
                  ⚠️ {postError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Post Anonymously
                </button>
              </div>
            </form>
          )}
        </div>
      )}

    </div>
  );
};
