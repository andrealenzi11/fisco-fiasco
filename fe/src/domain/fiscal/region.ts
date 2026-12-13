/** Italian regions, used to select the regional IRPEF surcharge (addizionale regionale). */
export enum Region {
  ABRUZZO = "Abruzzo",
  BASILICATA = "Basilicata",
  CALABRIA = "Calabria",
  CAMPANIA = "Campania",
  EMILIA_ROMAGNA = "Emilia Romagna",
  FRIULI_VENEZIA_GIULIA = "Friuli Venezia Giulia",
  LAZIO = "Lazio",
  LIGURIA = "Liguria",
  LOMBARDIA = "Lombardia",
  MARCHE = "Marche",
  MOLISE = "Molise",
  PIEMONTE = "Piemonte",
  PUGLIA = "Puglia",
  SARDEGNA = "Sardegna",
  SICILIA = "Sicilia",
  TOSCANA = "Toscana",
  TRENTINO_ALTO_ADIGE = "Trentino Alto Adige",
  UMBRIA = "Umbria",
  VALLE_D_AOSTA = "Valle d'Aosta",
  VENETO = "Veneto",
}

export const ALL_REGIONS: readonly Region[] = Object.values(Region);

export const isRegion = (value: unknown): value is Region =>
  typeof value === "string" &&
  (ALL_REGIONS as readonly string[]).includes(value);
