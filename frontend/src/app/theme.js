import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react';
import { createTheme } from '@mui/material';

const STORAGE_KEY = 'irpa-color-mode';

const ColorModeContext = createContext(null);

export function ColorModeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'light');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: '#0f766e' },
          secondary: { main: '#c2410c' },
          background: {
            default: mode === 'dark' ? '#101418' : '#f6f7f9',
            paper: mode === 'dark' ? '#171c22' : '#ffffff',
          },
        },
        shape: { borderRadius: 8 },
        typography: {
          fontFamily: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'].join(','),
          button: { textTransform: 'none', fontWeight: 700 },
        },
      }),
    [mode],
  );

  const value = useMemo(() => ({
    mode,
    theme,
    toggleMode: () => setMode((current) => (current === 'dark' ? 'light' : 'dark')),
  }), [mode, theme]);

  return createElement(ColorModeContext.Provider, { value }, children);
}

export function useColorModeTheme() {
  const context = useContext(ColorModeContext);
  if (!context) {
    throw new Error('useColorModeTheme must be used within ColorModeProvider');
  }
  return context;
}
