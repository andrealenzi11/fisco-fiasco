"use client";

import React from "react";
import { Box } from "@mui/material";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

/**
 * Client Layout Component
 * Wraps the application pages to provide a consistent Header and Footer.
 * This is a Client component because Header uses navigation hooks.
 */
export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        backgroundColor: "background.default",
      }}
    >
      {/* Top Navigation Bar */}
      <Header />

      {/* Main Page Content */}
      <Box
        component="main"
        aria-label="app layout main content"
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </Box>

      {/* Global Footer */}
      <Footer />
    </Box>
  );
}
