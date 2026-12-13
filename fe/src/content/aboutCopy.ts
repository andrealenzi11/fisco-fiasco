/**
 * Static content for the About page
 * Contains all text, contact information
 * This separation enables full SSG optimization
 */

/** Contact information structure */
export type ContactInfo = {
  name: string;
  email: string;
};

/** About page content structure */
export type AboutCopy = {
  title: string;
  introduction: string[];
  disclaimer: string[];
  contactsTitle: string;
  contactsDescription: string;
  contact: ContactInfo;
  shareTitle: string;
  shareDescription: string;
  shareButton: string;
  privacyTitle: string;
  privacyDescription: string;
  privacyLinkText: string;
  intellectualPropertyTitle: string;
  intellectualPropertyDescription: string[];
};

/**
 * Complete localized copy object for the About page
 * Single source of truth for all About page text content
 */
export const aboutCopy: AboutCopy = {
  title: "About Fisco Fiasco",
  introduction: [
    "Fisco Fiasco è un'applicazione web nata per aiutare i lavoratori italiani a navigare nel complesso mondo della tassazione. L'obiettivo di Fisco Fiasco è di rendere trasparente il calcolo dello stipendio netto e l'impatto dei contributi previdenziali.",
    "Tutti i calcoli sono basati sulle normative vigenti (legge di bilancio 2027).",
  ],
  disclaimer: [
    "I calcoli effettuati dall'applicazione sono a scopo informativo, potrebbero non essere accurati, e non costituiscono consulenza fiscale professionale. Fisco Fiasco non si assume alcuna responsabilità per eventuali discrepanze tra i calcoli forniti e le dichiarazioni fiscali ufficiali.",
  ],
  contactsTitle: "Contatti",
  contactsDescription:
    "Per domande, segnalazioni, feedback o collaborazioni, non esitare a contattarmi.",
  contact: {
    name: "Andrea Lenzi",
    email: "andrealenziofficial@gmail.com",
  },
  shareTitle: "Condividi",
  shareDescription:
    "Se ti piace Fisco Fiasco, aiutami a farlo conoscere condividendolo con i tuoi contatti.",
  shareButton: "Condividi",
  privacyTitle: "Privacy",
  privacyDescription:
    "Per informazioni su come i tuoi dati vengono gestiti, consulta l'informativa sulla privacy.",
  privacyLinkText: "Informativa Privacy",
  intellectualPropertyTitle: "Proprietà Intellettuale",
  intellectualPropertyDescription: [
    "I contenuti e il codice sorgente del sito sono protetti da copyright e appartengono all'autore. Non è consentito l'utilizzo commerciale senza autorizzazione.",
  ],
};
