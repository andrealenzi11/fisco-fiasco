import type { FiscalReport } from "@/types";

import {
  DesktopSection,
  DesktopTableMetrics,
  FiscalViewData,
  MobileScenarioSection,
  SummaryItem,
  ViewMode,
} from "./types";

/**
 * Transform the raw fiscal report response into a structured format suitable for the fiscal report view,
 * based on the selected view mode (yearly or monthly).
 *
 * @param fiscalReportResp - The fiscal report computed by the client-side engine.
 * @param viewMode - The selected view mode, either "year" or "month".
 * @returns A structured fiscal view data object.
 */
export const buildFiscalViewData = (
  fiscalReportResp: FiscalReport,
  viewMode: ViewMode,
): FiscalViewData => {
  if (viewMode === "year") {
    return {
      summaryMonths: fiscalReportResp.num_months,
      summaryRal: fiscalReportResp.ral,
      summaryInps: fiscalReportResp.inps_tax,
      summaryBpNet: fiscalReportResp.bp_net,
      pfCompanyContr: fiscalReportResp.pf_company_contr,
      pfEmployeeContr: fiscalReportResp.pf_employee_contr,
      taxableIncome: fiscalReportResp.taxable_income,
      grossIrpefTax: fiscalReportResp.gross_irpef_tax,
      depWorkDetraction: fiscalReportResp.dep_work_detraction,
      depSpouseDetraction: fiscalReportResp.dep_spouse_detraction,
      depChildrenDetraction: fiscalReportResp.dep_children_detraction,
      cuneoDetraction: fiscalReportResp.cuneo_detraction,
      cuneoBonus: fiscalReportResp.cuneo_bonus,
      renziBonus: fiscalReportResp.renzi_bonus,
      taxCredits: fiscalReportResp.tax_credits,
      netIrpefTax: fiscalReportResp.net_irpef_tax,
      regionalTax: fiscalReportResp.regional_tax,
      municipalTax: fiscalReportResp.municipal_tax,
      netSalary: fiscalReportResp.net_salary,
    };
  }
  return {
    summaryMonths: fiscalReportResp.num_months,
    summaryRal: fiscalReportResp.rml,
    summaryInps: fiscalReportResp.monthly_inps_tax || 0,
    summaryBpNet: fiscalReportResp.monthly_bp_net || 0,
    pfCompanyContr: fiscalReportResp.monthly_pf_company_contr || 0,
    pfEmployeeContr: fiscalReportResp.monthly_pf_employee_contr,
    taxableIncome: fiscalReportResp.monthly_taxable_income,
    grossIrpefTax: fiscalReportResp.monthly_gross_irpef_tax,
    depWorkDetraction: fiscalReportResp.monthly_dep_work_detraction,
    depSpouseDetraction: fiscalReportResp.monthly_dep_spouse_detraction,
    depChildrenDetraction: fiscalReportResp.monthly_dep_children_detraction,
    cuneoDetraction: fiscalReportResp.monthly_cuneo_detraction,
    cuneoBonus: fiscalReportResp.monthly_cuneo_bonus,
    renziBonus: fiscalReportResp.monthly_renzi_bonus,
    taxCredits: fiscalReportResp.monthly_tax_credits,
    netIrpefTax: fiscalReportResp.monthly_net_irpef_tax,
    regionalTax: fiscalReportResp.monthly_regional_tax,
    municipalTax: fiscalReportResp.monthly_municipal_tax,
    netSalary: fiscalReportResp.monthly_net_salary,
  };
};

/**
 * Generate summary items for the fiscal report view.
 *
 * @param viewData - The structured fiscal view data.
 * @returns An array of summary items for display.
 */
export const getSummaryItems = (viewData: FiscalViewData): SummaryItem[] => {
  const items: SummaryItem[] = [
    { label: "Mesi", value: viewData.summaryMonths },
    { label: "Reddito Lordo", value: viewData.summaryRal },
    { label: "Contributi INPS", value: viewData.summaryInps },
  ];
  if (viewData.summaryBpNet > 0) {
    items.push({ label: "Buoni Pasto Netto", value: viewData.summaryBpNet });
  }
  return items;
};

/**
 * Generate the sections for the mobile scenario view based on the fiscal view data.
 * Each section includes a title, total value, and optionally expandable rows with detailed breakdowns.
 *
 * @param viewData - The structured fiscal view data containing all necessary values for the sections.
 * @returns An array of arrays, where each inner array represents the sections for a specific scenario (e.g., a month or year).
 */
export const getMobileScenarioSections = (
  viewData: FiscalViewData,
): MobileScenarioSection[][] =>
  viewData.pfEmployeeContr.map((employeeContribution, index) => [
    {
      key: "pension",
      title: "Fondo Pensione",
      value: employeeContribution + viewData.pfCompanyContr,
      expandable: true,
      rows: [
        {
          label: "Contributo personale",
          value: employeeContribution,
        },
        {
          label: "Contributo datore di lavoro",
          value: viewData.pfCompanyContr,
        },
      ],
    },
    {
      key: "taxableIncome",
      title: "Imponibile Fiscale",
      value: viewData.taxableIncome[index],
      rows: [],
    },
    {
      key: "fiscal",
      title: "Contributi Fiscali",
      value:
        viewData.netIrpefTax[index] +
        viewData.regionalTax[index] +
        viewData.municipalTax[index],
      expandable: true,
      rows: [
        {
          label: "IRPEF lorda",
          value: viewData.grossIrpefTax[index],
        },
        {
          label: "Detrazioni lavoro dip.",
          value: viewData.depWorkDetraction[index],
        },
        {
          label: "Detrazioni coniuge a carico",
          value: viewData.depSpouseDetraction[index],
        },
        {
          label: "Detrazioni figli a carico",
          value: viewData.depChildrenDetraction[index],
        },
        {
          label: "Detrazioni cuneo",
          value: viewData.cuneoDetraction[index],
        },
        {
          label: "IRPEF netta",
          value: viewData.netIrpefTax[index],
        },
        {
          label: "Addizionale regionale",
          value: viewData.regionalTax[index],
        },
        {
          label: "Addizionale comunale",
          value: viewData.municipalTax[index],
        },
      ],
    },
    {
      key: "bonus",
      title: "Bonus",
      value:
        viewData.cuneoBonus[index] +
        viewData.renziBonus[index] +
        viewData.taxCredits[index],
      expandable: true,
      rows: [
        {
          label: "Bonus cuneo",
          value: viewData.cuneoBonus[index],
        },
        {
          label: "Bonus Renzi",
          value: viewData.renziBonus[index],
        },
        {
          label: "Crediti d'imposta",
          value: viewData.taxCredits[index],
        },
      ],
    },
  ]);

/**
 * Generate the sections for the desktop scenario view based on the fiscal view data.
 * Each section includes a title, total values for each scenario, and row labels for detailed breakdowns.
 *
 * @param viewData - The structured fiscal view data containing all necessary values for the sections.
 * @returns An array of desktop sections, each representing a specific category (e.g., pension, fiscal, bonus).
 */
export const getDesktopSections = (
  viewData: FiscalViewData,
): DesktopSection[] => [
  {
    key: "pension",
    title: "Fondo Pensione",
    totals: viewData.pfEmployeeContr.map(
      (value) => value + viewData.pfCompanyContr,
    ),
    rows: ["Contributo personale", "Contributo datore di lavoro"],
  },
  {
    key: "fiscal",
    title: "Contributi Fiscali",
    totals: viewData.netIrpefTax.map(
      (value, index) =>
        value + viewData.regionalTax[index] + viewData.municipalTax[index],
    ),
    rows: [
      "IRPEF lorda",
      "Detrazioni lavoro dip.",
      "Detrazioni coniuge a carico",
      "Detrazioni figli a carico",
      "Detrazioni cuneo",
      "IRPEF netta",
      "Addizionale regionale",
      "Addizionale comunale",
    ],
  },
  {
    key: "bonus",
    title: "Bonus",
    totals: viewData.cuneoBonus.map(
      (value, index) =>
        value + viewData.renziBonus[index] + viewData.taxCredits[index],
    ),
    rows: ["Bonus cuneo", "Bonus Renzi", "Crediti d'imposta"],
  },
];

/**
 * Generate detailed values for each section in the desktop scenario view based on the fiscal view data.
 * Each section's values include the breakdown of contributions, taxes, and bonuses for each scenario.
 *
 * @param viewData - The structured fiscal view data containing all necessary values for the sections.
 * @returns An object containing arrays of values for each section, structured to align with the desktop view's requirements.
 */
export const getDesktopDetailValues = (viewData: FiscalViewData) => ({
  pension: [
    viewData.pfEmployeeContr,
    viewData.pfEmployeeContr.map(() => viewData.pfCompanyContr),
  ],
  fiscal: [
    viewData.grossIrpefTax,
    viewData.depWorkDetraction,
    viewData.depSpouseDetraction,
    viewData.depChildrenDetraction,
    viewData.cuneoDetraction,
    viewData.netIrpefTax,
    viewData.regionalTax,
    viewData.municipalTax,
  ],
  bonus: [viewData.cuneoBonus, viewData.renziBonus, viewData.taxCredits],
});

/** Desktop table metrics calculation based on the number of scenarios and layout preferences
 * (compact or spacious). **/
interface DesktopTableMetricOptions {
  compact: boolean;
  spacious: boolean;
}

/**
 * Generate the metrics for the desktop table view based on the number of scenarios and layout preferences.
 * The metrics include column widths and minimum width to ensure a responsive and well-structured table layout.
 *
 * @param scenarioCount - The number of scenarios (e.g., months or years) to be displayed in the table.
 * @param param1 - An object containing layout preferences, such as compact or spacious mode.
 * @returns An object containing calculated metrics for the desktop table layout, including column widths and minimum width.
 */
export const getDesktopTableMetrics = (
  scenarioCount: number,
  { compact, spacious }: DesktopTableMetricOptions,
): DesktopTableMetrics => {
  const firstColumnWidth = compact ? 36 : spacious ? 30 : 33;
  const scenarioColumnWidth =
    scenarioCount > 0 ? (100 - firstColumnWidth) / scenarioCount : 0;
  const baseMinWidth = compact ? 600 : spacious ? 860 : 720;
  const scenarioMinWidth = compact ? 108 : spacious ? 140 : 124;
  return {
    firstColumnWidth,
    scenarioColumnWidth,
    minWidth: Math.max(baseMinWidth, 240 + scenarioCount * scenarioMinWidth),
  };
};
