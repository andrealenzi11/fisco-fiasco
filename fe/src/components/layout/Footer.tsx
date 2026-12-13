import React from "react";
import { Box, Container, Typography } from "@mui/material";

/**
 * Footer Component - Bottom site footer
 *
 * Server Component that displays:
 * - Copyright notice
 * - Current year (dynamically generated)
 * - Site tagline
 *
 * Positioned at the bottom of every page using flex layout
 * (mt: auto in parent container pushes footer to bottom)
 *
 * Server component safe - no client-side state or interactivity
 *
 * @returns JSX.Element - The footer section
 */
export const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      aria-label="footer section"
      sx={{
        py: 0.5,
        px: 1,
        mt: "auto",
        backgroundColor: (theme) => theme.palette.background.paper,
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="body2" color="text.secondary" align="center">
          {"© "}
          {/* The year is computed at build time and again in the browser: it may differ around New Year. */}
          <span suppressHydrationWarning>{new Date().getFullYear()}</span>
          {" Fisco Fiasco | Andrea Lenzi. Tutti i diritti riservati."}
        </Typography>
      </Container>
    </Box>
  );
};
