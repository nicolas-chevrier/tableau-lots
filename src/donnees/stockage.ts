import type { Projet } from './types';
import { analyserDonnees, VERSION_FORMAT } from './validation';

export const CLE_STOCKAGE = 'tableau-lots:v1';

export function projetVide(): Projet {
  return { nom: 'Mon projet', lots: [] };
}

export type Lecture = { ok: true; projet: Projet } | { ok: false };

/** Lit le projet enregistré, sans jamais modifier le stockage. */
export function lireProjet(): Lecture {
  let texte: string | null;
  try {
    texte = localStorage.getItem(CLE_STOCKAGE);
  } catch {
    return { ok: false };
  }
  if (texte === null) return { ok: true, projet: projetVide() };

  const projet = analyserDonnees(texte);
  return projet ? { ok: true, projet } : { ok: false };
}

/** Format § 4.4, commun au stockage et à l'export. */
export function serialiserProjet(projet: Projet): string {
  return JSON.stringify({ version: VERSION_FORMAT, projet });
}

export function ecrireProjet(projet: Projet): void {
  localStorage.setItem(CLE_STOCKAGE, serialiserProjet(projet));
}
