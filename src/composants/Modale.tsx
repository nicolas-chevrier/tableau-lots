import { useEffect, useId, useRef, type ReactNode } from 'react';

const FOCALISABLES = 'input, textarea, select, button';

interface Props {
  titre: string;
  onFermer: () => void;
  children: ReactNode;
}

/**
 * Boîte de dialogue modale (§ 5.4). À l'ouverture, le focus va sur l'élément marqué
 * `data-focus-initial`, sinon sur le premier champ ; il est rendu à la fermeture.
 */
export default function Modale({ titre, onFermer, children }: Props) {
  const idTitre = useId();
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const origine = document.activeElement as HTMLElement | null;
    const cible =
      boite.current?.querySelector<HTMLElement>('[data-focus-initial]') ??
      boite.current?.querySelector<HTMLElement>(FOCALISABLES);
    cible?.focus();
    return () => {
      if (origine?.isConnected) origine.focus();
    };
  }, []);

  useEffect(() => {
    // Écoute sur le document : Échap doit fermer même si le focus a quitté la fenêtre.
    function surTouche(evenement: KeyboardEvent) {
      if (evenement.key === 'Escape') {
        evenement.preventDefault();
        onFermer();
        return;
      }
      if (evenement.key !== 'Tab') return;

      // Le focus reste enfermé dans la fenêtre.
      const elements = [...boite.current!.querySelectorAll<HTMLElement>(FOCALISABLES)];
      const premier = elements[0];
      const dernier = elements[elements.length - 1];
      const actif = document.activeElement;
      const dehors = !boite.current!.contains(actif);
      if (evenement.shiftKey && (actif === premier || dehors)) {
        evenement.preventDefault();
        dernier?.focus();
      } else if (!evenement.shiftKey && (actif === dernier || dehors)) {
        evenement.preventDefault();
        premier?.focus();
      }
    }

    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [onFermer]);

  return (
    <div className="voile">
      <div ref={boite} className="modale" role="dialog" aria-modal="true" aria-labelledby={idTitre}>
        <h2 id={idTitre}>{titre}</h2>
        {children}
      </div>
    </div>
  );
}
