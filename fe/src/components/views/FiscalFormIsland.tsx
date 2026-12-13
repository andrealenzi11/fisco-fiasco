"use client";

import React, { useEffect, useRef, useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Container,
  Typography,
  Box,
  Button,
  Alert,
  Divider,
  useTheme,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Link as MuiLink,
} from "@mui/material";
import CalculateIcon from "@mui/icons-material/Calculate";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import HelpOutlinedIcon from "@mui/icons-material/HelpOutlined";
import { useRouter } from "next/navigation";
import NextLink from "next/link";

import { useAppServices } from "@/services/AppServicesProvider";
import { useAppStore } from "@/store/useAppStore";
import { FiscoFormState, Region } from "@/types";
import { fiscoFormSchema } from "@/utils/validation";
import { sanitizeInlineHtml } from "@/utils/sanitizeInlineHtml";
import type { HomeCopy } from "@/content/homeCopy";
import { IncomeSection } from "@/components/form/IncomeSection";
import { RatesSection } from "@/components/form/RatesSection";
import { BenefitsSection } from "@/components/form/BenefitsSection";
import { PensionSection } from "@/components/form/PensionSection";
import { MealVouchersSection } from "@/components/form/MealVouchersSection";
import { BonusSection } from "@/components/form/BonusSection";

// Default values for the form fields, used for initialization and reset
const defaultValues: FiscoFormState = {
  ral: 30000,
  num_months: 13,
  inps_tax_rate: 9.19,
  municipal_tax_rate: 0.9,
  region: Region.LAZIO,
  dependent_work_days: 365,
  has_suitable_dependent_spouse: false,
  num_suitable_dependent_children: 0,
  brain_gain_case_flag: "no",
  other_income: 0,
  tax_credits: 0,
  pf_employee_contributions: [0],
  pf_company_contribution: 0,
  bp_daily_amount: 0,
  bp_num_days: 220,
  bp_electronic: true,
  bonus_gross_amount: 0,
  bonus_ral_previous_year: 0,
  bonus_inps_tax_rate: 9.19,
  bonus_substitute_tax_rate: 1,
  bonus_max_substitute_tax_amount: 5000,
};

type SectionKey =
  "income" | "rates" | "benefits" | "pension" | "mealVouchers" | "bonus";

// Default expanded sections for the accordion components
const sectionDefaults: Record<SectionKey, boolean> = {
  income: true,
  rates: false,
  benefits: false,
  pension: false,
  mealVouchers: false,
  bonus: false,
};

// Form fields rendered by each section: used to reopen the sections that contain an error
const sectionFields: Record<SectionKey, readonly (keyof FiscoFormState)[]> = {
  income: ["ral", "num_months"],
  rates: ["inps_tax_rate", "region", "municipal_tax_rate"],
  benefits: [
    "dependent_work_days",
    "has_suitable_dependent_spouse",
    "num_suitable_dependent_children",
    "brain_gain_case_flag",
    "other_income",
    "tax_credits",
  ],
  pension: ["pf_employee_contributions", "pf_company_contribution"],
  mealVouchers: ["bp_daily_amount", "bp_num_days", "bp_electronic"],
  bonus: [
    "bonus_gross_amount",
    "bonus_ral_previous_year",
    "bonus_inps_tax_rate",
    "bonus_substitute_tax_rate",
    "bonus_max_substitute_tax_amount",
  ],
};

// Props for the FiscalFormIsland component, including static copy for the page and form
interface FiscalFormIslandProps {
  copy: HomeCopy;
}

/**
 * CSR component that renders the fiscal calculator form, handles form submission, and displays the FAQ section.
 * The calculation runs entirely in the browser through the injected `fiscalCalculation` service.
 *
 * @param copy - Static content for headings, labels, tooltips, and FAQ copy.
 * @returns JSX.Element
 */
export default function FiscalFormIsland({ copy }: FiscalFormIslandProps) {
  // Hooks / state management for routing, theming, global state and calculation errors
  const router = useRouter();
  const theme = useTheme();
  const { fiscalCalculation } = useAppServices();
  const setResults = useAppStore((state) => state.setResults);
  const setLastForm = useAppStore((state) => state.setLastForm);
  // Values of the previous submission (if any): coming back to the form keeps the user's input
  const lastForm = useAppStore((state) => state.lastForm);
  const [calculationError, setCalculationError] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState(sectionDefaults);
  // Incremented on every rejected submission: triggers the focus on the first invalid field
  const [focusRequest, setFocusRequest] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  // Initialize react-hook-form with validation schema and default values
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FiscoFormState>({
    resolver: yupResolver(fiscoFormSchema),
    mode: "onChange",
    defaultValues: lastForm ?? defaultValues,
  });

  // Runs the client-side calculation and navigates to the results page
  const onSubmit = (data: FiscoFormState) => {
    const result = fiscalCalculation.calculate(data);
    if (!result.ok) {
      setCalculationError(result.error.message);
      return;
    }
    setCalculationError(null);
    setLastForm(data);
    setResults(result.value);
    router.push("/results");
  };

  // Invalid submission: reopen the sections holding an error (it could be hidden
  // in a collapsed accordion) and move the focus to the first invalid field.
  const onInvalid = (formErrors: FieldErrors<FiscoFormState>) => {
    const invalidSections = (Object.keys(sectionFields) as SectionKey[]).filter(
      (section) => sectionFields[section].some((field) => field in formErrors),
    );
    setExpandedSections((current) => ({
      ...current,
      ...Object.fromEntries(invalidSections.map((section) => [section, true])),
    }));
    setFocusRequest((count) => count + 1);
  };

  // Runs after the re-render that expanded the sections, so the invalid field is reachable
  useEffect(() => {
    if (focusRequest === 0) return;
    const frame = requestAnimationFrame(() => {
      const firstInvalid = formRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"]',
      );
      firstInvalid?.focus();
      firstInvalid?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusRequest]);

  // Expansion props shared by every form section
  const expansion = (section: SectionKey) => ({
    expanded: expandedSections[section],
    onExpandedChange: (expanded: boolean) =>
      setExpandedSections((current) => ({ ...current, [section]: expanded })),
  });

  // Main JSX return for the component (form sections and FAQ accordions)
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* ##### Title and Description ##### */}
      <Box component="section" aria-labelledby="home-title" sx={{ mb: 4 }}>
        <Typography
          id="home-title"
          variant="h3"
          component="h1"
          align="center"
          gutterBottom
          color="primary"
          sx={{ fontWeight: "bold" }}
        >
          {copy.intro.title}
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Box
          component="div"
          aria-label="main page description"
          sx={{ mb: 4, color: "text.primary" }}
        >
          {copy.intro.paragraphs.map((paragraph, index) => (
            <Box
              key={`intro-paragraph-${index}`}
              component="p"
              sx={{ mb: 2, fontSize: "1rem", lineHeight: 1.6 }}
              dangerouslySetInnerHTML={{
                __html: sanitizeInlineHtml(paragraph),
              }}
            />
          ))}
        </Box>
      </Box>

      {/* ##### FORM SECTION ##### */}
      <form
        ref={formRef}
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        noValidate
      >
        {/* --- SEZIONE REDDITO --- */}
        <IncomeSection
          control={control}
          errors={errors}
          {...expansion("income")}
          copy={copy.form.income}
        />

        {/* --- SEZIONE ALIQUOTE --- */}
        <RatesSection
          control={control}
          errors={errors}
          {...expansion("rates")}
          copy={copy.form.rates}
        />

        {/* --- SEZIONE AGEVOLAZIONI --- */}
        <BenefitsSection
          control={control}
          errors={errors}
          {...expansion("benefits")}
          copy={copy.form.benefits}
        />

        {/* --- SEZIONE FONDO PENSIONE (SIMPLIFIED) --- */}
        <PensionSection
          control={control}
          errors={errors}
          {...expansion("pension")}
          copy={copy.form.pension}
        />

        {/* --- SEZIONE BUONI PASTO --- */}
        <MealVouchersSection
          control={control}
          errors={errors}
          {...expansion("mealVouchers")}
          copy={copy.form.mealVouchers}
        />

        {/* --- SEZIONE BONUS --- */}
        <BonusSection
          control={control}
          errors={errors}
          {...expansion("bonus")}
          copy={copy.form.bonus}
        />

        {/* --- ERRORI DI CALCOLO --- */}
        {calculationError && (
          <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
            {calculationError}
          </Alert>
        )}

        {/* --- SUBMIT BUTTON --- */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            startIcon={<CalculateIcon />}
            sx={{
              px: 5,
              py: 1.5,
              fontSize: "1rem",
              borderRadius: 10,
              boxShadow: theme.shadows[10],
            }}
          >
            {copy.submit.idleLabel}
          </Button>
        </Box>
      </form>

      <Divider sx={{ my: 5 }} />

      {/* ##### FAQ Section with Accordions ##### */}
      <Box component="section" aria-labelledby="faq-title" sx={{ mb: 5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <HelpOutlinedIcon color="primary" fontSize="medium" />
          <Typography
            id="faq-title"
            variant="h6"
            component="h2"
            sx={{ fontWeight: "bold", color: "text.primary" }}
          >
            {copy.faqTitle}
          </Typography>
        </Box>
        {copy.faqItems.map((item) => (
          <Accordion
            key={item.question}
            defaultExpanded={false}
            elevation={0}
            sx={{ mb: 1, border: "1px solid", borderColor: "divider" }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography
                component="h3"
                variant="subtitle1"
                sx={{ fontWeight: "bold", color: "secondary.main" }}
              >
                {item.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography
                variant="body2"
                color="text.secondary"
                component="div"
              >
                {item.answer.map((token, index) =>
                  token.type === "link" ? (
                    <MuiLink
                      key={`faq-answer-${item.question}-${index}`}
                      component={NextLink}
                      href={token.href}
                      color="secondary.main"
                      underline="hover"
                    >
                      {token.text}
                    </MuiLink>
                  ) : (
                    <span key={`faq-answer-${item.question}-${index}`}>
                      {token.text}
                    </span>
                  ),
                )}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </Container>
  );
}
