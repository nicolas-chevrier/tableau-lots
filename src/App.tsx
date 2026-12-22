import { useCallback, useEffect, useState } from 'react';
import BandeauSynthese from './composants/BandeauSynthese';
import ChoixVue, { type Vue } from './composants/ChoixVue';
import Chronogramme from './composants/Chronogramme';
import Entete from './composants/Entete';
import ErreurStockage from './composants/ErreurStockage';
import EtatVide from './composants/EtatVide';
import FenetreImport from './composants/FenetreImport';
import FenetreLivraison from './composants/FenetreLivraison';
import FenetreLot from './composants/FenetreLot';
import FenetreSuppression from './composants/FenetreSuppression';
import ImportExport from './composants/ImportExport';
import ListeLots from './composants/ListeLots';
import { ENVIRONNEMENTS } from './donnees/environnements';
import { projetExemple } from './donnees/exemple';
import { creerLot, modifierLivraison, modifierLot, supprimerLot } from './donnees/lots';
import { ecrireProjet, lireProjet, projetVide } from './donnees/stockage';
import type { EnvironnementId, Lot, Projet } from './donnees/types';

type Fenetre =
  | { type: 'ajout' }
  | { type: 'import'; projet: Projet }
  | { type: 'modification' | 'suppression'; lot: Lot }
  | { type: 'livraison'; lot: Lot; environnement: EnvironnementId };

export default function App() {
  const [lecture, setLecture] = useState(lireProjet);
  const [fenetre, setFenetre] = useState<Fenetre | null>(null);
  const [vue, setVue] = useState<Vue>('tableau');
  const [erreurImport, setErreurImport] = useState(false);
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
  const ouvrirLivraison = (lot: Lot, environnement: EnvironnementId) =>
    setFenetre({ type: 'livraison', lot, environnement });

  function proposerImport(importe: Projet | null) {
    setErreurImport(importe === null);
    if (importe) setFenetre({ type: 'import', projet: importe });
  }

  return (
    <main>
      <Entete nom={projet.nom} onRenommer={(nouveauNom) => enregistrer({ ...projet, nom: nouveauNom })}>
        <ImportExport projet={projet} onFichierLu={proposerImport} />
      </Entete>
      {erreurImport && (
        <div className="erreur-import">
          <p role="alert" className="erreur">
            Fichier invalide : impossible d'importer ces données.
          </p>
          <button type="button" onClick={() => setErreurImport(false)}>
            Fermer
          </button>
        </div>
      )}
      {projet.lots.length === 0 ? (
        <EtatVide onAjouterLot={ajouter} onChargerExemple={() => enregistrer(projetExemple())} />
      ) : (
        <>
          <div className={vue === 'tableau' ? 'tete-lots tete-alignee' : 'tete-lots'}>
            <BandeauSynthese lots={projet.lots} />
            <div className="barre-lots">
              <ChoixVue vue={vue} onChoisir={setVue} />
              <button type="button" className="bouton-principal" onClick={ajouter}>
                Ajouter un lot
              </button>
            </div>
          </div>
          {vue === 'chronogramme' ? (
            <Chronogramme
              lots={projet.lots}
              onOuvrirLivraison={ouvrirLivraison}
              onModifierLivraison={(lot, environnement, livraison) =>
                enregistrerLots(modifierLivraison(projet.lots, lot.id, environnement, livraison))
              }
            />
          ) : (
            <ListeLots
              lots={projet.lots}
              onOuvrirLivraison={ouvrirLivraison}
              onModifierLot={(lot) => setFenetre({ type: 'modification', lot })}
              onSupprimerLot={(lot) => setFenetre({ type: 'suppression', lot })}
            />
          )}
        </>
      )}
      {fenetre?.type === 'import' && (
        <FenetreImport
          nombreLots={fenetre.projet.lots.length}
          onRemplacer={() => {
            enregistrer(fenetre.projet);
            fermer();
          }}
          onFermer={fermer}
        />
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
