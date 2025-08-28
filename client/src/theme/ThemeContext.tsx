import React, { createContext, useState, useMemo, useContext } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { themeSettings } from './theme'; // We will create this function next

// Create a context to manage the color mode
export const ColorModeContext = createContext({
  toggleColorMode: () => {},
});

// Create a provider component that will wrap our app
export const ThemeContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<'light' | 'dark'>('light');

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
      },
    }),
    [],
  );

  // useMemo will recreate the theme only when the mode changes
  const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
    </ColorModeContext.Provider>
  );
};

// Custom hook to use the color mode context easily
export const useColorMode = () => {
    return useContext(ColorModeContext);
}
