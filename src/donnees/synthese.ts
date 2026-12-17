import { ENVIRONNEMENTS } from './environnements';
import type { EnvironnementId, Lot } from './types';

export interface SyntheseEnvironnement {
  id: EnvironnementId;
  libelle: string;
  livres: number;
  /** Part des lots livrés, en pourcentage arrondi à l'entier. */
  pourcentage: number;
}

/** Comptage des lots livrés par environnement, dans l'ordre du circuit de livraison (§ 5.2). */
export function calculerSynthese(lots: Lot[]): SyntheseEnvironnement[] {
  return ENVIRONNEMENTS.map(({ id, libelle }) => {
    const livres = lots.filter((lot) => lot.livraisons[id].livre).length;
    const pourcentage = lots.length === 0 ? 0 : Math.round((livres / lots.length) * 100);
    return { id, libelle, livres, pourcentage };
  });
}

/** « {x} lot(s) sur {n} en production », « lot » prenant un « s » à partir de 2. */
export function phraseSynthese(enProduction: number, total: number): string {
  return `${enProduction} ${enProduction > 1 ? 'lots' : 'lot'} sur ${total} en production`;
}
