import React from "react";
import {
  Container,
  Typography,
  Box,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Divider,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FunctionsIcon from "@mui/icons-material/Functions";
import MenuBookIcon from "@mui/icons-material/MenuBook";

import { NumberedBadge } from "@/components/common/NumberedBadge";
import type { ExplanationCopy } from "@/content/explanationCopy";

/**
 * Props for ExplanationContent component
 */
interface ExplanationContentProps {
  /** Static copy content for the explanation page */
  copy: ExplanationCopy;
}

/**
 * Server Component that renders the Explanation page content
 * Accepts static content as props for full SSG optimization
 * Displays algorithm steps and fiscal glossary terms
 *
 * @param props - Component props containing static copy
 * @returns JSX.Element - The rendered Explanation page content
 */
export default function ExplanationContent({ copy }: ExplanationContentProps) {
  return (
    <Container
      maxWidth="md"
      sx={{ py: 6 }}
      aria-label="explanation page container"
    >
      {/* Page Title */}
      <Typography
        variant="h3"
        component="h1"
        gutterBottom
        align="center"
        aria-label="explanation page title"
        sx={{ fontWeight: "bold", mb: 1 }}
        color="primary"
      >
        {copy.title}
      </Typography>
      <Divider sx={{ my: 2 }} />

      {/* Algorithm Explanation Section */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 1,
          mb: 1,
        }}
      >
        <Box
          component="span"
          sx={{
            display: "flex",
            alignItems: "center",
            color: "primary.main",
            mb: 1,
          }}
        >
          <FunctionsIcon fontSize="medium" />
        </Box>
        <Typography
          variant="h5"
          gutterBottom={false}
          aria-label="explanation page algorithm title"
          color="text.primary"
          sx={{ fontWeight: "bold", mb: 1 }}
        >
          {copy.algorithmTitle}
        </Typography>
      </Box>
      <Typography variant="body1" sx={{ mb: 1, color: "text.secondary" }}>
        {copy.algorithmDescription}
      </Typography>
      <List sx={{ mb: 4 }}>
        {copy.algorithm.map((step, index) => (
          <ListItem key={step.title} sx={{ alignItems: "flex-start", py: 1.5 }}>
            <NumberedBadge number={index + 1} />
            <ListItemText
              primary={
                <Typography component="span" sx={{ fontWeight: "bold" }}>
                  {step.title}
                </Typography>
              }
              secondary={step.content}
            />
          </ListItem>
        ))}
      </List>
      <Divider sx={{ my: 3 }} />

      {/* Glossary Section */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 1,
          mb: 1,
        }}
      >
        <Box
          component="span"
          sx={{
            display: "flex",
            alignItems: "center",
            color: "primary.main",
            mb: 1,
          }}
        >
          <MenuBookIcon fontSize="medium" />
        </Box>
        <Typography
          variant="h5"
          gutterBottom={false}
          aria-label="explanation page glossary title"
          color="text.primary"
          sx={{ fontWeight: "bold", mb: 1 }}
        >
          {copy.glossaryTitle}
        </Typography>
      </Box>
      <Typography variant="body1" sx={{ mb: 3, color: "text.secondary" }}>
        {copy.glossaryDescription}
      </Typography>
      {copy.glossary.map((c, i) => (
        <Accordion key={i} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography sx={{ fontWeight: "bold", color: "secondary.main" }}>
              {c.title}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
              {c.content}
            </Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </Container>
  );
}
