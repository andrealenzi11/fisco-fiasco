import { alpha, Theme } from "@mui/material/styles";

/**
 * Returns surface styles based on the current theme mode (light or dark).
 * These styles include background colors, border colors, and hover effects for surfaces.
 *
 * @param theme - The MUI theme object to determine the current mode and access palette colors.
 * @returns An object containing surface styles for background, alternate background, border, and hover effects.
 */
export const getDataSurfaceStyles = (theme: Theme) => {
  const isLightMode = theme.palette.mode === "light";

  return {
    surfaceBg: isLightMode ? theme.palette.grey[200] : "#232323",
    surfaceAltBg: isLightMode ? "#ECEFF1" : "#2C2C2C",
    surfaceBorder: isLightMode
      ? theme.palette.grey[400]
      : theme.palette.grey[700],
    surfaceHoverBg: isLightMode
      ? theme.palette.grey[300]
      : alpha(theme.palette.common.white, 0.1),
  };
};
