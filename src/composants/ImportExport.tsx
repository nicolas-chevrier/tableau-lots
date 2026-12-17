import { useRef, type ChangeEvent } from 'react';
import { telechargerProjet } from '../donnees/fichier';
import type { Projet } from '../donnees/types';
import { analyserDonnees } from '../donnees/validation';

interface Props {
  projet: Projet;
  /** Appelé après le choix d'un fichier, avec null s'il est illisible ou non conforme. */
  onFichierLu: (projet: Projet | null) => void;
}

export default function ImportExport({ projet, onFichierLu }: Props) {
  const selecteur = useRef<HTMLInputElement>(null);

  async function lire(evenement: ChangeEvent<HTMLInputElement>) {
    const champ = evenement.target;
    const fichier = champ.files?.[0];
    if (!fichier) return;
    // Vidé pour que rechoisir le même fichier déclenche à nouveau « change ».
    champ.value = '';
    let importe: Projet | null = null;
    try {
      importe = analyserDonnees(await fichier.text());
    } catch {
      // Fichier impossible à lire : traité comme un fichier invalide.
    }
    onFichierLu(importe);
  }

  return (
    <div className="import-export">
      <button type="button" onClick={() => telechargerProjet(projet)}>
        Exporter
      </button>
      <button type="button" onClick={() => selecteur.current?.click()}>
        Importer
      </button>
      <input
        ref={selecteur}
        type="file"
        accept=".json"
        aria-label="Fichier à importer"
        hidden
        onChange={lire}
      />
    </div>
  );
}
