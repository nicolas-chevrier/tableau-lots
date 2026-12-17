import type { Livraison } from './types';

/** Valeurs des champs de la fenêtre « Modifier une livraison » ; chaîne vide = non renseigné. */
export interface SaisieLivraison {
  livre: boolean;
  date: string;
  version: string;
}

/**
 * Livraison à enregistrer à partir de la saisie (§ 5.4.3) : ni date ni version si non livré,
 * version sans espaces de début/fin ni « v » initial, champs vides omis.
 */
export function normaliserLivraison({ livre, date, version }: SaisieLivraison): Livraison {
  if (!livre) return { livre };
  const numero = version.trim().replace(/^v/i, '').trim();
  return {
    livre,
    ...(date && { date }),
    ...(numero && { version: numero }),
  };
}
