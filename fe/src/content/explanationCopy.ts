/**
 * Static content for the Explanation page
 * Contains algorithm steps and fiscal glossary definitions
 * This separation enables full SSG optimization
 */

/** Algorithm step structure */
export type AlgorithmStep = {
  title: string;
  content: string;
};

/** Glossary term structure */
export type GlossaryTerm = {
  title: string;
  content: string;
};

/** Explanation page content structure */
export type ExplanationCopy = {
  title: string;
  algorithmTitle: string;
  algorithmDescription: string;
  algorithm: AlgorithmStep[];
  glossaryTitle: string;
  glossaryDescription: string;
  glossary: GlossaryTerm[];
};

/**
 * Complete localized copy object for the Explanation page
 * Single source of truth for all algorithm steps and glossary terms
 */
export const explanationCopy: ExplanationCopy = {
  title: "Concetti Fiscali",
  algorithmTitle: "Algoritmo",
  algorithmDescription:
    "Il calcolo dello stipendio netto a partire dal reddito annuo lordo (RAL) segue questi passaggi:",
  algorithm: [
    {
      title: "Determinazione del reddito lordo complessivo",
      content:
        "Si parte dal Reddito Annuo Lordo (dipendenti) o dal Reddito Professionale Annuo (autonomi) e, eventualmente, si aggiunge l'importo dei buoni pasto eccedente la soglia di esenzione fiscale (€4 per buoni cartacei, €10 per buoni elettronici). Questo importo costituirà la base di partenza per il calcolo fiscale.",
    },
    {
      title: "Calcolo dei contributi previdenziali INPS",
      content:
        "Si applicano i contributi previdenziali a carico del lavoratore (circa 9,19% del reddito annuo lordo) per ottenere il reddito imponibile ai fini fiscali. Questa percentuale può variare in base al settore lavorativo e alla categoria di appartenenza.",
    },
    {
      title: "Riduzione per contributi volontari al fondo pensione",
      content:
        "Il reddito imponibile può essere ridotto sottraendo i contributi versati al fondo pensione complementare. L'importo massimo deducibile è di 5.300 € all'anno.",
    },
    {
      title: "Calcolo dell'IRPEF lorda",
      content:
        "Si applica l'Imposta Progressiva sul Reddito Imponibile (IRPEF) secondo gli scaglioni vigenti: 23% (fino a 28.000 €), 33% (da 28.001 € a 55.000 €) e 43% (oltre 55.000 €).",
    },
    {
      title: "Applicazione delle detrazioni fiscali",
      content:
        "Si calcolano tutte le detrazioni spettanti: detrazioni per lavoro dipendente, detrazioni per familiari a carico, e altre detrazioni previste dalla legge. Le detrazioni variano in base al reddito, al numero di familiari a carico, e ad altre condizioni specifiche.",
    },
    {
      title: "Determinazione dell'IRPEF netta",
      content:
        "Si sottrae dall'IRPEF lorda l'importo totale delle detrazioni per ottenere l'IRPEF netta effettivamente dovuta. Se le detrazioni superano l'IRPEF lorda, l'IRPEF netta risulta pari a zero.",
    },
    {
      title: "Calcolo delle addizionali regionali e comunali",
      content:
        "Si applica l'addizionale regionale e comunale sul reddito imponibile, utilizzando le aliquote specifiche della regione e del comune di residenza del lavoratore.",
    },
    {
      title: "Determinazione dello stipendio netto annuo",
      content:
        "Dal reddito imponibile si sottraggono: l'IRPEF netta, l'addizionale regionale, l'addizionale comunale, e i contributi personali versati al fondo pensione. Si sommano poi eventuali bonus e crediti d'imposta. Il risultato finale rappresenta lo stipendio netto annuo percepito dal lavoratore.",
    },
  ],
  glossaryTitle: "Glossario",
  glossaryDescription:
    "Di seguito sono presenti i principali concetti utilizzati nel calcolo fiscale:",
  glossary: [
    {
      title: "Reddito Annuo Lordo (RAL)",
      content:
        "È la somma totale che un lavoratore dipendente percepisce in un anno (include stipendio base, straordinari e altri compensi). \n\
Nel caso di lavoratori autonomi, questo concetto coincide con il Reddito Professionale Annuo (ovvero Fatturato meno spese relative all'attività). \n",
    },
    {
      title: "Contributi Previdenziali (INPS o altre casse)",
      content:
        "Sono i contributi versati al sistema previdenziale italiano per garantire la copertura pensionistica e assistenziale. \n\
La quota a carico del lavoratore dipendente privato solitamente corrisponde al 9,19% del Reddito Annuo Lordo. \n\
Questa percentuale può variare in base al settore lavorativo, alla categoria di appartenenza e alcune specifiche condizioni personali. \n",
    },
    {
      title: "Reddito Imponibile",
      content:
        "È il reddito su cui si calcolano le imposte fiscali (IRPEF, addizionale regionale, addizionale comunale) e l'eventuali detrazioni. \n\
Si ottiene sottraendo dal Reddito Annuo Lordo i contributi previdenziali (INPS o altre casse) e altre deduzioni (es. contributi al fondo pensione complementare). \n",
    },
    {
      title: "Fondo Pensione Complementare",
      content:
        "Un sistema di risparmio volontario per integrare la pensione pubblica e ridurre l'imposizione fiscale. \n\
Sia il lavoratore che, eventualmente, il datore di lavoro possono contribuire a questo fondo. \n\
I contributi versati al fondo pensione sono deducibili dal reddito imponibile fino a un massimo di 5.300 € annui. \n",
    },
    {
      title: "IRPEF (Imposta sul Reddito delle Persone Fisiche)",
      content:
        "È l'imposta principale sul reddito in Italia, calcolata con aliquote progressive su diversi scaglioni di reddito. \n\
Gli scaglioni IRPEF 2027 sono: 23% fino a 28.000 €, 33% da 28.001 € a 55.000 €, e 43% oltre 55.000 €. \n",
    },
    {
      title: "Detrazioni Fiscali",
      content:
        "Sono importi che riducono direttamente l'IRPEF dovuta. \n\
Includono detrazioni per lavoro dipendente, per familiari a carico (coniuge, figli), e altre detrazioni previste dalla normativa vigente. \n\
Le detrazioni variano in base al reddito e alle condizioni personali del contribuente. \n",
    },
    {
      title: "Addizionali Regionali e Comunali",
      content:
        "Sono imposte aggiuntive all'IRPEF, stabilite da regioni e comuni. \n\
Gli importi variano significativamente in base al luogo di residenza del contribuente. \n\
Queste addizionali si applicano sul reddito imponibile e contribuiscono al finanziamento dei servizi locali. \n",
    },
    {
      title: "Bonus Renzi / Trattamento Integrativo",
      content:
        "Un credito d'imposta riconosciuto ai lavoratori dipendenti con redditi fino a determinate soglie. \n\
L'importo e le condizioni di accesso possono variare annualmente in base alla normativa fiscale vigente. \n\
Questo bonus incrementa direttamente lo stipendio netto del lavoratore. \n",
    },
    {
      title: "Regime Impatriati (Brain Gain / Rientro dei Cervelli)",
      content:
        "Un regime fiscale agevolato per chi trasferisce la residenza in Italia dopo un periodo all'estero. \n\
Prevede l'esenzione fino al 50% del reddito da lavoro dipendente o autonomo, con possibile incremento al 60% in presenza di figli minori. \n\
Richiede requisiti specifici di trasferimento e durata della residenza estera precedente. \n",
    },
    {
      title: "Buoni Pasto",
      content:
        "Benefit riconosciuti ai lavoratori dipendenti per i pasti durante l'orario lavorativo. \n\
I buoni pasto sono esenti da tassazione fino a €4 al giorno (cartacei) o €10 al giorno (elettronici). \n\
Gli importi eccedenti queste soglie sono soggetti a tassazione come reddito da lavoro dipendente. \n",
    },
    {
      title: "Premio di Produzione / Performance Bonus",
      content:
        "Un compenso variabile legato ai risultati aziendali o individuali. \n\
Può beneficiare di una tassazione agevolata (imposta sostitutiva al 5-10%) fino a determinate soglie di reddito e importo. \n\
Le condizioni di accesso e le aliquote possono variare in base alla normativa fiscale e ai contratti collettivi. \n",
    },
  ],
};
