import React from "react";
import { Tooltip, IconButton } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";

/**
 * Props for InfoTooltip component
 */
interface InfoTooltipProps {
  /** Content to display in the tooltip (can be string or JSX) */
  text: React.ReactNode;
}

/**
 * InfoTooltip Component - Information icon with tooltip
 *
 * Displays an info icon that shows additional information on hover/focus
 * Used throughout forms to provide contextual help for form fields
 * Server component safe - no client-side state
 *
 * Tooltip styling:
 * - Dark background (#505050)
 * - Large font size (1rem)
 * - Rounded corners (10px)
 * - Shadow for depth
 * - Touch-friendly (enterTouchDelay: 0)
 *
 * @param props - Component props containing tooltip text
 * @returns JSX.Element - Info icon button with tooltip
 */
export const InfoTooltip: React.FC<InfoTooltipProps> = ({ text }) => (
  <Tooltip
    title={text}
    arrow
    enterTouchDelay={0}
    slotProps={{
      tooltip: {
        sx: {
          fontSize: "1rem",
          bgcolor: "#505050",
          color: "common.white",
          boxShadow: 3,
          borderRadius: "10px",
          border: "1px solid",
          borderColor: "background.default",
        },
      },
    }}
  >
    <IconButton
      size="small"
      color="secondary"
      sx={{ ml: 1 }}
      aria-label="Informazioni aggiuntive"
    >
      <InfoIcon fontSize="small" />
    </IconButton>
  </Tooltip>
);
