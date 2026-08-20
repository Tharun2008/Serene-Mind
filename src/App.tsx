import React from 'react';
import { AppContextProvider, useAppContext } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ChatPortal } from './views/ChatPortal';
import { BookingPortal } from './views/BookingPortal';
import { ResourceHub } from './views/ResourceHub';
import { PeerSupport } from './views/PeerSupport';
import { AdminDashboard } from './views/AdminDashboard';
import { HomeView } from './views/HomeView';
import './App.css';

const MainApp: React.FC = () => {
  const { currentView } = useAppContext();

  // Route/view dispatcher
  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView />;
      case 'chat':
        return <ChatPortal />;
      case 'booking':
        return <BookingPortal />;
      case 'resources':
        return <ResourceHub />;
      case 'forum':
        return <PeerSupport />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Dynamic Header / Navigation bar */}
      <Navbar />

      {/* Main View Container */}
      <main className="container" style={{ flexGrow: 1 }}>
        {renderCurrentView()}
      </main>

      {/* Styled institutional footer */}
      <footer style={{
        marginTop: 'auto',
        borderTop: '1px solid var(--border-color)',
        padding: '24px 0',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(8px)',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: 'var(--text-muted)'
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            © {new Date().getFullYear()} SereneMind System. Built for Smart India Hackathon (SIH 2026).
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); alert('End-to-End Encryption protocol compliant with India DPDP Act 2023. Chat history matches guest session constraints.'); }}>Privacy Policy</a>
            <span>•</span>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }} onClick={(e) => { e.preventDefault(); alert('System version 1.0 (Beta Prototype). AI engines simulated using local classification arrays.'); }}>System Status</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppContextProvider>
      <MainApp />
    </AppContextProvider>
  );
};

export default App;
