import type { Livraison } from './types';

/** Valeurs des champs de la fenêtre « Modifier une livraison » ; chaîne vide = non renseigné. */
export interface SaisieLivraison {
  livre: boolean;
  datePrevue?: string;
  date: string;
  version: string;
}

/**
 * Livraison à enregistrer à partir de la saisie (§ 5.4.3) : ni date de livraison ni version si non livré,
 * version sans espaces de début/fin ni « v » initial, champs vides omis.
 */
export function normaliserLivraison({
  livre,
  datePrevue,
  date,
  version,
}: SaisieLivraison): Livraison {
  const prevision = datePrevue && { datePrevue };
  if (!livre) return { livre, ...prevision };
  const numero = version.trim().replace(/^v/i, '').trim();
  return {
    livre,
    ...prevision,
    ...(date && { date }),
    ...(numero && { version: numero }),
  };
}
