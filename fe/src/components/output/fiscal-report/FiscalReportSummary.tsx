import { Box, Paper, Typography, useTheme } from "@mui/material";

import { formatCurrency } from "@/utils/formatters";

import { getDataSurfaceStyles } from "../surfaceStyles";
import { SummaryItem } from "./types";

/**
 * Props for the FiscalReportSummary component, defining the structure of the data it expects to receive.
 * - items: An array of summary items, where each item contains a label and a value to be displayed in the summary.
 */
interface FiscalReportSummaryProps {
  items: SummaryItem[];
}

/**
 * Component for rendering a summary of the fiscal report.
 * It displays multiple summary items, each with a label and a value.
 *
 * @param items - An array of summary items to be displayed.
 * @returns A JSX element representing the fiscal report summary.
 */
export function FiscalReportSummary({ items }: FiscalReportSummaryProps) {
  const theme = useTheme();
  const surfaceStyles = getDataSurfaceStyles(theme);

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        mb: 3,
      }}
    >
      {items.map((item) => (
        <Paper
          key={item.label}
          variant="outlined"
          sx={{
            px: 2,
            py: 1.5,
            minWidth: 220,
            flex: "1 1 220px",
            bgcolor: surfaceStyles.surfaceBg,
            borderColor: surfaceStyles.surfaceBorder,
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: "secondary.main", fontWeight: 600 }}
          >
            {item.label}
          </Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {item.label === "Mesi" ? item.value : formatCurrency(item.value)}
          </Typography>
        </Paper>
      ))}
    </Box>
  );
}
