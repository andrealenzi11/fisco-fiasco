"use client";

import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import {
  Box,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import PercentIcon from "@mui/icons-material/Percent";

import { InfoTooltip } from "../common/InfoTooltip";
import { SectionCard } from "../common/SectionCard";
import { renderTooltipContent } from "../common/tooltipContent";
import { FiscoFormState, Region } from "../../types";
import type { HomeCopy } from "@/content/homeCopy";

// Props interface for RatesSection component
type RatesSectionProps = {
  control: Control<FiscoFormState>;
  errors: FieldErrors<FiscoFormState>;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  copy: HomeCopy["form"]["rates"];
};

/* RatesSection Component
 * Renders the rates section of the fiscal form, allowing users to input
 * INPS tax rate, select their region, and input municipal tax rate.
 */
export const RatesSection: React.FC<RatesSectionProps> = ({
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
      icon={<PercentIcon />}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        {copy.description.map((line, index) => (
          <React.Fragment key={`rates-description-${index}`}>
            {line}
            {index < copy.description.length - 1 && <br />}
          </React.Fragment>
        ))}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* INPS Tax Rate Input Field */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="inps_tax_rate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.inpsTaxRate.label}
                  autoComplete="off"
                  fullWidth
                  type="number"
                  error={!!errors.inps_tax_rate}
                  helperText={errors.inps_tax_rate?.message}
                  slotProps={{
                    htmlInput: {
                      min: 0,
                      max: 50,
                      step: 0.1,
                    },
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">%</InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.inpsTaxRate.tooltip)}
            />
          </Box>
        </Grid>

        {/* Region Selection Field */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="region"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label={copy.fields.region.label}
                  autoComplete="address-level1"
                  fullWidth
                  error={!!errors.region}
                  helperText={errors.region?.message}
                  slotProps={{
                    inputLabel: { htmlFor: "region" },
                    select: { inputProps: { id: "region" } },
                  }}
                >
                  {Object.values(Region).map((r) => (
                    <MenuItem key={r} value={r}>
                      {r}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.region.tooltip)}
            />
          </Box>
        </Grid>

        {/* Municipal Tax Rate Input Field */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="municipal_tax_rate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.municipalTaxRate.label}
                  autoComplete="off"
                  fullWidth
                  type="number"
                  error={!!errors.municipal_tax_rate}
                  helperText={errors.municipal_tax_rate?.message}
                  slotProps={{
                    htmlInput: {
                      min: 0,
                      max: 2,
                      step: 0.1,
                    },
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">%</InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.municipalTaxRate.tooltip)}
            />
          </Box>
        </Grid>
      </Grid>
    </SectionCard>
  );
};
