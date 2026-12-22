interface Props {
  nomLot: string;
  onModifier: () => void;
  onSupprimer: () => void;
}

export default function ActionsLot({ nomLot, onModifier, onSupprimer }: Props) {
  return (
    <div className="actions-lot">
      <button
        type="button"
        className="bouton-discret"
        aria-label={`Modifier ${nomLot}`}
        onClick={onModifier}
      >
        Modifier
      </button>
      <button
        type="button"
        className="bouton-discret bouton-discret-danger"
        aria-label={`Supprimer ${nomLot}`}
        onClick={onSupprimer}
      >
        Supprimer
      </button>
    </div>
  );
}
