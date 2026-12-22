interface Props {
  onReinitialiser: () => void;
}

export default function ErreurStockage({ onReinitialiser }: Props) {
  return (
    <section className="etat">
      <p role="alert" className="erreur">
        Les données enregistrées sont illisibles.
      </p>
      <button type="button" className="bouton-principal" onClick={onReinitialiser}>
        Réinitialiser les données
      </button>
    </section>
  );
}
