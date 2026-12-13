"use client";

import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import {
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  InputAdornment,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import RestaurantIcon from "@mui/icons-material/Restaurant";

import { InfoTooltip } from "../common/InfoTooltip";
import { SectionCard } from "../common/SectionCard";
import { renderTooltipContent } from "../common/tooltipContent";
import { FiscoFormState } from "../../types";
import type { HomeCopy } from "@/content/homeCopy";

// Props interface for MealVouchersSection component
type MealVouchersSectionProps = {
  control: Control<FiscoFormState>;
  errors: FieldErrors<FiscoFormState>;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  copy: HomeCopy["form"]["mealVouchers"];
};

/* MealVouchersSection Component
 * Renders the meal vouchers section of the fiscal form, allowing users to input
 * the daily amount, number of days, and whether they are electronic.
 */
export const MealVouchersSection: React.FC<MealVouchersSectionProps> = ({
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
      icon={<RestaurantIcon />}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        {copy.description.map((line, index) => (
          <React.Fragment key={`meal-vouchers-description-${index}`}>
            {line}
            {index < copy.description.length - 1 && <br />}
          </React.Fragment>
        ))}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* Daily Amount Input Field */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="bp_daily_amount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.dailyAmount.label}
                  fullWidth
                  type="number"
                  error={!!errors.bp_daily_amount}
                  helperText={errors.bp_daily_amount?.message}
                  slotProps={{
                    htmlInput: {
                      min: 0,
                      max: 20,
                      step: 0.5,
                    },
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">€</InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.dailyAmount.tooltip)}
            />
          </Box>
        </Grid>

        {/* Number of Days Input Field */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="bp_num_days"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.numDays.label}
                  fullWidth
                  type="number"
                  error={!!errors.bp_num_days}
                  helperText={errors.bp_num_days?.message}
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
              text={renderTooltipContent(copy.fields.numDays.tooltip)}
            />
          </Box>
        </Grid>

        {/* Electronic Voucher Checkbox */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography component="div" sx={{ mr: 2 }}>
              {copy.fields.electronic.label}
            </Typography>
            <Controller
              name="bp_electronic"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} {...field} />}
                  label={
                    field.value
                      ? copy.fields.electronic.labelTrue
                      : copy.fields.electronic.labelFalse
                  }
                />
              )}
            />
            <InfoTooltip
              text={renderTooltipContent(copy.fields.electronic.tooltip)}
            />
          </Box>
        </Grid>
      </Grid>
    </SectionCard>
  );
};
