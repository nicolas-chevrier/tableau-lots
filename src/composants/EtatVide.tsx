interface Props {
  onAjouterLot: () => void;
  onChargerExemple: () => void;
}

export default function EtatVide({ onAjouterLot, onChargerExemple }: Props) {
  return (
    <section className="etat">
      <p>Aucun lot pour le moment.</p>
      <div className="actions">
        <button type="button" onClick={onAjouterLot}>
          Ajouter un lot
        </button>
        <button type="button" onClick={onChargerExemple}>
          Charger des données d'exemple
        </button>
      </div>
    </section>
  );
}
