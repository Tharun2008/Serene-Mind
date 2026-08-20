import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export const AdminDashboard: React.FC = () => {
  const { 
    trendsData, 
    forumPosts, 
    isAdminLoggedIn, 
    loginAdmin, 
    logoutAdmin, 
    language 
  } = useAppContext();
  
  // Login states
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Cohort filter states
  const [department, setDepartment] = useState('All');
  const [year, setYear] = useState('All');

  // Moderator local list (reported posts)
  const [reportedPostsState, setReportedPostsState] = useState(() => 
    forumPosts.filter(post => post.reports > 0 || post.flagged)
  );

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = loginAdmin(adminPassword);
    if (success) {
      setAdminPassword('');
      setLoginError('');
    } else {
      setLoginError(language === 'hi' ? 'गलत पासवर्ड (सुझाव: admin123)' : 'Incorrect Password (Hint: admin123)');
    }
  };

  // Mock cohort size mapping to verify k-anonymity (n >= 10)
  const getCohortSize = (dept: string, yr: string): number => {
    if (dept === 'All' && yr === 'All') return 2540;
    if (dept === 'Computer Science') return 480;
    if (dept === 'Mechanical') return 240;
    if (dept === 'BioTech' && yr === 'Year 4') return 6; // Violates k-anonymity!
    if (dept === 'BioTech') return 45;
    if (yr === 'Year 4') return 310;
    return 15;
  };

  const cohortSize = getCohortSize(department, year);
  const isKAnonymityViolated = cohortSize < 10;

  // Render Moderator Actions
  const handleModeratorAction = (postId: string, action: 'approve' | 'delete') => {
    setReportedPostsState(prev => prev.filter(post => post.id !== postId));
    alert(`Post ${action === 'approve' ? 'Approved' : 'Removed'} successfully!`);
  };

  // SVG Chart Generation: Responsive SVG line graph for stress level trends
  const renderStressTrendChart = () => {
    const width = 500;
    const height = 180;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxVal = 100;
    const points = trendsData.map((d, index) => {
      const x = padding + (index / (trendsData.length - 1)) * chartWidth;
      const y = padding + chartHeight - (d.stressLevel / maxVal) * chartHeight;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', background: 'rgba(15, 23, 42, 0.4)', borderRadius: 'var(--radius-sm)' }}>
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((level) => {
          const y = padding + chartHeight - (level / maxVal) * chartHeight;
          return (
            <g key={level}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
              <text x={padding - 5} y={y + 4} fill="var(--text-muted)" fontSize="8" textAnchor="end">{level}%</text>
            </g>
          );
        })}
        {/* Trend line */}
        <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="3" points={points} />
        {/* Trend dots */}
        {trendsData.map((d, index) => {
          const x = padding + (index / (trendsData.length - 1)) * chartWidth;
          const y = padding + chartHeight - (d.stressLevel / maxVal) * chartHeight;
          return (
            <g key={index}>
              <circle cx={x} cy={y} r="4" fill="var(--text-primary)" stroke="var(--accent-primary)" strokeWidth="2" />
              <text x={x} y={y - 8} fill="#fff" fontSize="8" textAnchor="middle">{d.stressLevel}%</text>
              <text x={x} y={height - padding + 12} fill="var(--text-muted)" fontSize="8" textAnchor="middle">{d.week.split(' ')[0]}</text>
            </g>
          );
        })}
      </svg>
    );
  };

  // SVG Chart Generation: Bar chart for stress triggers (Exam vs Sleep vs Crisis)
  const renderTriggerBarChart = () => {
    const width = 500;
    const height = 180;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const data = [
      { label: 'Academic Stress', count: trendsData.reduce((acc, d) => acc + d.examStressCount, 0), color: 'var(--accent-primary)' },
      { label: 'Sleep Issues', count: trendsData.reduce((acc, d) => acc + d.sleepIssueCount, 0), color: 'var(--accent-warning)' },
      { label: 'Crisis Incidents', count: trendsData.reduce((acc, d) => acc + d.crisisCount, 0), color: 'var(--accent-danger)' }
    ];

    const maxVal = Math.max(...data.map(d => d.count)) * 1.2 || 1;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', background: 'rgba(15, 23, 42, 0.4)', borderRadius: 'var(--radius-sm)' }}>
        {data.map((d, index) => {
          const barWidth = 60;
          const spacing = chartWidth / data.length;
          const x = padding + spacing * index + (spacing - barWidth) / 2;
          const barHeight = (d.count / maxVal) * chartHeight;
          const y = padding + chartHeight - barHeight;

          return (
            <g key={d.label}>
              {/* Bar */}
              <rect x={x} y={y} width={barWidth} height={barHeight} fill={d.color} rx="4" />
              {/* Value label */}
              <text x={x + barWidth / 2} y={y - 6} fill="#fff" fontSize="10" fontWeight="600" textAnchor="middle">{d.count}</text>
              {/* Category label */}
              <text x={x + barWidth / 2} y={height - padding + 14} fill="var(--text-muted)" fontSize="8" textAnchor="middle">{d.label}</text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="view-container">
      {/* View Header */}
      <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>📊 {language === 'hi' ? 'प्रशासनिक विश्लेषिकी' : 'Institutional Trend Dashboard'}</h1>
          <p>{language === 'hi' ? 'विश्वविद्यालय तनाव पैटर्न की निगरानी (k-अनाम सुरक्षा के साथ)' : 'Aggregate stress pattern tracking with k-anonymity safety guards.'}</p>
        </div>
        {isAdminLoggedIn && (
          <button className="btn btn-secondary btn-sm" onClick={logoutAdmin}>
            🚪 Logout Dashboard
          </button>
        )}
      </div>

      {/* ADMIN LOGIN VIEW */}
      {!isAdminLoggedIn ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
          <form onSubmit={handleAdminLogin} className="glass glow-card" style={{
            width: '100%',
            maxWidth: '400px',
            padding: '30px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🔑</span>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Admin Portal Authentication</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Only authorized wellness officers can view campus mental health trends.
            </p>

            <div className="form-group" style={{ textAlign: 'left' }}>
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="Enter password..."
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                Demo password: <code>admin123</code>
              </span>
            </div>

            {loginError && (
              <div style={{ color: 'var(--accent-danger)', fontSize: '0.85rem', margin: '12px 0' }}>
                ⚠️ {loginError}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
              Access Dashboard
            </button>
          </form>
        </div>
      ) : (
        /* ADMIN DASHBOARD VIEW */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Cohort Filters & Privacy Policy */}
          <div className="glass" style={{
            padding: '20px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ margin: 0, minWidth: '150px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Department Filter</label>
                <select 
                  className="form-select" 
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                >
                  <option value="All">All Departments</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mechanical">Mechanical Eng</option>
                  <option value="BioTech">BioTechnology</option>
                </select>
              </div>

              <div className="form-group" style={{ margin: 0, minWidth: '150px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Cohort Year</label>
                <select 
                  className="form-select" 
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                >
                  <option value="All">All Years</option>
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                </select>
              </div>
            </div>

            {/* Privacy Guard Indicator */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              background: isKAnonymityViolated ? 'rgba(239, 68, 68, 0.08)' : 'rgba(16, 185, 129, 0.08)',
              border: `1px solid ${isKAnonymityViolated ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`
            }}>
              <span style={{ fontSize: '1.2rem' }}>{isKAnonymityViolated ? '⚠️' : '🛡️'}</span>
              <div>
                <strong style={{ fontSize: '0.8rem', display: 'block', color: isKAnonymityViolated ? '#fca5a5' : '#34d399' }}>
                  {isKAnonymityViolated ? 'K-ANONYMITY ALERT' : 'K-ANONYMITY GATES ACTIVE'}
                </strong>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Cohort Sample Size: <strong>n = {cohortSize}</strong> {isKAnonymityViolated ? '(Critical < 10)' : '(Safe)'}
                </span>
              </div>
            </div>
          </div>

          {/* PRIVACY WARNING / DATA MASKING */}
          {isKAnonymityViolated ? (
            <div className="glass glow-card" style={{
              padding: '60px 40px',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              border: '1px solid var(--accent-danger)',
              background: 'rgba(239, 68, 68, 0.02)'
            }}>
              <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '16px' }}>🔒</span>
              <h2 style={{ color: '#fca5a5', fontSize: '1.6rem', marginBottom: '8px' }}>
                Analytics Masked due to Privacy Rules
              </h2>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
                To prevent the accidental re-identification of students in small departments or cohorts, 
                we do not display breakdown charts when the selected sample size is less than 10 (India DPDP Act 2023 guideline).
              </p>
              <div style={{ marginTop: '24px' }}>
                <button className="btn btn-secondary" onClick={() => { setDepartment('All'); setYear('All'); }}>
                  Clear Filters to View Aggregated Data
                </button>
              </div>
            </div>
          ) : (
            /* ANALYTICS CHARTS (VISIBLE ONLY IF COHORT IS SAFE) */
            <>
              {/* Key Indicators Bar */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <div className="glass" style={{ padding: '16px 20px', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Weekly Chat Interactions</span>
                  <h3 style={{ fontSize: '2rem', margin: '4px 0', color: 'var(--accent-primary)' }}>1,123</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>↑ 14% vs last week</span>
                </div>
                <div className="glass" style={{ padding: '16px 20px', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Campus Stress Index</span>
                  <h3 style={{ fontSize: '2rem', margin: '4px 0', color: 'var(--accent-warning)' }}>62%</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Moderate / High Alert</span>
                </div>
                <div className="glass" style={{ padding: '16px 20px', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Counseling Conversion</span>
                  <h3 style={{ fontSize: '2rem', margin: '4px 0', color: 'var(--accent-secondary)' }}>87%</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>93% booking success</span>
                </div>
              </div>

              {/* Charts Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                
                {/* Chart 1: Stress Index Trend */}
                <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>📈 Campus Stress Index Trend (Last 6 Weeks)</h3>
                  {renderStressTrendChart()}
                </div>

                {/* Chart 2: Triggers */}
                <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>📊 Primary Stress Triggers (Accumulated Counts)</h3>
                  {renderTriggerBarChart()}
                </div>

              </div>

              {/* Macro level Action Alerts */}
              <div className="glass" style={{
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                background: 'rgba(245, 158, 11, 0.04)'
              }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  ⚠️ Macro Stress Pattern Warning
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <strong>Mid-Semester Stress Alert:</strong> Our intent engines detected a <strong>54% spike</strong> in exam-anxiety triggers in chat histories over the past 72 hours. 
                  We recommend wellness coaches schedule extra coping group sessions in the Hostels for the upcoming week.
                </p>
              </div>

              {/* Moderator Queue (Reported Posts Review) */}
              <div className="glass" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
                <h2 style={{ fontSize: '1.3rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
                  🚩 Community Moderator Queue ({reportedPostsState.length} Flagged Items)
                </h2>
                
                {reportedPostsState.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No pending flagged posts. The community is safe and supportive.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {reportedPostsState.map(post => (
                      <div key={post.id} className="glass" style={{
                        padding: '16px',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        background: 'rgba(239, 68, 68, 0.02)',
                        borderLeft: '4px solid var(--accent-danger)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent-danger)', fontWeight: 600 }}>
                            ⚠️ Flagged: {post.reports} Reports received
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Category: {post.category}
                          </span>
                        </div>
                        <h4 style={{ fontSize: '1rem', color: '#fff', margin: '4px 0' }}>{post.title}</h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{post.content}</p>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '10px', alignSelf: 'flex-end' }}>
                          <button 
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                            onClick={() => handleModeratorAction(post.id, 'approve')}
                          >
                            ✓ Keep Post (Approve)
                          </button>
                          <button 
                            className="btn btn-danger btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                            onClick={() => handleModeratorAction(post.id, 'delete')}
                          >
                            ✗ Remove Post (Delete)
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

        </div>
      )}

    </div>
  );
};
