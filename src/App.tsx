import { useCallback, useEffect, useState } from 'react';
import BandeauSynthese from './composants/BandeauSynthese';
import Entete from './composants/Entete';
import ErreurStockage from './composants/ErreurStockage';
import EtatVide from './composants/EtatVide';
import FenetreLivraison from './composants/FenetreLivraison';
import FenetreLot from './composants/FenetreLot';
import FenetreSuppression from './composants/FenetreSuppression';
import ListeLots from './composants/ListeLots';
import { ENVIRONNEMENTS } from './donnees/environnements';
import { projetExemple } from './donnees/exemple';
import { creerLot, modifierLivraison, modifierLot, supprimerLot } from './donnees/lots';
import { ecrireProjet, lireProjet, projetVide } from './donnees/stockage';
import type { EnvironnementId, Lot, Projet } from './donnees/types';

type Fenetre =
  | { type: 'ajout' }
  | { type: 'modification' | 'suppression'; lot: Lot }
  | { type: 'livraison'; lot: Lot; environnement: EnvironnementId };

export default function App() {
  const [lecture, setLecture] = useState(lireProjet);
  const [fenetre, setFenetre] = useState<Fenetre | null>(null);
  const fermer = useCallback(() => setFenetre(null), []);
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

  function enregistrerLots(lots: Lot[]) {
    enregistrer({ ...projet, lots });
    fermer();
  }

  const ajouter = () => setFenetre({ type: 'ajout' });

  return (
    <main>
      <Entete nom={projet.nom} onRenommer={(nouveauNom) => enregistrer({ ...projet, nom: nouveauNom })} />
      {projet.lots.length === 0 ? (
        <EtatVide onAjouterLot={ajouter} onChargerExemple={() => enregistrer(projetExemple())} />
      ) : (
        <>
          <BandeauSynthese lots={projet.lots} />
          <div className="barre-lots">
            <button type="button" onClick={ajouter}>
              Ajouter un lot
            </button>
          </div>
          <ListeLots
            lots={projet.lots}
            onOuvrirLivraison={(lot, environnement) =>
              setFenetre({ type: 'livraison', lot, environnement })
            }
            onModifierLot={(lot) => setFenetre({ type: 'modification', lot })}
            onSupprimerLot={(lot) => setFenetre({ type: 'suppression', lot })}
          />
        </>
      )}
      {fenetre?.type === 'ajout' && (
        <FenetreLot
          onEnregistrer={(saisie) => enregistrerLots([...projet.lots, creerLot(saisie)])}
          onFermer={fermer}
        />
      )}
      {fenetre?.type === 'modification' && (
        <FenetreLot
          lot={fenetre.lot}
          onEnregistrer={(saisie) => enregistrerLots(modifierLot(projet.lots, fenetre.lot.id, saisie))}
          onFermer={fermer}
        />
      )}
      {fenetre?.type === 'livraison' && (
        <FenetreLivraison
          nomLot={fenetre.lot.nom}
          environnement={ENVIRONNEMENTS.find((e) => e.id === fenetre.environnement)!.libelle}
          livraison={fenetre.lot.livraisons[fenetre.environnement]}
          onEnregistrer={(livraison) =>
            enregistrerLots(
              modifierLivraison(projet.lots, fenetre.lot.id, fenetre.environnement, livraison),
            )
          }
          onFermer={fermer}
        />
      )}
      {fenetre?.type === 'suppression' && (
        <FenetreSuppression
          lot={fenetre.lot}
          onSupprimer={() => enregistrerLots(supprimerLot(projet.lots, fenetre.lot.id))}
          onFermer={fermer}
        />
      )}
    </main>
  );
}
