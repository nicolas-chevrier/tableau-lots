import { formaterDate } from '../donnees/dates';
import type { Livraison } from '../donnees/types';

interface Props {
  nomLot: string;
  environnement: string;
  livraison: Livraison;
  onClick: () => void;
}

export default function CaseLivraison({ nomLot, environnement, livraison, onClick }: Props) {
  const etat = livraison.livre ? 'Livré' : 'Non livré';

  return (
    <button
      type="button"
      className="case-livraison"
      aria-label={`${nomLot} – ${environnement} : ${etat}`}
      onClick={onClick}
    >
      <span className={livraison.livre ? 'pastille pastille-livre' : 'pastille'}>{etat}</span>
      {!livraison.livre && livraison.datePrevue && (
        <span className="case-prevue">prévu le {formaterDate(livraison.datePrevue)}</span>
      )}
      {livraison.livre && livraison.date && (
        <span className="case-date">{formaterDate(livraison.date)}</span>
      )}
      {livraison.livre && livraison.version && (
        <span className="case-version">v{livraison.version}</span>
      )}
    </button>
  );
}
