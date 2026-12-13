import { useState } from "react";
import {
  Box,
  Collapse,
  Divider,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";

import { formatCurrency } from "@/utils/formatters";

import { getDataSurfaceStyles } from "../surfaceStyles";
import { MobileScenarioSection } from "./types";

/**
 * Props for the FiscalReportMobileView component, defining the structure of the data it expects to receive.
 * - netSalary: An array of net salary values for each scenario.
 * - scenarioSections: A 2D array of sections for each scenario, where each section contains detailed breakdowns.
 */
interface FiscalReportMobileViewProps {
  netSalary: number[];
  scenarioSections: MobileScenarioSection[][];
}

/**
 * Component for rendering the fiscal report in a mobile view.
 * It displays multiple scenarios, each with its respective sections and detailed breakdowns.
 * Users can expand or collapse each scenario and section to view more detailed information.
 *
 * @param netSalary - An array of net salary values for each scenario.
 * @param scenarioSections - A 2D array of sections for each scenario, where each section contains detailed breakdowns.
 * @returns A JSX element representing the fiscal report in a mobile view.
 */
export function FiscalReportMobileView({
  netSalary,
  scenarioSections,
}: FiscalReportMobileViewProps) {
  const theme = useTheme();
  const surfaceStyles = getDataSurfaceStyles(theme);
  const [openScenarios, setOpenScenarios] = useState<Record<number, boolean>>(
    {},
  );
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleScenario = (scenarioIndex: number) => {
    setOpenScenarios((prev) => ({
      ...prev,
      [scenarioIndex]: !(prev[scenarioIndex] ?? true),
    }));
  };

  const toggleSection = (scenarioIndex: number, sectionKey: string) => {
    const key = `${scenarioIndex}-${sectionKey}`;

    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <Box sx={{ display: "grid", gap: 2, mb: 2 }}>
      {scenarioSections.map((sections, index) => {
        const isScenarioOpen = openScenarios[index] ?? true;

        return (
          <Paper
            key={index}
            variant="outlined"
            sx={{
              overflow: "hidden",
              borderRadius: 2,
              bgcolor: surfaceStyles.surfaceBg,
              borderColor: surfaceStyles.surfaceBorder,
            }}
          >
            <Box
              onClick={() => toggleScenario(index)}
              role="button"
              aria-expanded={isScenarioOpen}
              sx={{
                px: 2,
                py: 1.5,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 2,
                cursor: "pointer",
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {`Scenario #${index + 1}`}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box sx={{ textAlign: "right" }}>
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    Reddito Netto
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {formatCurrency(netSalary[index])}
                  </Typography>
                </Box>
                <Typography
                  component="span"
                  sx={{
                    fontSize: 18,
                    lineHeight: 1,
                    opacity: 0.9,
                  }}
                >
                  {isScenarioOpen ? "▾" : "▸"}
                </Typography>
              </Box>
            </Box>

            <Collapse in={isScenarioOpen} timeout="auto">
              <Box sx={{ p: 2, bgcolor: surfaceStyles.surfaceBg }}>
                {sections.map((section, sectionIndex) => {
                  const sectionStateKey = `${index}-${section.key}`;

                  return (
                    <Box key={section.title}>
                      {sectionIndex > 0 && <Divider sx={{ my: 2 }} />}
                      <Box
                        onClick={
                          section.expandable
                            ? () => toggleSection(index, section.key)
                            : undefined
                        }
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 2,
                          px: 1.5,
                          py: 1.25,
                          borderRadius: 1.5,
                          bgcolor: surfaceStyles.surfaceAltBg,
                          cursor: section.expandable ? "pointer" : "default",
                        }}
                      >
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography
                            variant="overline"
                            sx={{ color: "secondary.main", fontWeight: 700 }}
                          >
                            {section.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: "text.primary" }}
                          >
                            {formatCurrency(section.value)}
                          </Typography>
                        </Box>
                        {section.expandable && (
                          <Typography
                            component="span"
                            sx={{
                              color: "text.secondary",
                              fontSize: 18,
                              lineHeight: 1,
                              pt: 0.5,
                            }}
                          >
                            {openSections[sectionStateKey] ? "▾" : "▸"}
                          </Typography>
                        )}
                      </Box>
                      {section.expandable && (
                        <Collapse
                          in={Boolean(openSections[sectionStateKey])}
                          timeout="auto"
                          unmountOnExit
                        >
                          <Box
                            sx={{
                              display: "grid",
                              gap: 1.25,
                              mt: 1.5,
                              px: 1.5,
                              py: 1.25,
                              borderRadius: 1.5,
                              bgcolor: surfaceStyles.surfaceBg,
                              border: 1,
                              borderColor: surfaceStyles.surfaceBorder,
                            }}
                          >
                            {section.rows.map((row) => (
                              <Box
                                key={row.label}
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "flex-start",
                                  gap: 2,
                                }}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: "text.secondary",
                                    flex: 1,
                                    minWidth: 0,
                                  }}
                                >
                                  {row.label}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 600,
                                    color: "text.secondary",
                                    textAlign: "right",
                                    wordBreak: "break-word",
                                  }}
                                >
                                  {formatCurrency(row.value)}
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        </Collapse>
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Collapse>
          </Paper>
        );
      })}
    </Box>
  );
}
