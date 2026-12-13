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
import SavingsIcon from "@mui/icons-material/Savings";

import { InfoTooltip } from "../common/InfoTooltip";
import { SectionCard } from "../common/SectionCard";
import { renderTooltipContent } from "../common/tooltipContent";
import { FiscoFormState } from "../../types";
import { MAX_PENSION_SCENARIOS } from "@/domain/fiscal/models";
import type { HomeCopy } from "@/content/homeCopy";

// Props interface for PensionSection component
type PensionSectionProps = {
  control: Control<FiscoFormState>;
  errors: FieldErrors<FiscoFormState>;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  copy: HomeCopy["form"]["pension"];
};

/* PensionSection Component
 *  Renders the pension fund section of the fiscal form, allowing users to input
 *  their personal and company contributions to the pension fund.
 */
export const PensionSection: React.FC<PensionSectionProps> = ({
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
      icon={<SavingsIcon />}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        gutterBottom
        sx={{ mb: 4 }}
      >
        {copy.description.map((line, index) => (
          <React.Fragment key={`pension-description-${index}`}>
            {line}
            {index < copy.description.length - 1 && <br />}
          </React.Fragment>
        ))}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* Personal Contributions Inputs (one per scenario) */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="subtitle2" sx={{ mb: 2 }} gutterBottom>
            {copy.personalContribution.title}
          </Typography>
          {Array.from({ length: MAX_PENSION_SCENARIOS }, (_, index) => (
            <Box
              key={index}
              sx={{ display: "flex", alignItems: "center", mb: 2 }}
            >
              <Typography variant="caption" sx={{ width: 30, mr: 1 }}>
                #{index + 1}
              </Typography>
              <Controller
                name={`pf_employee_contributions.${index}`}
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                    label={`${copy.personalContribution.scenarioLabelPrefix} ${index + 1}`}
                    size="small"
                    fullWidth
                    type="number"
                    placeholder={index === 0 ? "0" : "Vuoto"}
                    error={!!errors.pf_employee_contributions?.[index]}
                    helperText={
                      errors.pf_employee_contributions?.[index]?.message
                    }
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
              {index === 0 ? (
                <InfoTooltip
                  text={renderTooltipContent(
                    copy.personalContribution.firstTooltip,
                  )}
                />
              ) : (
                <InfoTooltip
                  text={renderTooltipContent({
                    ...copy.personalContribution.optionalTooltip,
                    paragraphs:
                      copy.personalContribution.optionalTooltip.paragraphs?.map(
                        (paragraph) =>
                          paragraph.replace("{index}", String(index + 1)),
                      ),
                  })}
                />
              )}
            </Box>
          ))}
        </Grid>

        {/* Company Contribution Input Field */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="subtitle2" sx={{ mb: 2 }} gutterBottom>
            {copy.companyContribution.title}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Controller
              name="pf_company_contribution"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={copy.companyContribution.label}
                  fullWidth
                  type="number"
                  error={!!errors.pf_company_contribution}
                  helperText={errors.pf_company_contribution?.message}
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
              text={renderTooltipContent(copy.companyContribution.tooltip)}
            />
          </Box>
        </Grid>
      </Grid>
    </SectionCard>
  );
};
