"use client";

import React, { useMemo } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AssessmentIcon from "@mui/icons-material/Assessment";

import { FiscalReportDesktopTable } from "./fiscal-report/FiscalReportDesktopTable";
import { FiscalReportMobileView } from "./fiscal-report/FiscalReportMobileView";
import { FiscalReportSummary } from "./fiscal-report/FiscalReportSummary";
import {
  buildFiscalViewData,
  getDesktopDetailValues,
  getDesktopSections,
  getDesktopTableMetrics,
  getMobileScenarioSections,
  getSummaryItems,
} from "./fiscal-report/data";
import { FiscalReportSectionProps } from "./fiscal-report/types";

/** FiscalReportSection Component
 * Renders the Fiscal Report section displaying detailed fiscal information
 * based on the selected view mode (yearly or monthly).
 */
export const FiscalReportSection: React.FC<FiscalReportSectionProps> = ({
  fiscalReportResp,
  viewMode,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isCompactDesktop = useMediaQuery(theme.breakpoints.down("md"));
  const isSpaciousDesktop = useMediaQuery(theme.breakpoints.up("lg"));
  const viewData = useMemo(
    () => buildFiscalViewData(fiscalReportResp, viewMode),
    [fiscalReportResp, viewMode],
  );
  const summaryItems = useMemo(() => getSummaryItems(viewData), [viewData]);
  const mobileScenarioSections = useMemo(
    () => getMobileScenarioSections(viewData),
    [viewData],
  );
  const desktopSections = useMemo(
    () => getDesktopSections(viewData),
    [viewData],
  );
  const desktopDetailValues = useMemo(
    () => getDesktopDetailValues(viewData),
    [viewData],
  );
  const desktopTableMetrics = useMemo(
    () =>
      getDesktopTableMetrics(viewData.pfEmployeeContr.length, {
        compact: isCompactDesktop,
        spacious: isSpaciousDesktop,
      }),
    [viewData.pfEmployeeContr.length, isCompactDesktop, isSpaciousDesktop],
  );

  // Main render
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
            <AssessmentIcon />
          </Box>
          <Typography
            variant="h5"
            color="text.primary"
            sx={{ fontWeight: "bold", mb: 1 }}
          >
            {viewMode === "year"
              ? "Report Fiscale Annuale"
              : "Report Fiscale Mensile"}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <FiscalReportSummary items={summaryItems} />

        {isMobile ? (
          <FiscalReportMobileView
            netSalary={viewData.netSalary}
            scenarioSections={mobileScenarioSections}
          />
        ) : (
          <FiscalReportDesktopTable
            sections={desktopSections}
            detailValues={desktopDetailValues}
            tableMetrics={desktopTableMetrics}
            viewData={viewData}
          />
        )}
      </AccordionDetails>
    </Accordion>
  );
};
