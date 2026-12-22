import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

interface Props {
  nom: string;
  onRenommer: (nom: string) => void;
  /** Actions affichées à droite de l'en-tête. */
  children?: ReactNode;
}

export default function Entete({ nom, onRenommer, children }: Props) {
  const [edition, setEdition] = useState(false);
  const [saisie, setSaisie] = useState('');
  const [erreur, setErreur] = useState(false);
  const champ = useRef<HTMLInputElement>(null);
  const boutonRenommer = useRef<HTMLButtonElement>(null);
  const rendreLeFocus = useRef(false);

  useEffect(() => {
    if (edition) {
      champ.current?.focus();
    } else if (rendreLeFocus.current) {
      rendreLeFocus.current = false;
      boutonRenommer.current?.focus();
    }
  }, [edition]);

  function ouvrir() {
    setSaisie(nom);
    setErreur(false);
    setEdition(true);
  }

  function fermer() {
    rendreLeFocus.current = true;
    setEdition(false);
  }

  function valider(evenement: FormEvent) {
    evenement.preventDefault();
    const nouveauNom = saisie.trim();
    if (!nouveauNom) {
      setErreur(true);
      return;
    }
    onRenommer(nouveauNom);
    fermer();
  }

  function annulerSurEchap(evenement: KeyboardEvent) {
    if (evenement.key === 'Escape') {
      evenement.preventDefault();
      fermer();
    }
  }

  return (
    <header className="entete">
      {edition ? (
        <form className="entete-formulaire" onSubmit={valider} onKeyDown={annulerSurEchap}>
          <input
            ref={champ}
            type="text"
            aria-label="Nom du projet"
            aria-invalid={erreur}
            aria-describedby={erreur ? 'erreur-nom-projet' : undefined}
            maxLength={80}
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
          />
          <button type="submit" className="bouton-principal">Valider</button>
          <button type="button" onClick={fermer}>
            Annuler
          </button>
          {erreur && (
            <p id="erreur-nom-projet" className="erreur">
              Le nom du projet est obligatoire.
            </p>
          )}
        </form>
      ) : (
        <>
          <h1>{nom}</h1>
          <button
            ref={boutonRenommer}
            type="button"
            className="bouton-discret"
            onClick={ouvrir}
          >
            Renommer le projet
          </button>
        </>
      )}
      {children}
    </header>
  );
}
