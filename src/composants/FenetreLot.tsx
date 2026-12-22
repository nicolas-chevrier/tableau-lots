import { useState, type FormEvent } from 'react';
import type { SaisieLot } from '../donnees/lots';
import type { Lot } from '../donnees/types';
import Modale from './Modale';

interface Props {
  /** Lot à modifier ; absent pour un ajout. */
  lot?: Lot;
  onEnregistrer: (saisie: SaisieLot) => void;
  onFermer: () => void;
}

export default function FenetreLot({ lot, onEnregistrer, onFermer }: Props) {
  const [nom, setNom] = useState(lot?.nom ?? '');
  const [description, setDescription] = useState(lot?.description ?? '');
  const [erreur, setErreur] = useState(false);

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault();
    if (!nom.trim()) {
      setErreur(true);
      return;
    }
    onEnregistrer({ nom: nom.trim(), description: description.trim() });
  }

  return (
    <Modale titre={lot ? 'Modifier le lot' : 'Ajouter un lot'} onFermer={onFermer}>
      <form onSubmit={enregistrer}>
        <label htmlFor="nom-lot">Nom du lot</label>
        <input
          id="nom-lot"
          type="text"
          maxLength={60}
          aria-required="true"
          aria-invalid={erreur}
          aria-describedby={erreur ? 'erreur-nom-lot' : undefined}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
        />
        {erreur && (
          <p id="erreur-nom-lot" className="erreur">
            Le nom du lot est obligatoire.
          </p>
        )}
        <label htmlFor="description-lot">Description</label>
        <textarea
          id="description-lot"
          rows={3}
          maxLength={200}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="modale-actions">
          <button type="submit" className="bouton-principal">Enregistrer</button>
          <button type="button" onClick={onFermer}>
            Annuler
          </button>
        </div>
      </form>
    </Modale>
  );
}
