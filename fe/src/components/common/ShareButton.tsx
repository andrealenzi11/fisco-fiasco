"use client";

import React, { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import ShareIcon from "@mui/icons-material/Share";

import { SITE_URL } from "@/config/site";

/**
 * Props for ShareButton component
 */
type ShareButtonProps = {
  /** URL to share (defaults to the public URL of the site) */
  url?: string;
  /** Text content for sharing (default: "Dai un'occhiata a Fisco Fiasco") */
  text?: string;
  /** Title for the shared content (default: "Fisco Fiasco") */
  title?: string;
  /** Button label text (default: "Condividi") */
  label?: string;
  /** Label shown when link is copied (default: "Link copiato negli appunti") */
  copiedLabel?: string;
  /** Whether to show the copied confirmation hint (default: true) */
  showCopiedHint?: boolean;
};

/**
 * ShareButton Component - Client Component for Web Share API integration
 *
 * Provides multiple sharing fallbacks:
 * 1. Web Share API (mobile/supported browsers)
 * 2. Clipboard API (desktop browsers)
 * 3. Email client (ultimate fallback)
 *
 * Displays visual feedback when link is copied to clipboard
 * Optimized for SSG by keeping share logic isolated in client component
 *
 * @param props - ShareButton properties
 * @returns JSX.Element - The share button with feedback
 */
export const ShareButton: React.FC<ShareButtonProps> = ({
  url,
  text = "Dai un'occhiata a Fisco Fiasco",
  title = "Fisco Fiasco",
  label = "Condividi",
  copiedLabel = "Link copiato negli appunti",
  showCopiedHint = true,
}) => {
  /** State to track if link was successfully copied to clipboard */
  const [shareCopied, setShareCopied] = useState(false);

  /**
   * Handles the share action with multiple fallbacks:
   * 1. Attempts Web Share API (if available)
   * 2. Falls back to Clipboard API
   * 3. Falls back to mailto link
   */
  const handleShare = async () => {
    // `window.location.origin` would drop the GitHub Pages base path.
    const resolvedUrl = url || SITE_URL;

    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text,
          url: resolvedUrl,
        });
        return;
      }
    } catch (err) {
      // The user dismissed the share sheet: nothing to do.
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      // Any other failure: fall back to clipboard
    }

    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      const mailto = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n${resolvedUrl}`)}`;
      window.location.href = mailto;
    }
  };

  // Main render of the ShareButton component
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Button
        variant="outlined"
        color="secondary"
        startIcon={<ShareIcon />}
        onClick={handleShare}
      >
        {label}
      </Button>
      {showCopiedHint && shareCopied && (
        <Typography variant="caption" color="success.main">
          {copiedLabel}
        </Typography>
      )}
    </Box>
  );
};
