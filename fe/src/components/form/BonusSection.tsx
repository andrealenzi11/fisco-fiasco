"use client";

import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import {
  Box,
  Grid,
  InputAdornment,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";

import { InfoTooltip } from "../common/InfoTooltip";
import { SectionCard } from "../common/SectionCard";
import { renderTooltipContent } from "../common/tooltipContent";
import { FiscoFormState } from "../../types";
import type { HomeCopy } from "@/content/homeCopy";

// Props interface for BonusSection component
type BonusSectionProps = {
  control: Control<FiscoFormState>;
  errors: FieldErrors<FiscoFormState>;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  copy: HomeCopy["form"]["bonus"];
};

/* BonusSection Component
 * Renders the bonus section of the fiscal form, allowing users to input
 * information about gross bonus amount, previous year's RAL, and substitute tax rate.
 */
export const BonusSection: React.FC<BonusSectionProps> = ({
  control,
  errors,
  expanded,
  onExpandedChange,
  copy,
}) => {
  // Theme hook for consistent styling
  const theme = useTheme();

  // Main render
  return (
    <SectionCard
      theme={theme}
      title={copy.title}
      icon={<CardGiftcardIcon />}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        {copy.description.map((line, index) => (
          <React.Fragment key={`bonus-description-${index}`}>
            {line}
            {index < copy.description.length - 1 && <br />}
          </React.Fragment>
        ))}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* Gross Bonus Amount Input Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="bonus_gross_amount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.grossAmount.label}
                  fullWidth
                  type="number"
                  error={!!errors.bonus_gross_amount}
                  helperText={errors.bonus_gross_amount?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">€</InputAdornment>
                      ),
                    },
                    htmlInput: {
                      min: 0,
                      max: 10_000_000,
                      step: 1,
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.grossAmount.tooltip)}
            />
          </Box>
        </Grid>

        {/* Previous Year's RAL Input Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="bonus_ral_previous_year"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.previousRal.label}
                  fullWidth
                  type="number"
                  error={!!errors.bonus_ral_previous_year}
                  helperText={errors.bonus_ral_previous_year?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">€</InputAdornment>
                      ),
                    },
                    htmlInput: {
                      min: 0,
                      max: 10_000_000,
                      step: 1,
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.previousRal.tooltip)}
            />
          </Box>
        </Grid>

        {/* Substitute Tax Rate Input Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="bonus_substitute_tax_rate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.substituteTaxRate.label}
                  fullWidth
                  type="number"
                  error={!!errors.bonus_substitute_tax_rate}
                  helperText={errors.bonus_substitute_tax_rate?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">%</InputAdornment>
                      ),
                    },
                    htmlInput: {
                      min: 0,
                      max: 50,
                      step: 0.1,
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.substituteTaxRate.tooltip)}
            />
          </Box>
        </Grid>
      </Grid>
    </SectionCard>
  );
};
