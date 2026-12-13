"use client";

import React, { useState } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
  Theme,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

/**
 * Props for SectionCard component
 */
interface SectionCardProps {
  /** MUI theme object for styling */
  theme: Theme;
  /** Section title displayed in the header */
  title: string;
  /** Optional icon element to display next to title */
  icon?: React.ReactNode;
  /** Content to display inside the expandable section */
  children: React.ReactNode;
  /** Whether the section is expanded by default when uncontrolled (default: true) */
  defaultExpanded?: boolean;
  /** Controlled expansion state: when set, the parent owns the open/closed state */
  expanded?: boolean;
  /** Called with the requested state when the user toggles the section */
  onExpandedChange?: (expanded: boolean) => void;
}

/**
 * SectionCard Component - Expandable accordion section
 *
 * Provides consistent styling for form sections with:
 * - Collapsible/expandable behavior
 * - Icon + title header
 * - Configurable default state
 * - Rounded corners and outlined border
 *
 * Used to organize form fields into logical groups
 * Client component for interactive expand/collapse
 *
 * @param props - Component props
 * @returns JSX.Element - Accordion section card
 */
export const SectionCard: React.FC<SectionCardProps> = ({
  theme,
  title,
  icon,
  children,
  defaultExpanded = true,
  expanded: controlledExpanded,
  onExpandedChange,
}) => {
  /** Internal state, used only when the parent does not control the section */
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;

  const handleChange = (_event: React.SyntheticEvent, next: boolean) => {
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  return (
    <Accordion
      expanded={expanded}
      onChange={handleChange}
      variant="outlined"
      sx={{
        mb: 4,
        borderRadius: 2,
        "&:before": {
          display: "none",
        },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          backgroundColor:
            theme.palette.mode === "dark" ? "#404040" : "#E5E7EB",
          borderBottom: expanded ? "1px solid" : "none",
          borderColor: "divider",
          color: theme.palette.text.primary,
          "&:hover": {
            backgroundColor:
              theme.palette.mode === "dark" ? "#404040" : "#E5E7EB",
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {icon && (
            <Box
              component="span"
              sx={{ display: "flex", color: theme.palette.primary.main }}
            >
              {icon}
            </Box>
          )}
          <Typography
            variant="h6"
            sx={{ color: theme.palette.text.primary, fontWeight: "bold" }}
          >
            {title}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 3 }}>{children}</AccordionDetails>
    </Accordion>
  );
};
