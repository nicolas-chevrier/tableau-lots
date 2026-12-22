import Modale from './Modale';

interface Props {
  nombreLots: number;
  onRemplacer: () => void;
  onFermer: () => void;
}

export default function FenetreImport({ nombreLots, onRemplacer, onFermer }: Props) {
  return (
    <Modale titre="Importer des données" onFermer={onFermer}>
      <p>
        Les données actuelles seront remplacées par celles du fichier ({nombreLots} lot(s)).
        Continuer ?
      </p>
      <div className="modale-actions">
        <button type="button" className="bouton-principal" onClick={onRemplacer}>
          Remplacer
        </button>
        {/* Focus sur « Annuler » : une validation réflexe au clavier n'écrase rien. */}
        <button type="button" data-focus-initial onClick={onFermer}>
          Annuler
        </button>
      </div>
    </Modale>
  );
}
