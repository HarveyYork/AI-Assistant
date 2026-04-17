import React, { useState } from 'react';

const ThemeContext = React.createContext({
  darkMode: false,
  setDarkMode: () => {},
  theme: {},
});

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(false);

  const theme = {
    darkMode,
    colors: darkMode ? {
      background: '#1a1a1a',
      surface: '#2d2d2d',
      text: '#ffffff',
      textSecondary: '#b0b0b0',
      border: '#444444',
      input: '#3a3a3a',
    } : {
      background: '#f6f7fb',
      surface: '#ffffff',
      text: '#222222',
      textSecondary: '#555555',
      border: '#e3e3e3',
      input: '#f0f0f0',
    }
  };

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
