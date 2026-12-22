import type { Lot } from '../donnees/types';
import Modale from './Modale';

interface Props {
  lot: Lot;
  onSupprimer: () => void;
  onFermer: () => void;
}

export default function FenetreSuppression({ lot, onSupprimer, onFermer }: Props) {
  return (
    <Modale titre="Supprimer le lot" onFermer={onFermer}>
      <p>Supprimer définitivement le lot « {lot.nom} » ?</p>
      <div className="modale-actions">
        <button type="button" className="bouton-danger" onClick={onSupprimer}>
          Supprimer
        </button>
        {/* Focus sur « Annuler » : une validation réflexe au clavier ne supprime rien. */}
        <button type="button" data-focus-initial onClick={onFermer}>
          Annuler
        </button>
      </div>
    </Modale>
  );
}
