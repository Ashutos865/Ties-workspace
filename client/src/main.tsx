import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { CssBaseline } from '@mui/material';
import { ThemeContextProvider } from './theme/ThemeContext'; // Import our context provider

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* 
      We wrap the entire application in our new ThemeContextProvider.
      This provider will handle creating the theme (light or dark)
      and making it available to the whole app.
    */}
    <ThemeContextProvider>
      <CssBaseline />
      <App />
    </ThemeContextProvider>
  </React.StrictMode>
);
