"use client";

import React from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";

import { darkTheme, lightTheme } from "@/theme/theme";
import { useAppStore } from "@/store/useAppStore";

/**
 * ThemeRegistry Component that provides the MUI Theme to the application.
 * It also wraps the children with AppRouterCacheProvider to enable CSS caching for better performance.
 * This is a "use client" component because it accesses client-side state for theme mode.
 *
 * @param param0 - Object containing the children components to be wrapped by the ThemeProvider.
 * @returns A ThemeProvider component that wraps the children with the provided theme.
 */
export default function ThemeRegistry({
  children,
}: {
  children: React.ReactNode;
}) {
  const themeMode = useAppStore((state) => state.themeMode);

  return (
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={themeMode === "dark" ? darkTheme : lightTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
