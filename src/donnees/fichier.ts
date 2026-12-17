import { serialiserProjet } from './stockage';
import type { Projet } from './types';

export const NOM_FICHIER_EXPORT = 'tableau-lots.json';

/** Déclenche le téléchargement du projet au format § 4.4. */
export function telechargerProjet(projet: Projet): void {
  const url = URL.createObjectURL(
    new Blob([serialiserProjet(projet)], { type: 'application/json' }),
  );
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = NOM_FICHIER_EXPORT;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  // Différé : certains navigateurs lisent l'URL après le retour de click().
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
