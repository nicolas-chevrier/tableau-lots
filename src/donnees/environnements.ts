import type { EnvironnementId } from './types';

/** Liste fixe des environnements, dans l'ordre du circuit de livraison. */
export const ENVIRONNEMENTS: ReadonlyArray<{ id: EnvironnementId; libelle: string }> = [
  { id: 'dev', libelle: 'Dev' },
  { id: 'ia', libelle: 'IA' },
  { id: 'iia', libelle: 'IIA' },
  { id: 'preprod', libelle: 'Préprod' },
  { id: 'prod', libelle: 'Prod' },
];
