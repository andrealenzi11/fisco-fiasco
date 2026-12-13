import React from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Grid,
  Typography,
  Box,
  useTheme,
} from "@mui/material";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";

import type { PerformanceBonusReport } from "../../types";
import { formatCurrency } from "../../utils/formatters";
import { getDataSurfaceStyles } from "./surfaceStyles";

// Interface for component props definition
interface BonusProductionSectionProps {
  bonus: PerformanceBonusReport;
}

/** BonusProductionSection Component
 * Renders the Bonus Production section displaying gross amount,
 * social security contributions, fiscal contributions, and net amount.
 */
export const BonusProductionSection: React.FC<BonusProductionSectionProps> = ({
  bonus,
}) => {
  const theme = useTheme();
  const surfaceStyles = getDataSurfaceStyles(theme);
  const items = [
    { label: "Valore Lordo", value: bonus.gross_amount },
    { label: "Contributi Previdenziali", value: bonus.inps_tax },
    { label: "Contributi Fiscali", value: bonus.fiscal_tax },
    { label: "Valore Netto", value: bonus.net_amount, highlight: true },
  ];

  return (
    <Accordion defaultExpanded={true} sx={{ mb: 2 }}>
      <AccordionSummary
        expandIcon={
          <Box component="span" sx={{ fontSize: 18 }}>
            ▾
          </Box>
        }
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box component="span" sx={{ display: "flex", color: "primary.main" }}>
            <CardGiftcardIcon />
          </Box>
          <Typography
            variant="h5"
            color="text.primary"
            sx={{ fontWeight: "bold", mb: 1 }}
          >
            Bonus di Produzione
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={2}>
          {items.map(({ label, value, highlight }) => (
            <Grid key={label} size={{ xs: 6, md: 3 }}>
              <Box
                sx={{
                  height: "100%",
                  px: 2,
                  py: 1.75,
                  borderRadius: 2,
                  bgcolor: surfaceStyles.surfaceBg,
                  border: 1,
                  borderColor: surfaceStyles.surfaceBorder,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontWeight: "bold", color: "secondary.main" }}
                >
                  {label}
                </Typography>
                <Typography
                  variant="h6"
                  color={highlight ? "primary.main" : undefined}
                  sx={highlight ? { fontWeight: "bold" } : undefined}
                >
                  {formatCurrency(value)}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
};
