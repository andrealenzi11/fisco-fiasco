"use client";

import React, { useState } from "react";
import { IconButton, Snackbar, Alert } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

/**
 * Props for CopyButton component
 */
interface CopyButtonProps {
  /** Text to copy to clipboard */
  text: string;
  /** Label for the success message */
  label: string;
  /** Optional icon size */
  size?: "small" | "medium" | "large";
}

/**
 * Client Component that handles copying text to clipboard
 * Provides visual feedback through a snackbar notification
 * Optimized for SSG by keeping interactivity isolated
 *
 * @param props - Component props
 * @returns JSX.Element - The copy button with snackbar
 */
export function CopyButton({ text, label, size = "small" }: CopyButtonProps) {
  // State for managing snackbar visibility and message
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  /**
   * Handles copying text to clipboard and showing confirmation
   */
  const handleCopy = async () => {
    try {
      // Throws synchronously when `navigator.clipboard` is missing (insecure
      // context) and rejects when access is denied: both are caught here.
      await navigator.clipboard.writeText(text);
      setSnackbarOpen(true);
    } catch {
      // Clipboard unavailable or denied: nothing to confirm.
    }
  };

  /**
   * Handles closing the snackbar notification
   */
  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <>
      <IconButton
        size={size}
        onClick={handleCopy}
        sx={{ p: 0.5 }}
        aria-label={`Copia ${label}`}
      >
        <ContentCopyIcon fontSize={size} />
      </IconButton>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity="success"
          sx={{ width: "100%" }}
        >
          {label} copiato negli appunti!
        </Alert>
      </Snackbar>
    </>
  );
}
