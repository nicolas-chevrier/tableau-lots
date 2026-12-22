import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { dateDuJour, formaterDate } from '../donnees/dates';
import {
  bornesSprint,
  calculerChronogramme,
  decalerDeSprints,
  numeroSprint,
  trimestreSprint,
  type LivraisonReperee,
} from '../donnees/sprints';
import type { EnvironnementId, Livraison, Lot } from '../donnees/types';

interface Props {
  lots: Lot[];
  onOuvrirLivraison: (lot: Lot, environnement: EnvironnementId) => void;
  onModifierLivraison: (lot: Lot, environnement: EnvironnementId, livraison: Livraison) => void;
}

/** Déplacement du pointeur, en pixels, à partir duquel un appui devient un glissement. */
const SEUIL_GLISSEMENT = 5;
/** Près des bords, le chronogramme défile pour atteindre les sprints cachés. */
const BORD_DEFILEMENT = 40;
const PAS_DEFILEMENT = 10;

interface Glissement {
  cle: string;
  /** Décalage horizontal de la livraison par rapport à sa place d'origine. */
  decalage: number;
  /** Sprint survolé, ou null en dehors des colonnes : lâcher n'a alors aucun effet. */
  cible: number | null;
}

const cleLivraison = ({ lot, environnement }: LivraisonReperee) => `${lot.id}|${environnement}`;

/** Classe du demi-tronçon d'une colonne : plein entre deux livraisons faites, sinon prévu. */
function troncon(cote: 'avant' | 'apres', livre: boolean, total: boolean) {
  if (livre) return `trajet-${cote}`;
  return total && `trajet-${cote} trajet-${cote}-prevu`;
}

/** Livraisons faites et prévues, un lot par ligne et un sprint de 3 semaines par colonne. */
/** Date qui place la livraison dans la grille : réelle si elle est faite, prévue sinon. */
function dateAffichee({ lot, environnement, prevue }: LivraisonReperee): string {
  const { date, datePrevue } = lot.livraisons[environnement];
  return (prevue ? datePrevue : date)!;
}

export default function Chronogramme({ lots, onOuvrirLivraison, onModifierLivraison }: Props) {
  const [ensemble, setEnsemble] = useState(false);
  const [edition, setEdition] = useState(false);
  const [glissement, setGlissement] = useState<Glissement | null>(null);
  const prise = useRef<{ cle: string; depart: number; defilement: number; x: number } | null>(null);
  /** Vrai juste après un glissement : le clic qui le termine ne doit pas ouvrir la fenêtre. */
  const ignorerClic = useRef(false);
  const cleAFocaliser = useRef<string | null>(null);
  const defilement = useRef<HTMLDivElement>(null);
  const colonneCourante = useRef<HTMLTableCellElement>(null);
  const { lignes, sprints, courant, sansDate, horsPeriode } = calculerChronogramme(
    lots,
    dateDuJour(),
  );

  const trimestres: { libelle: string; nombre: number }[] = [];
  for (const sprint of sprints) {
    const libelle = trimestreSprint(sprint);
    const dernier = trimestres.at(-1);
    if (dernier?.libelle === libelle) dernier.nombre++;
    else trimestres.push({ libelle, nombre: 1 });
  }

  /** Place le sprint en cours aux deux tiers : les livraisons récentes restent visibles. */
  const allerAuSprintCourant = useCallback(() => {
    const zone = defilement.current;
    const colonne = colonneCourante.current;
    if (zone && colonne) zone.scrollLeft = colonne.offsetLeft - (zone.clientWidth * 2) / 3;
  }, []);

  useEffect(allerAuSprintCourant, [allerAuSprintCourant, ensemble]);

  // Une livraison déplacée au clavier change de colonne : le focus la suit.
  useEffect(() => {
    if (cleAFocaliser.current === null) return;
    const cle = cleAFocaliser.current;
    cleAFocaliser.current = null;
    [...defilement.current!.querySelectorAll<HTMLElement>('[data-cle]')]
      .find((element) => element.dataset.cle === cle)
      ?.focus();
  }, [lots]);

  /** Sprint dont la colonne contient cette abscisse, hors de la colonne « Lot » qui la recouvre. */
  function sprintSous(x: number): number | null {
    const zone = defilement.current!;
    if (x < zone.querySelector('.chronogramme-lot')!.getBoundingClientRect().right) return null;
    if (x > zone.getBoundingClientRect().right) return null;
    const rang = [...zone.querySelectorAll('.sprint')].findIndex((colonne) => {
      const { left, right } = colonne.getBoundingClientRect();
      return x >= left && x < right;
    });
    return sprints[rang] ?? null;
  }

  function suivre(x: number) {
    const debut = prise.current;
    if (!debut) return;
    debut.x = x;
    setGlissement({
      cle: debut.cle,
      decalage: x - debut.depart + defilement.current!.scrollLeft - debut.defilement,
      cible: sprintSous(x),
    });
  }

  function terminerGlissement() {
    if (glissement) ignorerClic.current = true;
    prise.current = null;
    setGlissement(null);
  }

  const enGlissement = glissement !== null;
  useEffect(() => {
    if (!enGlissement) return;
    const minuterie = setInterval(() => {
      const zone = defilement.current;
      if (!zone || !prise.current) return;
      const { x } = prise.current;
      const gauche = zone.querySelector('.chronogramme-lot')!.getBoundingClientRect().right;
      const { right: droite } = zone.getBoundingClientRect();
      const avant = zone.scrollLeft;
      if (x < gauche + BORD_DEFILEMENT) zone.scrollLeft -= PAS_DEFILEMENT;
      else if (x > droite - BORD_DEFILEMENT) zone.scrollLeft += PAS_DEFILEMENT;
      if (zone.scrollLeft !== avant) suivre(x);
    }, 16);
    function surEchap(evenement: globalThis.KeyboardEvent) {
      if (evenement.key !== 'Escape') return;
      ignorerClic.current = true;
      prise.current = null;
      setGlissement(null);
    }
    document.addEventListener('keydown', surEchap);
    return () => {
      clearInterval(minuterie);
      document.removeEventListener('keydown', surEchap);
    };
  }, [enGlissement]);

  /** Garde le même jour dans le sprint d'arrivée : un mardi de 2e semaine le reste. */
  function deplacer(livraison: LivraisonReperee, sprint: number) {
    const { lot, environnement, prevue } = livraison;
    const date = dateAffichee(livraison);
    const ecart = sprint - numeroSprint(date);
    if (ecart === 0) return;
    onModifierLivraison(lot, environnement, {
      ...lot.livraisons[environnement],
      [prevue ? 'datePrevue' : 'date']: decalerDeSprints(date, ecart),
    });
  }

  /** Gestes du mode édition, pour une livraison placée dans la grille. */
  const gestes = (livraison: LivraisonReperee) => ({
    onPointerDown(evenement: PointerEvent<HTMLButtonElement>) {
      ignorerClic.current = false;
      if (evenement.button !== 0) return;
      evenement.currentTarget.setPointerCapture?.(evenement.pointerId);
      prise.current = {
        cle: cleLivraison(livraison),
        depart: evenement.clientX,
        defilement: defilement.current!.scrollLeft,
        x: evenement.clientX,
      };
    },
    onPointerMove(evenement: PointerEvent) {
      const debut = prise.current;
      if (!debut) return;
      if (glissement || Math.abs(evenement.clientX - debut.depart) >= SEUIL_GLISSEMENT) {
        suivre(evenement.clientX);
      }
    },
    onPointerUp(evenement: PointerEvent) {
      const cible = glissement && prise.current ? sprintSous(evenement.clientX) : null;
      terminerGlissement();
      if (cible !== null) deplacer(livraison, cible);
    },
    onPointerCancel: terminerGlissement,
    onKeyDown(evenement: KeyboardEvent) {
      const pas = { ArrowLeft: -1, ArrowRight: 1 }[evenement.key];
      if (!pas) return;
      evenement.preventDefault();
      const sprint = numeroSprint(dateAffichee(livraison)) + pas;
      if (!sprints.includes(sprint)) return;
      cleAFocaliser.current = cleLivraison(livraison);
      deplacer(livraison, sprint);
    },
  });

  /** Pendant un glissement, annonce la date que prendra la livraison. */
  function apercu(): string | null {
    if (!glissement) return null;
    const livraison = lignes
      .flatMap(({ parSprint }) => [...parSprint.values()].flat())
      .find((l) => cleLivraison(l) === glissement.cle);
    if (!livraison) return null;
    const nom = `${livraison.lot.nom} – ${livraison.libelle}`;
    if (glissement.cible === null) return `${nom} : date inchangée`;
    const date = dateAffichee(livraison);
    const nouvelle = decalerDeSprints(date, glissement.cible - numeroSprint(date));
    return `${nom} : ${livraison.prevue ? 'prévu' : 'livré'} le ${formaterDate(nouvelle)}`;
  }

  const liste = (livraisons: LivraisonReperee[], dansGrille = false) => (
    <ul className="evenements">
      {livraisons.map((livraison) => {
        const { lot, environnement, libelle, prevue } = livraison;
        const cle = cleLivraison(livraison);
        const deplacable = edition && dansGrille;
        const glisse = glissement?.cle === cle;
        const { datePrevue, date, version } = lot.livraisons[environnement];
        const description = [
          `${lot.nom} – ${libelle}`,
          version && `v${version}`,
          datePrevue && `prévu le ${formaterDate(datePrevue)}`,
          !prevue && (date ? `livré le ${formaterDate(date)}` : 'livré, sans date'),
        ]
          .filter(Boolean)
          .join(', ');
        return (
          <li key={cle}>
            <button
              type="button"
              className={[
                'evenement',
                environnement === 'prod' && 'evenement-prod',
                prevue && 'evenement-prevu',
                deplacable && 'evenement-deplacable',
                glisse && 'evenement-glisse',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-label={description}
              title={edition ? undefined : description}
              data-cle={cle}
              style={glisse ? { transform: `translateX(${glissement.decalage}px)` } : undefined}
              {...(deplacable && gestes(livraison))}
              onClick={() => {
                if (ignorerClic.current) ignorerClic.current = false;
                else onOuvrirLivraison(lot, environnement);
              }}
            >
              <span className="evenement-lot">{lot.nom}</span>
              <span className="evenement-env">{libelle}</span>
              {prevue && <span className="evenement-version">prévu</span>}
              {version && <span className="evenement-version">v{version}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section
      className={[
        'chronogramme',
        ensemble && 'chronogramme-ensemble',
        edition && 'chronogramme-edition',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label="Chronogramme des livraisons"
    >
      <div className="chronogramme-tete">
        <p className="legende">
          <span className="legende-prod">Prod livrée</span>
          <span>Autre livraison faite</span>
          <span className="legende-prod legende-prevu">Prod prévue</span>
          <span className="legende-prevu">Autre livraison prévue</span>
        </p>
        <div className="chronogramme-commandes">
          <button type="button" aria-pressed={edition} onClick={() => setEdition(!edition)}>
            Mode édition
          </button>
          <button type="button" aria-pressed={ensemble} onClick={() => setEnsemble(!ensemble)}>
            Vue d'ensemble
          </button>
          <button type="button" onClick={allerAuSprintCourant}>
            Sprint en cours
          </button>
        </div>
      </div>
      {edition && (
        <p className="chronogramme-aide" role="status">
          {apercu() ??
            'Glisser une livraison vers un autre sprint pour changer sa date, ou la sélectionner et utiliser les flèches gauche et droite.'}
        </p>
      )}
      <div
        ref={defilement}
        className="chronogramme-defilement"
        tabIndex={0}
        role="group"
        aria-label="Sprints"
      >
        <table style={{ '--nombre-sprints': sprints.length } as CSSProperties}>
          <thead>
            <tr>
              <th scope="col" rowSpan={2} className="chronogramme-lot">
                Lot
              </th>
              {trimestres.map(({ libelle, nombre }) => (
                <th
                  key={libelle}
                  scope="colgroup"
                  colSpan={nombre}
                  aria-label={libelle}
                  className={nombre < 4 ? 'trimestre trimestre-court' : 'trimestre'}
                >
                  {/* Sur une seule colonne, le libellé l'élargirait. */}
                  {nombre > 1 && <span>{libelle}</span>}
                </th>
              ))}
            </tr>
            <tr>
              {sprints.map((sprint) => {
                const { debut, fin } = bornesSprint(sprint);
                const nom = sprint >= 1 ? `Sprint ${sprint}` : 'Avant le sprint 1';
                const periode = `${nom}, du ${formaterDate(debut)} au ${formaterDate(fin)}`;
                return (
                  <th
                    key={sprint}
                    ref={sprint === courant ? colonneCourante : undefined}
                    scope="col"
                    className={[
                      'sprint',
                      sprint % 5 === 0 && 'sprint-repere',
                      !lignes.some(({ parSprint }) => parSprint.has(sprint)) && 'sprint-vide',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-current={sprint === courant ? 'date' : undefined}
                    aria-label={periode}
                    title={periode}
                  >
                    <span className="sprint-numero">
                      {sprint >= 1 && (
                        <>
                          <span className="sprint-prefixe">S</span>
                          {sprint}
                        </>
                      )}
                    </span>
                    <span className="sprint-debut">{formaterDate(debut).slice(0, 5)}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {lignes.map(({ lot, parSprint, total, livre }) => (
              <tr key={lot.id}>
                <th scope="row" className="chronogramme-lot">
                  <strong>{lot.nom}</strong>
                </th>
                {sprints.map((sprint) => (
                  <td
                    key={sprint}
                    className={[
                      sprint === courant && 'sprint-courant',
                      glissement?.cible === sprint &&
                        glissement.cle.startsWith(`${lot.id}|`) &&
                        'sprint-cible',
                      troncon(
                        'avant',
                        sprint > livre.premier && sprint <= livre.dernier,
                        sprint > total.premier && sprint <= total.dernier,
                      ),
                      troncon(
                        'apres',
                        sprint >= livre.premier && sprint < livre.dernier,
                        sprint >= total.premier && sprint < total.dernier,
                      ),
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {parSprint.has(sprint) && liste(parSprint.get(sprint)!, true)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sansDate.length > 0 && (
        <div className="chronogramme-reste">
          <h2>Livraisons sans date</h2>
          {liste(sansDate)}
        </div>
      )}
      {horsPeriode.length > 0 && (
        <div className="chronogramme-reste">
          <h2>Livraisons hors du chronogramme</h2>
          {liste(horsPeriode)}
        </div>
      )}
    </section>
  );
}
