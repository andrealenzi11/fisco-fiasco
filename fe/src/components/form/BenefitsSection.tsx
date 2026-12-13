"use client";

import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import {
  Box,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  Radio,
  RadioGroup,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";

import { InfoTooltip } from "../common/InfoTooltip";
import { SectionCard } from "../common/SectionCard";
import { renderTooltipContent } from "../common/tooltipContent";
import { FiscoFormState } from "../../types";
import type { HomeCopy } from "@/content/homeCopy";

// Props interface for BenefitsSection component
type BenefitsSectionProps = {
  control: Control<FiscoFormState>;
  errors: FieldErrors<FiscoFormState>;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  copy: HomeCopy["form"]["benefits"];
};

/* BenefitsSection Component
 * Renders the benefits section of the fiscal form, allowing users to input
 * information about dependent work days, other income, dependents, and
 * brain gain status.
 */
export const BenefitsSection: React.FC<BenefitsSectionProps> = ({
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
      icon={<LocalOfferIcon />}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        {copy.description.map((line, index) => (
          <React.Fragment key={`benefits-description-${index}`}>
            {line}
            {index < copy.description.length - 1 && <br />}
          </React.Fragment>
        ))}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* Dependent Work Days Input Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="dependent_work_days"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.dependentWorkDays.label}
                  fullWidth
                  type="number"
                  error={!!errors.dependent_work_days}
                  helperText={errors.dependent_work_days?.message}
                  slotProps={{
                    htmlInput: {
                      min: 0,
                      max: 365,
                      step: 1,
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.dependentWorkDays.tooltip)}
            />
          </Box>
        </Grid>

        {/* Other Income Input Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="other_income"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.otherIncome.label}
                  fullWidth
                  type="number"
                  error={!!errors.other_income}
                  helperText={errors.other_income?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">€</InputAdornment>
                      ),
                    },
                    htmlInput: {
                      min: 0,
                      max: 1_000_000,
                      step: 1,
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.otherIncome.tooltip)}
            />
          </Box>
        </Grid>

        {/* Dependents Section Header */}
        <Grid size={{ xs: 12 }}>
          <Divider sx={{ my: 1 }} />
          <Typography variant="subtitle2" gutterBottom>
            {copy.dependentsTitle}
          </Typography>
        </Grid>

        {/* Dependent Spouse Checkbox */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <FormControlLabel
              control={
                <Controller
                  name="has_suitable_dependent_spouse"
                  control={control}
                  render={({ field }) => (
                    <Checkbox {...field} checked={field.value} />
                  )}
                />
              }
              label={copy.fields.spouse.label}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.spouse.tooltip)}
            />
          </Box>
        </Grid>

        {/* Number of Dependent Children Input Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="num_suitable_dependent_children"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.children.label}
                  fullWidth
                  type="number"
                  error={!!errors.num_suitable_dependent_children}
                  helperText={errors.num_suitable_dependent_children?.message}
                  slotProps={{
                    htmlInput: {
                      min: 0,
                      max: 20,
                      step: 1,
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.children.tooltip)}
            />
          </Box>
        </Grid>

        {/* Brain Gain Radio Group */}
        <Grid size={{ xs: 12 }}>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <Typography variant="subtitle2">
              {copy.fields.brainGain.title}
            </Typography>
            <InfoTooltip
              text={renderTooltipContent(copy.fields.brainGain.tooltip)}
            />
          </Box>
          <Controller
            name="brain_gain_case_flag"
            control={control}
            render={({ field }) => (
              <RadioGroup {...field} row>
                <FormControlLabel
                  value="no"
                  control={<Radio id="brain-gain-no" />}
                  label={copy.fields.brainGain.options.no}
                />
                <FormControlLabel
                  value="yes_no_children"
                  control={<Radio id="brain-gain-yes-no-children" />}
                  label={copy.fields.brainGain.options.yesNoChildren}
                />
                <FormControlLabel
                  value="yes_with_children"
                  control={<Radio id="brain-gain-yes-with-children" />}
                  label={copy.fields.brainGain.options.yesWithChildren}
                />
              </RadioGroup>
            )}
          />
        </Grid>

        {/* tax_credits */}
        <Grid size={{ xs: 12 }}>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="tax_credits"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.taxCredits.label}
                  fullWidth
                  type="number"
                  error={!!errors.tax_credits}
                  helperText={errors.tax_credits?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">€</InputAdornment>
                      ),
                    },
                    htmlInput: {
                      min: 0,
                      max: 1_000_000,
                      step: 1,
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.taxCredits.tooltip)}
            />
          </Box>
        </Grid>
      </Grid>
    </SectionCard>
  );
};
