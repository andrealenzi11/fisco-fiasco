import React from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";

import type { PrivacyCopy } from "@/content/privacyCopy";

/**
 * Props for PrivacyContent component
 */
interface PrivacyContentProps {
  /** Static copy content for the privacy page */
  copy: PrivacyCopy;
}

/**
 * Server Component that renders the Privacy page content
 * Accepts static content as props for full SSG optimization
 * Displays GDPR-compliant privacy policy sections
 *
 * @param props - Component props containing static copy
 * @returns JSX.Element - The rendered Privacy page content
 */
export default function PrivacyContent({ copy }: PrivacyContentProps) {
  return (
    <Container
      maxWidth="md"
      sx={{ py: 6 }}
      aria-label="privacy policy container"
    >
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        {/* --- Page Title --- */}
        <Typography
          variant="h3"
          component="h1"
          align="center"
          gutterBottom
          color="primary"
          aria-label="privacy policy title"
          sx={{ fontWeight: "bold" }}
        >
          {copy.title}
        </Typography>
        <Divider sx={{ my: 2 }} />

        {/* --- Introduction --- */}
        <Box aria-label="privacy policy intro" sx={{ color: "text.primary" }}>
          {copy.introduction.map((paragraph, index) => (
            <Typography
              key={index}
              variant="body1"
              component="p"
              sx={{ mb: index === copy.introduction.length - 1 ? 4 : 1 }}
            >
              {paragraph} {index < copy.introduction.length - 1 && <br />}
            </Typography>
          ))}
        </Box>

        {/* --- Privacy Sections --- */}
        {copy.sections.map((section, index) => (
          <Box
            key={index}
            sx={{ mb: 3 }}
            aria-label={`privacy policy section ${index + 1}`}
          >
            <Typography
              variant="h5"
              sx={{ fontWeight: "bold", mb: 1, color: "secondary.main" }}
            >
              {section.title}
            </Typography>
            {section.content.map((paragraph, pIndex) => (
              <Typography
                key={pIndex}
                variant="body1"
                component="p"
                sx={{
                  mb:
                    section.list && pIndex === section.content.length - 1
                      ? 1
                      : 0.5,
                }}
              >
                {paragraph}
                {pIndex < section.content.length - 1 && !section.list && <br />}
              </Typography>
            ))}
            {section.list && (
              <List sx={{ py: 0 }}>
                {section.list.items.map((item, itemIndex) => (
                  <ListItem key={itemIndex} sx={{ py: 0.5 }}>
                    <ListItemText
                      primary={
                        <span>
                          {item.description ? (
                            <strong>{item.title}</strong>
                          ) : (
                            item.title
                          )}
                        </span>
                      }
                      secondary={item.description || undefined}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        ))}

        {/* --- Policy Update date --- */}
        <Box aria-label="privacy policy updates">
          <Typography
            variant="body2"
            color="primary.main"
            align="center"
            sx={{ mt: 4, fontWeight: "bold" }}
          >
            {copy.lastUpdatedMessage}
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}
