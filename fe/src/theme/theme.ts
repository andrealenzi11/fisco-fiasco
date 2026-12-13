import { createTheme } from "@mui/material/styles";

/* Palette values shared by both modes */
const primary = {
  main: "#4682B4", // rgb(70,130,180) HTML SteelBlue
};

const typography = {
  fontFamily: 'var(--font-roboto), "Helvetica", "Arial", sans-serif',
};

/* Component overrides shared by both modes */
const components = {
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        textTransform: "none" as const,
        fontWeight: "bold",
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 12,
      },
    },
  },
};

/* Dark MUI Theme Configuration */
export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary,
    secondary: {
      main: "#B0C4DE", // rgb(176,196,222) HTML LightSteelBlue
    },
    background: {
      default: "#1e1e1e", // rgb(30,30,30) very dark gray
      paper: "#282828", // rgb(40,40,40) dark gray
    },
    text: {
      primary: "#FFFFFF", // rgb(255,255,255) HTML White
      secondary: "#F5F5F5", // rgb(245,245,245) HTML WhiteSmoke
      disabled: "rgba(255, 255, 255, 0.5)",
    },
  },
  typography,
  components,
});

/* Light MUI Theme Configuration */
export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary,
    secondary: {
      main: "#4169E1", // rgb(65,105,225) HTML RoyalBlue
    },
    background: {
      default: "#DCDCDC", // rgb(220,220,220) HTML Gainsboro
      paper: "#F5F5F5", // rgb(245,245,245) HTML WhiteSmoke
    },
    text: {
      primary: "#000000", // rgb(0,0,0) HTML Black
      secondary: "#202020", // rgb(32,32,32) very dark gray
      disabled: "rgba(0, 0, 0, 0.4)",
    },
  },
  typography,
  components,
});
