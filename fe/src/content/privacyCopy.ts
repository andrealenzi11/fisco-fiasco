/**
 * Static content for the Privacy page
 * Contains all privacy policy sections and GDPR-related information
 * This separation enables full SSG optimization
 */

/** Privacy policy section structure */
export type PrivacySection = {
  title: string;
  content: string[];
  list?: {
    items: {
      title: string;
      description: string;
    }[];
  };
};

/** Privacy page content structure */
export type PrivacyCopy = {
  title: string;
  introduction: string[];
  lastUpdatedMessage: string;
  sections: PrivacySection[];
};

/**
 * Complete localized copy object for the Privacy page
 * Single source of truth for all privacy policy content
 */
export const privacyCopy: PrivacyCopy = {
  title: "Informativa Privacy",
  introduction: [
    "Questa informativa spiega in modo trasparente come Fisco Fiasco gestisce i dati.",
    "La webapp non richiede registrazione e non raccoglie dati identificativi diretti.",
    "Restano comunque applicabili le tutele del Regolamento (UE) 2016/679 (GDPR).",
  ],
  lastUpdatedMessage: "Ultimo aggiornamento: Dicembre 2026.",
  sections: [
    {
      title: "1. Titolare del Trattamento",
      content: [
        "Nome: Andrea Lenzi",
        "Contatto: andrealenziofficial@gmail.com",
      ],
    },
    {
      title: "2. Dati trattati",
      content: ["I dati trattati possono includere:"],
      list: {
        items: [
          {
            title:
              "Dati inseriti nei moduli di calcolo (es. reddito, aliquote, bonus, contributi).",
            description:
              "Sono elaborati esclusivamente all'interno del tuo browser per produrre il report: non vengono inviati ad alcun server e non vengono salvati. Vengono persi alla chiusura o al ricaricamento della pagina.",
          },
          {
            title:
              "Dati di navigazione/tecnici (es. indirizzi IP, orari delle richieste, tipi di browser).",
            description:
              "Possono essere raccolti automaticamente dal fornitore di hosting (GitHub Pages) per garantire il funzionamento e la sicurezza del servizio.",
          },
        ],
      },
    },
    {
      title: "3. Finalita del trattamento",
      content: ["I dati sono trattati per le seguenti finalita:"],
      list: {
        items: [
          {
            title:
              "Fornire il servizio di calcolo fiscale richiesto dall'utente, eseguito localmente nel browser.",
            description: "",
          },
          {
            title:
              "Garantire la sicurezza e l'affidabilita tecnica del sito (a cura del fornitore di hosting).",
            description: "",
          },
        ],
      },
    },
    {
      title: "4. Base giuridica",
      content: [
        "I dati inseriti nei moduli non vengono raccolti dal titolare: restano sul dispositivo dell'utente.",
        "Per i dati tecnici, la base giuridica è la necessità di garantire il funzionamento e la sicurezza del servizio.",
      ],
    },
    {
      title: "5. Conservazione",
      content: [
        "Il sito è statico ed è ospitato su GitHub Pages (GitHub, Inc.): non esiste un database né un server applicativo gestito dal titolare.",
        "I dati inseriti nei moduli non vengono conservati: restano nella memoria del browser solo per la durata della sessione di calcolo.",
        "I dati tecnici di navigazione sono conservati dal fornitore di hosting secondo la propria informativa privacy (GitHub Privacy Statement).",
      ],
    },
    {
      title: "6. Comunicazione a terzi",
      content: [
        "I dati inseriti nei moduli non sono comunicati a terzi.",
        "I dati tecnici di navigazione possono essere trattati dal fornitore di hosting (GitHub) per l'erogazione del sito.",
      ],
    },
    {
      title: "7. Diritti dell'interessato",
      content: [
        "L'utente puo esercitare i diritti previsti dal GDPR nella misura in cui trattiamo dati personali.",
        "Tuttavia, non avendo un account utente o informazioni di contatto dirette, potremmo non essere in grado di associare in modo certo alcuni dati a una specifica persona.",
      ],
      list: {
        items: [
          {
            title:
              "Accesso, rettifica, cancellazione e limitazione del trattamento.",
            description: "",
          },
          {
            title: "Portabilita dei dati e opposizione al trattamento.",
            description: "",
          },
          {
            title:
              "Revoca del consenso in qualsiasi momento (la revoca non pregiudica la liceita del trattamento precedente).",
            description: "",
          },
          {
            title:
              "Reclamo all'Autorita Garante per la protezione dei dati personali.",
            description: "",
          },
        ],
      },
    },
    {
      title: "8. Cookies e Tracciamento",
      content: [
        'Questo sito e "Cookie-Free" (Per questo motivo, non visualizzi alcun "Cookie Banner" quando accedi al sito).',
      ],
      list: {
        items: [
          {
            title:
              "Non utilizziamo cookie di profilazione o cookie di terze parti.",
            description: "",
          },
          {
            title:
              "Non utilizziamo tracciamento per finalita di marketing o pubblicitarie.",
            description: "",
          },
        ],
      },
    },
  ],
};
