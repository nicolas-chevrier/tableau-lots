interface Props {
  onAjouterLot: () => void;
  onChargerExemple: () => void;
}

export default function EtatVide({ onAjouterLot, onChargerExemple }: Props) {
  return (
    <section className="etat etat-vide">
      <p>Aucun lot pour le moment.</p>
      <div className="actions">
        <button type="button" className="bouton-principal" onClick={onAjouterLot}>
          Ajouter un lot
        </button>
        <button type="button" onClick={onChargerExemple}>
          Charger des données d'exemple
        </button>
      </div>
    </section>
  );
}
