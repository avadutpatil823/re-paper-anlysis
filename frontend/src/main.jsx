import React from 'react';
import { createRoot } from 'react-dom/client';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { queryClient } from './app/queryClient.js';
import { ColorModeProvider, useColorModeTheme } from './app/theme.js';
import { router } from './routes/router.jsx';
import './styles/index.css';

function AppProviders() {
  const { theme } = useColorModeTheme();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

function Root() {
  return (
    <React.StrictMode>
      <ColorModeProvider>
        <AppProviders />
      </ColorModeProvider>
    </React.StrictMode>
  );
}

createRoot(document.getElementById('root')).render(<Root />);
