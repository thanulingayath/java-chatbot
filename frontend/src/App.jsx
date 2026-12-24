import React, { useState, useEffect } from 'react';
import AuthModal from './components/AuthModal';
import ChatInterface from './components/ChatInterface';
import './App.css';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('java_chatbot_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem('java_chatbot_user');
      return null;
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('java_chatbot_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#090b10' : '#f5f6fa');
    }
    try {
      localStorage.setItem('java_chatbot_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('java_chatbot_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('java_chatbot_user');
  };

  return (
    <>
      <div className="ambient-bg" aria-hidden="true" />
      {currentUser ? (
        <ChatInterface
          user={currentUser}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      ) : (
        <AuthModal
          onLoginSuccess={handleLoginSuccess}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}
    </>
  );
}
