import type { FiscalReport } from "@/types";

export type ViewMode = "year" | "month";

export interface FiscalReportSectionProps {
  fiscalReportResp: FiscalReport;
  viewMode: ViewMode;
}

export interface FiscalViewData {
  summaryMonths: number;
  summaryRal: number;
  summaryInps: number;
  summaryBpNet: number;
  pfCompanyContr: number;
  pfEmployeeContr: number[];
  taxableIncome: number[];
  grossIrpefTax: number[];
  depWorkDetraction: number[];
  depSpouseDetraction: number[];
  depChildrenDetraction: number[];
  cuneoDetraction: number[];
  cuneoBonus: number[];
  renziBonus: number[];
  taxCredits: number[];
  netIrpefTax: number[];
  regionalTax: number[];
  municipalTax: number[];
  netSalary: number[];
}

export interface SummaryItem {
  label: string;
  value: number;
}

export interface DetailRow {
  label: string;
  value: number;
}

export interface DesktopSection {
  key: "pension" | "fiscal" | "bonus";
  title: string;
  totals: number[];
  rows: string[];
}

export interface DesktopTableMetrics {
  firstColumnWidth: number;
  scenarioColumnWidth: number;
  minWidth: number;
}

export interface MobileScenarioSection {
  key: "pension" | "fiscal" | "bonus" | "taxableIncome";
  title: string;
  value: number;
  expandable?: boolean;
  rows: DetailRow[];
}
