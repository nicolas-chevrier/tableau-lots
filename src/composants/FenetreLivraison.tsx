import { useState, type FormEvent } from 'react';
import { dateDuJour } from '../donnees/dates';
import { normaliserLivraison } from '../donnees/livraisons';
import type { Livraison } from '../donnees/types';
import Modale from './Modale';

interface Props {
  nomLot: string;
  environnement: string;
  livraison: Livraison;
  onEnregistrer: (livraison: Livraison) => void;
  onFermer: () => void;
}

export default function FenetreLivraison({
  nomLot,
  environnement,
  livraison,
  onEnregistrer,
  onFermer,
}: Props) {
  const [livre, setLivre] = useState(livraison.livre);
  const [datePrevue, setDatePrevue] = useState(livraison.datePrevue ?? '');
  const [date, setDate] = useState(livraison.date ?? '');
  const [version, setVersion] = useState(livraison.version ?? '');

  function cocher(coche: boolean) {
    setLivre(coche);
    if (coche && !date) setDate(dateDuJour());
  }

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault();
    onEnregistrer(normaliserLivraison({ livre, datePrevue, date, version }));
  }

  return (
    <Modale titre="Modifier une livraison" onFermer={onFermer}>
      <p className="sous-titre">
        {nomLot} – {environnement}
      </p>
      <form onSubmit={enregistrer}>
        <label htmlFor="date-prevue">Date prévue</label>
        <input
          id="date-prevue"
          type="date"
          max="9999-12-31"
          value={datePrevue}
          onChange={(e) => setDatePrevue(e.target.value)}
        />
        <label className="champ-coche">
          <input
            type="checkbox"
            data-focus-initial
            checked={livre}
            onChange={(e) => cocher(e.target.checked)}
          />
          Livré
        </label>
        <label htmlFor="date-livraison">Date de livraison</label>
        <input
          id="date-livraison"
          type="date"
          // Au-delà, l'année aurait plus de 4 chiffres et les données seraient jugées illisibles.
          max="9999-12-31"
          disabled={!livre}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <label htmlFor="version-livraison">Version</label>
        <input
          id="version-livraison"
          type="text"
          maxLength={30}
          placeholder="ex. 1.2.0"
          disabled={!livre}
          value={version}
          onChange={(e) => setVersion(e.target.value)}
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
