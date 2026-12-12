/**
 * Felul în care se uită cumpărătorul la magazin: sortarea, disponibilitatea și
 * modul de afișare.
 *
 * Stau într-un fișier simplu, nu în `ShopToolbar.tsx`: bara e componentă de
 * browser („use client"), iar o constantă importată dintr-un asemenea fișier
 * ajunge pe server ca referință, nu ca listă — `SORTARI.includes` crăpa cu
 * „is not a function" la prima deschidere a paginii.
 */
export const SORTARI = ["rec", "price-asc", "price-desc", "new", "name"] as const;
export type Sortare = (typeof SORTARI)[number];

export const DISPONIBILITATI = ["all", "in", "out"] as const;
export type Disponibilitate = (typeof DISPONIBILITATI)[number];
