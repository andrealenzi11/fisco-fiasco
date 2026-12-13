"use client";

import React from "react";
import { Controller, Control, FieldErrors } from "react-hook-form";
import {
  Box,
  Chip,
  Grid,
  InputAdornment,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";

import { InfoTooltip } from "../common/InfoTooltip";
import { SectionCard } from "../common/SectionCard";
import { renderTooltipContent } from "../common/tooltipContent";
import { FiscoFormState } from "../../types";
import type { HomeCopy } from "@/content/homeCopy";

// Props interface for the IncomeSection component
type IncomeSectionProps = {
  control: Control<FiscoFormState>;
  errors: FieldErrors<FiscoFormState>;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  copy: HomeCopy["form"]["income"];
};

/* IncomeSection Component
   Renders the income section of the fiscal form, allowing users to input their
   annual gross income (RAL) and select the number of monthly payments.
*/
export const IncomeSection: React.FC<IncomeSectionProps> = ({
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
      icon={<AccountBalanceWalletIcon />}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        {copy.description.map((line, index) => (
          <React.Fragment key={`income-description-${index}`}>
            {line}
            {index < copy.description.length - 1 && <br />}
          </React.Fragment>
        ))}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* RAL Input Field */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="ral"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.fields.ral.label}
                  fullWidth
                  type="number"
                  error={!!errors.ral}
                  helperText={errors.ral?.message}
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
            <InfoTooltip text={renderTooltipContent(copy.fields.ral.tooltip)} />
          </Box>
        </Grid>

        {/* Number of Months Selection */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Box sx={{ width: "100%" }}>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                {copy.fields.months.label}
              </Typography>
              <Controller
                name="num_months"
                control={control}
                render={({ field }) => (
                  <Box
                    sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 0.5 }}
                  >
                    {copy.fields.months.options.map((months) => (
                      <Chip
                        key={months}
                        label={months}
                        onClick={() => field.onChange(months)}
                        color="default"
                        variant={field.value === months ? "filled" : "outlined"}
                        sx={
                          field.value === months
                            ? {
                                bgcolor: "primary.main",
                                color: "text.primary",
                                fontWeight: "bold",
                              }
                            : undefined
                        }
                      />
                    ))}
                  </Box>
                )}
              />
            </Box>
            <InfoTooltip
              text={renderTooltipContent(copy.fields.months.tooltip)}
            />
          </Box>
        </Grid>
      </Grid>
    </SectionCard>
  );
};
