"use client";

import React, { useState } from "react";
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Tabs,
  Tab,
  Divider,
} from "@mui/material";
import AddBoxIcon from "@mui/icons-material/AddBox";
import { useRouter } from "next/navigation";

import { useAppStore } from "@/store/useAppStore";
import { FiscalReportSection } from "@/components/output/FiscalReportSection";
import { BonusProductionSection } from "@/components/output/BonusProductionSection";

/*
 * CSR component that displays the results of the fiscal and bonus calculations.
 * It includes tabs to switch between yearly and monthly views.
 * A button is provided to reset the results and start a new calculation.
 */
export default function ResultsPanels() {
  // Access router for navigation, app store for results data, and local state for view mode (year/month)
  const router = useRouter();
  const results = useAppStore((state) => state.results);
  const resetResults = useAppStore((state) => state.resetResults);
  const [viewMode, setViewMode] = useState<"year" | "month">("month");

  // If results are not available, return null to avoid rendering the component
  if (!results.fiscal || !results.bonus) return null;

  // Destructure fiscal and bonus results for easier access
  const { fiscal, bonus } = results;

  // Handler for starting a new calculation: resets results and navigates to the home page
  const handleNewCalculation = () => {
    resetResults();
    router.push("/");
  };

  // Main render of the component
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Page Title */}
      <Typography
        variant="h3"
        component="h1"
        color="primary.main"
        gutterBottom
        sx={{ fontWeight: "bold", textAlign: "center", mb: 4 }}
      >
        Risultati
      </Typography>
      <Divider sx={{ mb: 4 }} />

      {/* View Mode Tabs (Year / Month) */}
      <Paper variant="outlined" sx={{ mb: 3 }}>
        <Tabs
          value={viewMode}
          onChange={(_, v) => setViewMode(v)}
          variant="fullWidth"
          textColor="primary"
          indicatorColor="primary"
          aria-label="Selettore vista anno o mese"
        >
          <Tab
            label="MESE"
            value="month"
            sx={{ borderRight: 1, borderColor: "divider", fontWeight: "bold" }}
          />
          <Tab
            label="ANNO"
            value="year"
            sx={{ borderLeft: 1, borderColor: "divider", fontWeight: "bold" }}
          />
        </Tabs>
      </Paper>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {/* Fiscal Report Section */}
        <FiscalReportSection fiscalReportResp={fiscal} viewMode={viewMode} />

        {/* Conditional Bonus Production Section */}
        {bonus.gross_amount > 0 && <BonusProductionSection bonus={bonus} />}

        {/* New Calculation Button */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<AddBoxIcon />}
            sx={{
              px: 5,
              py: 1.5,
              fontSize: "1rem",
              borderRadius: 10,
            }}
            onClick={handleNewCalculation}
          >
            Nuovo Report
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
