/** Campi che si possono collegare alle colonne del file da importare */
export const IMPORT_FIELDS = ["fullName", "firstName", "lastName", "phone", "email", "birthDate", "since", "notes", "tags", "source", "marketingConsent"] as const;
export type ImportField = (typeof IMPORT_FIELDS)[number];
export type Mapping = Partial<Record<ImportField, number>>;
