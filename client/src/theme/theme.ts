import { PaletteMode } from '@mui/material';

// This function returns a theme object based on the provided mode (light or dark)
export const themeSettings = (mode: PaletteMode) => {
  
  // Define the color tokens for light mode
  const lightThemeColors = {
    primary: {
      main: '#0B2948',
      light: '#3C5B7A',
      dark: '#000022',
    },
    secondary: {
      main: '#00A79D',
      light: '#56D9CE',
      dark: '#00776E',
    },
    background: {
      default: '#F4F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#2C3E50',
      secondary: '#7F8C8D',
    }
  };

  // Define the color tokens for dark mode
  const darkThemeColors = {
    primary: {
      main: '#66B2FF', // A lighter blue for dark mode
      light: '#99CCFF',
      dark: '#0059B2',
    },
    secondary: {
      main: '#00D6C8', // A brighter teal for dark mode
      light: '#66E5D9',
      dark: '#00A296',
    },
    background: {
      default: '#121212', // Standard dark mode background
      paper: '#1E1E1E',   // Slightly lighter paper for cards
    },
    text: {
      primary: '#E0E0E0',   // Light grey for primary text
      secondary: '#B0B0B0', // Lighter grey for secondary text
    }
  };

  return {
    palette: {
      mode: mode,
      ...(mode === 'light' ? lightThemeColors : darkThemeColors),
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: {
        fontWeight: 700,
      },
      h5: {
        fontWeight: 600,
      },
      h6: {
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            boxShadow: 'none', // Remove shadow in dark mode for a flatter look
            ...(mode === 'light'
              ? { boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.05)' }
              : { border: '1px solid #333' }), // Add a border in dark mode
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            borderBottom: '1px solid',
            borderColor: mode === 'light' ? '#E0E0E0' : '#333',
          },
        },
      },
    },
  };
};
