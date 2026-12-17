import { useEffect, useState } from 'react';
import Entete from './composants/Entete';
import ErreurStockage from './composants/ErreurStockage';
import EtatVide from './composants/EtatVide';
import { projetExemple } from './donnees/exemple';
import { ecrireProjet, lireProjet, projetVide } from './donnees/stockage';
import type { Projet } from './donnees/types';

export default function App() {
  const [lecture, setLecture] = useState(lireProjet);
  const nom = lecture.ok ? lecture.projet.nom : null;

  useEffect(() => {
    document.title = nom === null ? 'Tableau des lots' : `Tableau des lots – ${nom}`;
  }, [nom]);

  /** Toute modification du projet passe par ici : elle est enregistrée immédiatement. */
  function enregistrer(projet: Projet) {
    ecrireProjet(projet);
    setLecture({ ok: true, projet });
  }

  if (!lecture.ok) {
    return (
      <main>
        <ErreurStockage onReinitialiser={() => enregistrer(projetVide())} />
      </main>
    );
  }

  const { projet } = lecture;

  return (
    <main>
      <Entete nom={projet.nom} onRenommer={(nouveauNom) => enregistrer({ ...projet, nom: nouveauNom })} />
      {projet.lots.length === 0 ? (
        <EtatVide
          // La fenêtre d'ajout de lot viendra avec une tâche ultérieure.
          onAjouterLot={() => {}}
          onChargerExemple={() => enregistrer(projetExemple())}
        />
      ) : (
        <ul>
          {projet.lots.map((lot) => (
            <li key={lot.id}>{lot.nom}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
