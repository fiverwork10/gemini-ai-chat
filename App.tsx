import React, { useState, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { ChatPage } from './pages/ChatPage';
import { ImageGenerationPage } from './pages/ImageGenerationPage';
import { VideoGenerationPage } from './pages/VideoGenerationPage';
import { DocumentAnalysisPage } from './pages/DocumentAnalysisPage';
import { Notification } from './components/Notification';

const App: React.FC = () => {
  const [route, setRoute] = useState(window.location.hash);
  const [notification, setNotification] = useState({ message: '', visible: false });

  const showNotification = (message: string) => {
    setNotification({ message, visible: true });
    setTimeout(() => {
      setNotification({ message: '', visible: false });
    }, 3000);
  };

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const renderPage = () => {
    switch (route) {
      case '#/chat':
        return <ChatPage showNotification={showNotification} />;
      case '#/image':
        return <ImageGenerationPage showNotification={showNotification} />;
      case '#/video':
        return <VideoGenerationPage showNotification={showNotification} />;
      case '#/docs':
        return <DocumentAnalysisPage showNotification={showNotification} />;
      default:
        return <HomePage />;
    }
  };

  return (
      <div className="h-screen w-screen bg-[#020617] text-gray-100 overflow-hidden">
        {renderPage()}
        <Notification message={notification.message} visible={notification.visible} />
      </div>
  );
};

export default App;
