import { useEffect, useState } from 'react';
import Entete from './composants/Entete';
import ErreurStockage from './composants/ErreurStockage';
import EtatVide from './composants/EtatVide';
import ListeLots from './composants/ListeLots';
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
        <>
          <div className="barre-lots">
            {/* Les fenêtres de saisie viendront avec des tâches ultérieures. */}
            <button type="button" onClick={() => {}}>
              Ajouter un lot
            </button>
          </div>
          <ListeLots
            lots={projet.lots}
            onOuvrirLivraison={() => {}}
            onModifierLot={() => {}}
            onSupprimerLot={() => {}}
          />
        </>
      )}
    </main>
  );
}
