import React from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Divider,
  Grid,
} from "@mui/material";
import ContactMailIcon from "@mui/icons-material/ContactMail";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import ShareIcon from "@mui/icons-material/Share";
import PrivacyTipIcon from "@mui/icons-material/PrivacyTip";
import CopyrightIcon from "@mui/icons-material/Copyright";
import NextLink from "next/link";

import { ShareButton } from "@/components/common/ShareButton";
import { CopyButton } from "@/components/common/CopyButton";
import type { AboutCopy } from "@/content/aboutCopy";
import { sanitizeInlineHtml } from "@/utils/sanitizeInlineHtml";

/**
 * Props for AboutContent component
 */
interface AboutContentProps {
  /** Static copy content for the about page */
  copy: AboutCopy;
}

/**
 * Server Component that renders the About page content
 * Accepts static content as props for full SSG optimization
 * Interactive parts (copy button, share button) are delegated to client components
 *
 * @param props - Component props containing static copy
 * @returns JSX.Element - The rendered About page content
 */
export default function AboutContent({ copy }: AboutContentProps) {
  return (
    <Container maxWidth="md" sx={{ py: 6 }} aria-label="about page container">
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        {/* Page Title */}
        <Typography
          variant="h3"
          component="h1"
          align="center"
          gutterBottom
          color="primary"
          aria-label="about page title"
          sx={{ fontWeight: "bold" }}
        >
          {copy.title}
        </Typography>
        <Divider sx={{ my: 2 }} />

        {/* Introduction */}
        <Box
          aria-label="about page introduction"
          sx={{ color: "text.primary", textAlign: "justify" }}
        >
          {copy.introduction.map((paragraph, index) => (
            <Box
              key={index}
              component="p"
              sx={{ mb: 2, fontSize: "1rem", lineHeight: 1.6 }}
              dangerouslySetInnerHTML={{
                __html: sanitizeInlineHtml(paragraph),
              }}
            />
          ))}
          {copy.disclaimer.map((paragraph, index) => (
            <Typography
              key={index}
              variant="body1"
              component="p"
              sx={{ mb: index === copy.disclaimer.length - 1 ? 0 : 2 }}
            >
              {paragraph}
            </Typography>
          ))}
        </Box>
        <Divider sx={{ my: 4 }} />

        {/* Contacts Section */}
        <Box
          sx={{
            mb: 0.5,
            display: "flex",
            alignItems: "center",
            gap: 1,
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
            <ContactMailIcon fontSize="medium" />
          </Box>
          <Typography
            variant="h5"
            gutterBottom={false}
            aria-label="about page contacts title"
            color="text.primary"
            sx={{ fontWeight: "bold", lineHeight: 1.2, mb: 1 }}
          >
            {copy.contactsTitle}
          </Typography>
        </Box>
        <Typography
          variant="body1"
          component="p"
          sx={{ mb: 2 }}
          aria-label="about page contacts description"
        >
          {copy.contactsDescription}
        </Typography>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography
            variant="subtitle1"
            aria-label="about page contact name"
            color="secondary.main"
            sx={{ mb: 0.25, fontWeight: "bold" }}
          >
            {copy.contact.name}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body1" aria-label="about page contact email">
              {copy.contact.email}
            </Typography>
            <CopyButton text={copy.contact.email} label="Email" />
          </Box>
        </Grid>
        <Divider sx={{ my: 4 }} />

        {/* Support Section */}
        <Box sx={{ mt: 4 }}>
          <Box
            sx={{
              mb: 0.5,
              display: "flex",
              alignItems: "center",
              gap: 1,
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
              <VolunteerActivismIcon fontSize="medium" />
            </Box>
            <Typography
              variant="h5"
              gutterBottom={false}
              color="text.primary"
              aria-label="about page support title"
              sx={{ fontWeight: "bold", lineHeight: 1.2, mb: 1 }}
            >
              {copy.supportTitle}
            </Typography>
          </Box>
          {copy.supportDescription.map((paragraph, index) => (
            <Typography
              key={index}
              variant="body1"
              component="p"
              sx={{ mb: 2 }}
              aria-label="about page support description"
            >
              {paragraph}
            </Typography>
          ))}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="subtitle1"
                aria-label="about page support iban label"
                color="secondary.main"
                sx={{ mb: 0.25, fontWeight: "bold" }}
              >
                {copy.supportMethods.iban.label}:
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  variant="body1"
                  aria-label="about page support iban value"
                >
                  {copy.contact.iban}
                </Typography>
                <CopyButton
                  text={copy.contact.iban}
                  label={copy.supportMethods.iban.label}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                variant="subtitle1"
                aria-label="about page support paypal label"
                color="secondary.main"
                sx={{ mb: 0.25, fontWeight: "bold" }}
              >
                {copy.supportMethods.paypal.label}:
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  variant="body1"
                  aria-label="about page support paypal value"
                >
                  {copy.contact.paypal}
                </Typography>
                <CopyButton
                  text={copy.contact.paypal}
                  label={copy.supportMethods.paypal.label}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>
        <Divider sx={{ my: 4 }} />

        {/* Sharing Section */}
        <Box sx={{ mt: 4 }}>
          <Box
            sx={{
              mb: 0.5,
              display: "flex",
              alignItems: "center",
              gap: 1,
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
              <ShareIcon fontSize="medium" />
            </Box>
            <Typography
              variant="h5"
              gutterBottom={false}
              color="text.primary"
              aria-label="about page share title"
              sx={{ fontWeight: "bold", lineHeight: 1.2, mb: 1 }}
            >
              {copy.shareTitle}
            </Typography>
          </Box>
          <Typography
            variant="body1"
            component="p"
            aria-label="about page share description"
            sx={{ mb: 3, mt: 1 }}
          >
            {copy.shareDescription}
          </Typography>
          <ShareButton label={copy.shareButton} />
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Privacy Section */}
        <Box sx={{ mt: 4 }}>
          <Box
            sx={{
              mb: 0.5,
              display: "flex",
              alignItems: "center",
              gap: 1,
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
              <PrivacyTipIcon fontSize="medium" />
            </Box>
            <Typography
              variant="h5"
              gutterBottom={false}
              color="text.primary"
              aria-label="about page privacy title"
              sx={{ fontWeight: "bold", lineHeight: 1.2, mb: 1 }}
            >
              {copy.privacyTitle}
            </Typography>
          </Box>
          <Typography
            variant="body1"
            component="p"
            aria-label="about page privacy description"
            sx={{ mb: 2, mt: 1 }}
          >
            {copy.privacyDescription}
          </Typography>
          <Typography variant="body1" component="p">
            <NextLink
              href="/privacy"
              style={{
                color: "inherit",
                textDecoration: "none",
                fontWeight: "bold",
              }}
            >
              {copy.privacyLinkText}
            </NextLink>
          </Typography>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Intellectual Property Section */}
        <Box sx={{ mt: 4 }}>
          <Box
            sx={{
              mb: 0.5,
              display: "flex",
              alignItems: "center",
              gap: 1,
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
              <CopyrightIcon fontSize="medium" />
            </Box>
            <Typography
              variant="h5"
              gutterBottom={false}
              color="text.primary"
              aria-label="about page intellectual property title"
              sx={{ fontWeight: "bold", lineHeight: 1.2, mb: 1 }}
            >
              {copy.intellectualPropertyTitle}
            </Typography>
          </Box>
          {copy.intellectualPropertyDescription.map((paragraph, index) => (
            <Typography
              key={index}
              variant="body1"
              component="p"
              aria-label="about page intellectual property description"
              sx={{
                mb:
                  index === copy.intellectualPropertyDescription.length - 1
                    ? 0
                    : 2,
                mt: 1,
              }}
            >
              {paragraph}
            </Typography>
          ))}
        </Box>
      </Paper>
    </Container>
  );
}
