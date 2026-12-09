import React from 'react';
import { motion } from 'framer-motion';
import { CampusProvider, useCampus } from './context/CampusContext';
import TopHeader from './components/TopHeader';
import LiveTicker from './components/LiveTicker';
import Navbar from './components/Navbar';
import BuildingSheet from './components/BuildingSheet';
import StoryChronologyModal from './components/StoryChronologyModal';
import OnboardingModal from './components/OnboardingModal';
import Toast from './components/Toast';
import MapPage from './pages/MapPage';
import MissionPage from './pages/MissionPage';
import MadingPage from './pages/MadingPage';
import KtmPage from './pages/KtmPage';
import AdminPage from './pages/AdminPage';

function CampusShell() {
  const { activeTab, isAdminRoute } = useCampus();

  const renderPage = () => {
    if (isAdminRoute) return <AdminPage />;
    switch (activeTab) {
      case 'mission':
        return <MissionPage />;
      case 'mading':
        return <MadingPage />;
      case 'ktm':
        return <KtmPage />;
      case 'map':
      default:
        return <MapPage />;
    }
  };

  const pageKey = isAdminRoute ? 'admin' : activeTab;

  return (
    <div className="min-h-screen bg-[#FFFDF5] text-[#1E293B] flex flex-col">
      <TopHeader />
      <LiveTicker />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-5 pt-4 pb-32 md:pb-12">
        <motion.div
          key={pageKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        >
          {renderPage()}
        </motion.div>
      </main>

      <Navbar variant="mobile" />

      {/* Global Interactive Drawers, Modals & Notifications */}
      <BuildingSheet />
      <StoryChronologyModal />
      <OnboardingModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <CampusProvider>
      <CampusShell />
    </CampusProvider>
  );
}
