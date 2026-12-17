import { ENVIRONNEMENTS } from '../donnees/environnements';
import type { EnvironnementId, Lot } from '../donnees/types';
import useMediaQuery from '../useMediaQuery';
import ActionsLot from './ActionsLot';
import CaseLivraison from './CaseLivraison';

/** Seuil responsive (§ 8) : tableau à partir de 768 px inclus, cartes en dessous. */
export const REQUETE_ETROIT = '(width < 768px)';

interface Props {
  lots: Lot[];
  onOuvrirLivraison: (lot: Lot, environnement: EnvironnementId) => void;
  onModifierLot: (lot: Lot) => void;
  onSupprimerLot: (lot: Lot) => void;
}

export default function ListeLots({ lots, onOuvrirLivraison, onModifierLot, onSupprimerLot }: Props) {
  const etroit = useMediaQuery(REQUETE_ETROIT);

  const caseLivraison = (lot: Lot, id: EnvironnementId, libelle: string) => (
    <CaseLivraison
      nomLot={lot.nom}
      environnement={libelle}
      livraison={lot.livraisons[id]}
      onClick={() => onOuvrirLivraison(lot, id)}
    />
  );

  const actions = (lot: Lot) => (
    <ActionsLot
      nomLot={lot.nom}
      onModifier={() => onModifierLot(lot)}
      onSupprimer={() => onSupprimerLot(lot)}
    />
  );

  if (etroit) {
    return (
      <div className="cartes">
        {lots.map((lot) => (
          <article key={lot.id} className="carte">
            <h2>{lot.nom}</h2>
            {lot.description && <p className="description">{lot.description}</p>}
            <ul>
              {ENVIRONNEMENTS.map(({ id, libelle }) => (
                <li key={id}>
                  <span>{libelle}</span>
                  {caseLivraison(lot, id, libelle)}
                </li>
              ))}
            </ul>
            {actions(lot)}
          </article>
        ))}
      </div>
    );
  }

  return (
    <table className="tableau">
      <thead>
        <tr>
          <th scope="col" className="colonne-lot">
            Lot
          </th>
          {ENVIRONNEMENTS.map(({ id, libelle }) => (
            <th key={id} scope="col">
              {libelle}
            </th>
          ))}
          <th scope="col" className="colonne-actions">
            Actions
          </th>
        </tr>
      </thead>
      <tbody>
        {lots.map((lot) => (
          <tr key={lot.id}>
            <th scope="row">
              <strong>{lot.nom}</strong>
              {lot.description && <span className="description">{lot.description}</span>}
            </th>
            {ENVIRONNEMENTS.map(({ id, libelle }) => (
              <td key={id}>{caseLivraison(lot, id, libelle)}</td>
            ))}
            <td>{actions(lot)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
