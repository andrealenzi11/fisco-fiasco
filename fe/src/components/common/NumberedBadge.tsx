import React from "react";
import { Box } from "@mui/material";

/**
 * Props for NumberedBadge component
 */
interface NumberedBadgeProps {
  /** The number to display in the badge */
  number: number;
}

/**
 * NumberedBadge Component - Circular numbered badge
 *
 * Displays a number inside a circular badge styled with secondary color
 * Used for step numbering in lists (e.g., algorithm steps)
 * Server component safe - no client-side state
 *
 * Styling:
 * - Circular shape (border-radius: 50%)
 * - Fixed size (32x32px)
 * - Secondary theme color
 * - Bold font
 * - Right margin for spacing
 *
 * @param props - Component props containing the number
 * @returns JSX.Element - Circular numbered badge
 */
export const NumberedBadge: React.FC<NumberedBadgeProps> = ({ number }) => (
  <Box
    component="span"
    sx={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 32,
      height: 32,
      borderRadius: "50%",
      bgcolor: "secondary.main",
      color: "secondary.contrastText",
      fontWeight: "bold",
      fontSize: "0.875rem",
      mr: 2,
      mt: 0.5,
    }}
  >
    {number}
  </Box>
);
