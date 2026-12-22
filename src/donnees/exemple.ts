import type { Livraison, Projet } from './types';

const livre = (date: string, version: string): Livraison => ({ livre: true, date, version });
const prevu = (datePrevue: string): Livraison => ({ livre: false, datePrevue });

/** Données d'exemple (§ 4.3), avec de nouveaux identifiants à chaque appel. */
export function projetExemple(): Projet {
  return {
    nom: 'Projet exemple',
    lots: [
      {
        id: crypto.randomUUID(),
        nom: 'Lot 1',
        description: 'Socle et authentification',
        livraisons: {
          dev: livre('2026-09-01', '1.0.0'),
          ia: livre('2026-09-15', '1.0.0'),
          iia: livre('2026-10-01', '1.0.1'),
          preprod: livre('2026-10-15', '1.0.1'),
          prod: livre('2026-11-02', '1.0.1'),
        },
      },
      {
        id: crypto.randomUUID(),
        nom: 'Lot 2',
        description: 'Gestion des dossiers',
        livraisons: {
          dev: livre('2026-10-20', '2.0.0'),
          ia: livre('2026-11-05', '2.0.0'),
          iia: livre('2026-11-25', '2.0.2'),
          preprod: prevu('2027-01-11'),
          prod: prevu('2027-02-01'),
        },
      },
      {
        id: crypto.randomUUID(),
        nom: 'Lot 3',
        description: 'Tableaux de bord',
        livraisons: {
          dev: livre('2026-12-01', '3.0.0-rc1'),
          ia: prevu('2027-02-15'),
          iia: prevu('2027-03-15'),
          preprod: prevu('2027-04-12'),
          prod: prevu('2027-05-10'),
        },
      },
    ],
  };
}
