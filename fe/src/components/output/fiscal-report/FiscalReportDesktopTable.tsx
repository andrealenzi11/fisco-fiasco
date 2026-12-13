import { Fragment, useState } from "react";
import {
  Box,
  Collapse,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
} from "@mui/material";

import { formatCurrency } from "@/utils/formatters";

import { getDataSurfaceStyles } from "../surfaceStyles";
import { DesktopSection, DesktopTableMetrics, FiscalViewData } from "./types";

/**
 * Interface for the props of the FiscalReportDesktopTable component, which is responsible for rendering the fiscal report in a desktop table format.
 * It includes the sections to be displayed, detailed values for each section, layout metrics for the table, and the data to be visualized.
 * This interface defines the structure of the data that the FiscalReportDesktopTable component expects to receive, allowing for type safety and clear documentation of the component's requirements.
 */
interface FiscalReportDesktopTableProps {
  sections: DesktopSection[];
  detailValues: {
    pension: number[][];
    fiscal: number[][];
    bonus: number[][];
  };
  tableMetrics: DesktopTableMetrics;
  viewData: FiscalViewData;
}

/**
 * Interface for the props of the DetailTable component, which is used to render the detailed breakdown of a scenario section in the desktop table view of the fiscal report.
 * It includes the labels for each row, the corresponding values for each scenario, and layout metrics to ensure consistent column widths.
 * This interface defines the structure of the data that the DetailTable component expects to receive, allowing for type safety and clear documentation of the component's requirements.
 */
interface DetailTableProps {
  labels: string[];
  values: number[][];
  scenarioCount: number;
  firstColumnWidth: number;
  scenarioColumnWidth: number;
}

/**
 * Component for rendering the detailed breakdown of a scenario section (e.g., pension, fiscal, bonus) in the desktop table view.
 * It receives the labels for each row, the corresponding values for each scenario, and layout metrics to ensure consistent column widths.
 * The table is styled to match the overall design of the fiscal report and provides a clear presentation of the detailed data when a section is expanded.
 *
 * @param labels - An array of strings representing the labels for each row in the detail table.
 * @param values - A 2D array of numbers where each sub-array corresponds to a row of values for each scenario.
 * @param scenarioCount - The number of scenarios being displayed, used to determine how many columns to render.
 * @param firstColumnWidth - The width percentage for the first column (labels) in the table.
 * @param scenarioColumnWidth - The width percentage for each scenario column in the table.
 * @returns A JSX element representing the detail table for a specific section in the fiscal report.
 */
function DetailTable({
  labels,
  values,
  scenarioCount,
  firstColumnWidth,
  scenarioColumnWidth,
}: DetailTableProps) {
  const theme = useTheme();
  const surfaceStyles = getDataSurfaceStyles(theme);

  return (
    <Box sx={{ py: 1 }}>
      <Table sx={{ tableLayout: "fixed", width: "100%" }}>
        <colgroup>
          <col style={{ width: `${firstColumnWidth}%` }} />
          {Array.from({ length: scenarioCount }).map((_, index) => (
            <col key={index} style={{ width: `${scenarioColumnWidth}%` }} />
          ))}
        </colgroup>
        <TableBody>
          {labels.map((label, rowIndex) => (
            <TableRow
              key={label}
              sx={{
                "& td": {
                  borderRight: 1,
                  borderColor: surfaceStyles.surfaceBorder,
                  bgcolor: surfaceStyles.surfaceAltBg,
                },
                "& td:last-of-type": { borderRight: 0 },
              }}
            >
              <TableCell sx={{ pl: 6 }}>{label}</TableCell>
              {values[rowIndex].map((value, valueIndex) => (
                <TableCell key={valueIndex} align="right">
                  {formatCurrency(value)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}

/**
 * Component for rendering the fiscal report in a desktop table format.
 * It displays multiple sections (e.g., pension, fiscal, bonus) with their respective totals and allows users to expand each section to view detailed breakdowns for each scenario.
 * The component uses Material-UI's Table components for layout and styling, ensuring a consistent and responsive design.
 * It manages the state of which sections are expanded and formats currency values appropriately for display.
 *
 * @param sections - An array of section objects, each containing a key, title, totals for each scenario, and rows for detailed breakdowns.
 * @param detailValues - An object containing 2D arrays of values for the detailed breakdowns of each section.
 * @param tableMetrics - An object containing layout metrics for the table, such as column widths.
 * @param viewData - An object containing the data to be displayed in the table, including scenarios and calculated values.
 * @returns A JSX element representing the fiscal report in a desktop table format.
 */
export function FiscalReportDesktopTable({
  sections,
  detailValues,
  tableMetrics,
  viewData,
}: FiscalReportDesktopTableProps) {
  const theme = useTheme();
  const surfaceStyles = getDataSurfaceStyles(theme);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const scenarios = viewData.pfEmployeeContr;
  const [pensionSection, ...remainingSections] = sections;

  const toggleSection = (sectionKey: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{
        mb: 2,
        overflowX: "auto",
        bgcolor: surfaceStyles.surfaceBg,
        borderColor: surfaceStyles.surfaceBorder,
      }}
    >
      <Table
        sx={{
          tableLayout: "fixed",
          width: "100%",
          minWidth: tableMetrics.minWidth,
        }}
      >
        <colgroup>
          <col style={{ width: `${tableMetrics.firstColumnWidth}%` }} />
          {scenarios.map((_, index) => (
            <col
              key={index}
              style={{ width: `${tableMetrics.scenarioColumnWidth}%` }}
            />
          ))}
        </colgroup>

        <TableHead>
          <TableRow
            sx={{
              bgcolor: "primary.main",
              opacity: 0.8,
              "& th": {
                borderRight: 1,
                borderColor: "divider",
                color: "#FFFFFF",
              },
              "& th:last-of-type": { borderRight: 0 },
            }}
          >
            <TableCell
              sx={{ fontWeight: "bold", color: "#FFFFFF", opacity: 1 }}
            >
              Scenario
            </TableCell>
            {scenarios.map((_, index) => (
              <TableCell
                key={index}
                align="right"
                sx={{ fontWeight: "bold", color: "#FFFFFF", opacity: 1 }}
              >
                {`# ${index + 1}`}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody
          sx={{
            "& td:first-of-type": {
              color: "secondary.main",
            },
          }}
        >
          {pensionSection && (
            <Fragment>
              <TableRow
                key={`${pensionSection.key}-summary`}
                hover
                onClick={() => toggleSection(pensionSection.key)}
                sx={{
                  cursor: "pointer",
                  "& td": {
                    borderRight: 1,
                    borderColor: surfaceStyles.surfaceBorder,
                    bgcolor: surfaceStyles.surfaceBg,
                  },
                  "&:hover td": {
                    bgcolor: surfaceStyles.surfaceHoverBg,
                  },
                  "& td:last-of-type": { borderRight: 0 },
                }}
              >
                <TableCell>
                  <Box component="span" sx={{ mr: 1 }}>
                    {openSections[pensionSection.key] ? "▾" : "▸"}
                  </Box>
                  <strong>{pensionSection.title}</strong>
                </TableCell>
                {pensionSection.totals.map((value, index) => (
                  <TableCell key={index} align="right">
                    <strong>{formatCurrency(value)}</strong>
                  </TableCell>
                ))}
              </TableRow>
              <TableRow key={`${pensionSection.key}-details`}>
                <TableCell
                  colSpan={scenarios.length + 1}
                  sx={{
                    p: 0,
                    borderBottom: 0,
                    bgcolor: surfaceStyles.surfaceAltBg,
                    borderColor: surfaceStyles.surfaceBorder,
                  }}
                >
                  <Collapse
                    in={Boolean(openSections[pensionSection.key])}
                    timeout="auto"
                    unmountOnExit
                  >
                    <DetailTable
                      labels={pensionSection.rows}
                      values={detailValues[pensionSection.key]}
                      scenarioCount={scenarios.length}
                      firstColumnWidth={tableMetrics.firstColumnWidth}
                      scenarioColumnWidth={tableMetrics.scenarioColumnWidth}
                    />
                  </Collapse>
                </TableCell>
              </TableRow>
            </Fragment>
          )}

          <TableRow
            sx={{
              "& td": {
                borderRight: 1,
                borderColor: surfaceStyles.surfaceBorder,
                color: "text.primary",
                bgcolor: surfaceStyles.surfaceBg,
              },
              "& td:first-of-type": {
                color: "secondary.main",
              },
              "& td:last-of-type": { borderRight: 0 },
            }}
          >
            <TableCell>
              <strong>Imponibile Fiscale</strong>
            </TableCell>
            {viewData.taxableIncome.map((value, index) => (
              <TableCell key={index} align="right">
                <strong>{formatCurrency(value)}</strong>
              </TableCell>
            ))}
          </TableRow>

          {remainingSections.map((section) => (
            <Fragment key={section.key}>
              <TableRow
                hover
                onClick={() => toggleSection(section.key)}
                sx={{
                  cursor: "pointer",
                  "& td": {
                    borderRight: 1,
                    borderColor: surfaceStyles.surfaceBorder,
                    bgcolor: surfaceStyles.surfaceBg,
                  },
                  "&:hover td": {
                    bgcolor: surfaceStyles.surfaceHoverBg,
                  },
                  "& td:last-of-type": { borderRight: 0 },
                }}
              >
                <TableCell>
                  <Box component="span" sx={{ mr: 1 }}>
                    {openSections[section.key] ? "▾" : "▸"}
                  </Box>
                  <strong>{section.title}</strong>
                </TableCell>
                {section.totals.map((value, index) => (
                  <TableCell key={index} align="right">
                    <strong>{formatCurrency(value)}</strong>
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableCell
                  colSpan={scenarios.length + 1}
                  sx={{
                    p: 0,
                    borderBottom: 0,
                    bgcolor: surfaceStyles.surfaceAltBg,
                    borderColor: surfaceStyles.surfaceBorder,
                  }}
                >
                  <Collapse
                    in={Boolean(openSections[section.key])}
                    timeout="auto"
                    unmountOnExit
                  >
                    <DetailTable
                      labels={section.rows}
                      values={detailValues[section.key]}
                      scenarioCount={scenarios.length}
                      firstColumnWidth={tableMetrics.firstColumnWidth}
                      scenarioColumnWidth={tableMetrics.scenarioColumnWidth}
                    />
                  </Collapse>
                </TableCell>
              </TableRow>
            </Fragment>
          ))}

          <TableRow
            sx={{
              "& td": {
                borderRight: 1,
                borderColor: surfaceStyles.surfaceBorder,
                bgcolor: surfaceStyles.surfaceBg,
              },
              "& td:first-of-type": {
                color: "secondary.main",
              },
              "& td:not(:first-of-type)": {
                color: "primary.main",
              },
              "& td:last-of-type": { borderRight: 0 },
            }}
          >
            <TableCell>
              <strong>Reddito Netto</strong>
            </TableCell>
            {viewData.netSalary.map((value, index) => (
              <TableCell key={index} align="right">
                <strong>{formatCurrency(value)}</strong>
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
}
