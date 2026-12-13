/** Tooltip content structure supporting paragraphs and bulleted lists with optional HTML */
export type TooltipContent = {
  paragraphs?: string[];
  list?: { intro?: string; items: string[] }[];
};

/** Base field copy with label and optional tooltip */
type CopyField = {
  label: string;
  tooltip?: TooltipContent;
};

/** Field copy with predefined numeric options (e.g., month selections) */
type CopyFieldWithOptions = CopyField & {
  options: number[];
};

/** Boolean field copy with distinct labels for true/false states (e.g., yes/no toggles) */
type CopyFieldWithValue = CopyField & {
  labelTrue: string;
  labelFalse: string;
};

/** Special field copy for Brain Gain (Rientro dei Cervelli) regime with three-option variants */
type BrainGainCopy = {
  title: string;
  tooltip?: TooltipContent;
  options: {
    no: string;
    yesNoChildren: string;
    yesWithChildren: string;
  };
};

/** Pension section copy with personal and company contribution scenarios with templated tooltips */
type PensionCopy = {
  title: string;
  description: string[];
  personalContribution: {
    title: string;
    scenarioLabelPrefix: string;
    label: string;
    firstTooltip: TooltipContent;
    optionalTooltip: TooltipContent;
  };
  companyContribution: {
    title: string;
    label: string;
    tooltip: TooltipContent;
  };
};

/** Base section copy structure with title and multi-line description */
type SectionCopy = {
  title: string;
  description: string[];
};

/** Structured FAQ answer content with optional internal links */
export type FaqAnswerToken =
  { type: "text"; text: string } | { type: "link"; text: string; href: string };

/** Root copy object containing all form sections (income, rates, benefits, pension, meal vouchers, bonus, extra info) */
type FormCopy = {
  income: SectionCopy & {
    fields: {
      ral: CopyField;
      months: CopyFieldWithOptions;
    };
  };
  rates: SectionCopy & {
    fields: {
      inpsTaxRate: CopyField;
      region: CopyField;
      municipalTaxRate: CopyField;
    };
  };
  benefits: SectionCopy & {
    dependentsTitle: string;
    fields: {
      dependentWorkDays: CopyField;
      otherIncome: CopyField;
      spouse: CopyField;
      children: CopyField;
      brainGain: BrainGainCopy;
      taxCredits: CopyField;
    };
  };
  pension: PensionCopy;
  mealVouchers: SectionCopy & {
    fields: {
      dailyAmount: CopyField;
      numDays: CopyField;
      electronic: CopyFieldWithValue;
    };
  };
  bonus: SectionCopy & {
    fields: {
      grossAmount: CopyField;
      previousRal: CopyField;
      substituteTaxRate: CopyField;
    };
  };
};

/** Complete homepage and form copy including intro, FAQ, and all form sections */
export type HomeCopy = {
  intro: {
    title: string;
    paragraphs: string[];
  };
  faqTitle: string;
  faqItems: { question: string; answer: FaqAnswerToken[] }[];
  submit: {
    idleLabel: string;
  };
  form: FormCopy;
};

/**
 * Complete localized copy object for the fiscal calculator application
 * Contains all user-facing strings in Italian: intro, FAQ, form sections, and submission UI
 * This is the single source of truth for all form labels, tooltips, and descriptive text
 */
export const homeCopy: HomeCopy = {
  intro: {
    title: "Calcolatore Fiscale (2026)",
    paragraphs: [
      "<strong>Fisco Fiasco</strong> è un calcolatore che permette di generare un report dettagliato sul tuo stipendio netto e le imposte.",
      "Compila i campi sottostanti e simula differenti scenari al variare del contributo personale al fondo pensione.",
    ],
  },
  faqTitle: "Domande Frequenti",
  faqItems: [
    {
      question: "Come funziona il calcolatore fiscale?",
      answer: [
        {
          type: "text",
          text: 'Inserisci i dati richiesti (RAL, mesi, aliquote, etc) e premi "Calcola Report". Il sistema simula contributi INPS, imponibile, IRPEF, addizionali, e stipendio netto. Puoi anche simulare fino a 5 scenari diversi di contributo personale al fondo pensione per vedere come variano le tasse e il netto in busta. Puoi capire come funziona il calcolo fiscale nella seguente pagina: ',
        },
        {
          type: "link",
          text: '"Concetti"',
          href: "/explanation",
        },
        { type: "text", text: "." },
      ],
    },
    {
      question: "I risultati rappresentano una consulenza fiscale?",
      answer: [
        {
          type: "text",
          text: "No, i risultati sono una simulazione informativa basata sulle regole fiscali 2026 e non sostituiscono una consulenza professionale. Per situazioni complesse o specifiche, consulta un commercialista o un esperto fiscale. Per maggiori dettagli, puoi consultare la seguente pagina: ",
        },
        {
          type: "link",
          text: '"About"',
          href: "/about",
        },
        { type: "text", text: "." },
      ],
    },
    {
      question: "Come vengono trattati i miei dati personali?",
      answer: [
        {
          type: "text",
          text: "Il calcolo avviene interamente nel tuo browser: i dati inseriti nel modulo non vengono inviati a nessun server né salvati. Per maggiori dettagli, puoi consultare la seguente pagina: ",
        },
        {
          type: "link",
          text: '"Privacy"',
          href: "/privacy",
        },
        { type: "text", text: "." },
      ],
    },
  ],
  submit: {
    idleLabel: "Calcola Report",
  },
  form: {
    income: {
      title: "1. REDDITO",
      description: [
        "Inserisci il tuo Reddito Annuo Lordo e il numero di mensilità da considerare.",
      ],
      fields: {
        ral: {
          label: "Reddito Annuo Lordo (RAL)",
          tooltip: {
            paragraphs: [
              "Il tuo Reddito Annuo Lordo.",
              "Se sei un dipendente, trovi questa info nel contratto (personale o collettivo).",
              "Se sei un autonomo, questo concetto coincide con il Reddito Professionale Annuo (ovvero fatturato meno spese relative all'attività).",
            ],
          },
        },
        months: {
          label: "Mensilità",
          options: [12, 13, 14, 15, 16],
          tooltip: {
            paragraphs: [
              "Il numero di mensilità previste dal tuo contratto o su cui vuoi considerare il calcolo.",
            ],
          },
        },
      },
    },
    rates: {
      title: "2. ALIQUOTE",
      description: [
        "Inserisci l'aliquota previdenziale INPS direttamente a tuo carico.",
        "Seleziona la tua regione di residenza e imposta l'aliquota del tuo comune.",
      ],
      fields: {
        inpsTaxRate: {
          label: "INPS %",
          tooltip: {
            paragraphs: [
              "L'aliquota contributiva previdenziale versata all'INPS o altre casse a carico del lavoratore.",
              "Questa aliquota varia in base alla categoria lavorativa di appartenenza.",
            ],
            list: [
              {
                intro: "Ecco alcune aliquote di riferimento:",
                items: [
                  "Dipendenti privati: circa 9,19%",
                  "Dipendenti pubblici: circa 8,80%",
                  "Apprendistato: circa 5,84%",
                  "Autonomi: circa 26%",
                ],
              },
            ],
          },
        },
        region: {
          label: "Regione",
          tooltip: {
            paragraphs: [
              "La regione di residenza.",
              "Questa è necessaria per il calcolo dell'addizionale regionale.",
            ],
          },
        },
        municipalTaxRate: {
          label: "Addizionale Comunale %",
          tooltip: {
            paragraphs: [
              "L'aliquota dell'addizionale comunale (solitamente tra 0.6% e 0.9%).",
              "Controlla il sito del tuo comune di residenza per recuperare il valore esatto.",
            ],
          },
        },
      },
    },
    benefits: {
      title: "3. AGEVOLAZIONI",
      description: [
        "Inserisci i tuoi dati per calcolare detrazioni, bonus e agevolazioni fiscali.",
      ],
      dependentsTitle: "Familiari a Carico",
      fields: {
        dependentWorkDays: {
          label: "Giorni Lavoro Dipendente",
          tooltip: {
            paragraphs: [
              "Il numero di giorni lavorativi come dipendente nell'anno fiscale.",
            ],
            list: [
              {
                intro: "Puoi usare i seguenti riferimenti:",
                items: [
                  "Dipendenti a tempo pieno: 365 giorni.",
                  "Dipendenti part-time: giorni effettivi lavorati.",
                  "Autonomi: 0 giorni.",
                ],
              },
            ],
          },
        },
        otherIncome: {
          label: "Altri Redditi",
          tooltip: {
            paragraphs: [
              "Gli altri redditi imponibili che si sommano al proprio Reddito Annuo Lordo.",
              "Servono per determinare il diritto a detrazioni e/o bonus.",
            ],
          },
        },
        spouse: {
          label: "Coniuge a carico",
          tooltip: {
            paragraphs: [
              "Seleziona se hai un coniuge fiscalmente a carico.",
              "Il coniuge è considerato a carico se il suo reddito personale annuo è inferiore a 2.840,51 €.",
            ],
          },
        },
        children: {
          label: "Figli a carico",
          tooltip: {
            paragraphs: [
              "Il numero di figli fiscalmente a carico per le detrazioni.",
              "Un figlio è considerato a carico se ha un reddito personale annuo inferiore a 4.000 € (21-24 anni) o 2.840,51 € (25-30 anni).",
              "Per figli sotto i 21 anni, il lavoratore non ottiene detrazioni ma ha diritto all'assegno unico dall'INPS.",
            ],
          },
        },
        brainGain: {
          title: "Rientro dei Cervelli (Regime Impatriati)",
          tooltip: {
            paragraphs: [
              "Il regime fiscale speciale per i lavoratori che trasferiscono la loro residenza in Italia dopo anni di permanenza all'estero in ruoli altamente qualificati.",
            ],
          },
          options: {
            no: "No",
            yesNoChildren: "Si (senza figli)",
            yesWithChildren: "Si (con figli)",
          },
        },
        taxCredits: {
          label: "Crediti d'Imposta",
          tooltip: {
            paragraphs: [
              "I Crediti d'imposta che possono essere utilizzati dai lavoratori autonomi per ridurre la pressione fiscale.",
            ],
          },
        },
      },
    },
    pension: {
      title: "4. FONDO PENSIONE",
      description: [
        "Inserisci l'importo annuale versato al fondo pensione sia da te che dalla tua azienda.",
        "Puoi simulare fino a 5 scenari diversi di contributo personale versato al fondo pensione.",
        "Il contributo versato al fondo riduce il tuo reddito imponibile fino a un massimo di 5300 €.",
      ],
      personalContribution: {
        title: "Contributo Personale (Annuale)",
        scenarioLabelPrefix: "Scenario",
        label: "Contributo Personale",
        firstTooltip: {
          paragraphs: [
            "Importo volontario annuale versato al fondo pensione.",
            "Puoi lasciare a 0 € questo campo per non versare nulla al fondo pensione.",
          ],
        },
        optionalTooltip: {
          paragraphs: [
            "<i>[Opzionale]</i> Importo volontario annuale versato al fondo pensione per lo scenario {index}.",
            "Puoi lasciare vuoto questo campo per non considerare questo scenario.",
          ],
        },
      },
      companyContribution: {
        title: "Contributo Azienda (Annuale)",
        label: "Importo Azienda",
        tooltip: {
          paragraphs: [
            "Eventuale contributo annuale versato dal tuo datore di lavoro al fondo pensione.",
            "Lascia pure a 0 € questo campo se non previsto.",
          ],
        },
      },
    },
    mealVouchers: {
      title: "5. BUONI PASTO",
      description: [
        "La parte dei buoni pasto eccedente la soglia di esenzione è tassata come reddito da lavoro.",
        "La soglia di esenzione giornaliera è di 4€ per i buoni cartacei e di 10€ per quelli elettronici.",
      ],
      fields: {
        dailyAmount: {
          label: "Valore Giornaliero",
          tooltip: {
            paragraphs: [
              "Il valore nominale del singolo buono pasto giornaliero.",
              "Lascia pure a 0 € questo campo se non ricevi buoni pasto.",
            ],
          },
        },
        numDays: {
          label: "Numero Giorni",
          tooltip: {
            paragraphs: [
              "Il numero di giorni lavorativi in un anno in cui percepisci i buoni pasto.",
              "Per un lavoratore a tempo pieno, considera circa 220 giorni lavorativi all'anno.",
            ],
          },
        },
        electronic: {
          label: "Elettronici?",
          labelTrue: "SI",
          labelFalse: "NO",
          tooltip: {
            paragraphs: [
              "Spunta la casella se i tuoi buoni pasto sono in formato elettronico.",
              "Altrimenti, lasciala deselezionata per i buoni cartacei.",
            ],
          },
        },
      },
    },
    bonus: {
      title: "6. BONUS DI RISULTATO",
      description: [
        "Inserisci i dati relativi al tuo bonus di risultato o premio di produzione.",
        "Questi dati sono necessari per calcolare la tassazione agevolata applicabile.",
      ],
      fields: {
        grossAmount: {
          label: "Importo Lordo Premio",
          tooltip: {
            paragraphs: [
              "Il Valore lordo del premio di produzione / bonus di risultato.",
              "Lascia pure a 0 € questo campo se non ne ricevi uno.",
            ],
          },
        },
        previousRal: {
          label: "RAL Anno Precedente",
          tooltip: {
            paragraphs: [
              "Il Reddito Annuo Lordo dell'Anno Precedente.",
              "Questo serve per verificare se hai diritto alla tassazione agevolata (RAL &lt; 80.000 €).",
              "Oltre questa soglia il premio viene tassato con gli scaglioni IRPEF ordinari applicati al solo importo del premio, senza sommarlo al resto del tuo reddito: il risultato è quindi una stima.",
            ],
          },
        },
        substituteTaxRate: {
          label: "Aliquota Sostitutiva %",
          tooltip: {
            paragraphs: [
              "Aliquota sostitutiva agevolata per il bonus di risultato / premio di produzione.",
              "Solitamente questo valore si aggira intorno al 1% (se il bonus non supera i 5.000 €)",
            ],
          },
        },
      },
    },
  },
};
