import { ENVIRONNEMENTS } from './environnements';
import type { EnvironnementId, Livraison, Lot } from './types';

/** Champs d'un lot saisis par l'utilisateur. */
export type SaisieLot = Pick<Lot, 'nom' | 'description'>;

/** Nouveau lot, non livré dans les 5 environnements (§ 4.1). */
export function creerLot({ nom, description }: SaisieLot): Lot {
  const livraisons = {} as Record<EnvironnementId, Livraison>;
  for (const { id } of ENVIRONNEMENTS) livraisons[id] = { livre: false };
  return { id: crypto.randomUUID(), nom, description, livraisons };
}

/** Remplace le nom et la description d'un lot, sans toucher à ses livraisons. */
export function modifierLot(lots: Lot[], id: string, { nom, description }: SaisieLot): Lot[] {
  return lots.map((lot) => (lot.id === id ? { ...lot, nom, description } : lot));
}

/** Remplace la livraison d'un lot dans un environnement. */
export function modifierLivraison(
  lots: Lot[],
  id: string,
  environnement: EnvironnementId,
  livraison: Livraison,
): Lot[] {
  return lots.map((lot) =>
    lot.id === id
      ? { ...lot, livraisons: { ...lot.livraisons, [environnement]: livraison } }
      : lot,
  );
}

export function supprimerLot(lots: Lot[], id: string): Lot[] {
  return lots.filter((lot) => lot.id !== id);
}
