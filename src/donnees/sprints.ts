import { ENVIRONNEMENTS } from './environnements';
import type { EnvironnementId, Lot } from './types';

/** Repère du calendrier des sprints : le sprint 10 débute le lundi 21/12/2026. */
const REPERE = { numero: 10, debut: '2026-12-21' };
const JOURS_PAR_SPRINT = 21;
const MS_PAR_JOUR = 86_400_000;

/** Le chronogramme s'arrête au sprint contenant ce jour. */
const DERNIER_JOUR = '2028-12-31';
/** Avant, une date est sans doute une faute de frappe : elle n'étire pas le chronogramme. */
const SPRINT_MIN = -51;

export interface LivraisonReperee {
  lot: Lot;
  environnement: EnvironnementId;
  libelle: string;
  /** Vrai tant que la livraison n'est pas faite : elle est placée à sa date prévue. */
  prevue: boolean;
}

// En UTC : tous les jours durent 24 h, sans décalage au changement d'heure.
const versJour = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / MS_PAR_JOUR;
const versIso = (jour: number) => new Date(jour * MS_PAR_JOUR).toISOString().slice(0, 10);

/** Numéro du sprint contenant cette date ; 0 ou moins avant le début du sprint 1. */
export function numeroSprint(iso: string): number {
  return REPERE.numero + Math.floor((versJour(iso) - versJour(REPERE.debut)) / JOURS_PAR_SPRINT);
}

/** Même jour, un certain nombre de sprints plus tard (ou plus tôt). */
export function decalerDeSprints(iso: string, nombre: number): string {
  return versIso(versJour(iso) + nombre * JOURS_PAR_SPRINT);
}

/** Premier et dernier jours du sprint, du lundi au dimanche. */
export function bornesSprint(numero: number): { debut: string; fin: string } {
  const debut = versJour(REPERE.debut) + (numero - REPERE.numero) * JOURS_PAR_SPRINT;
  return { debut: versIso(debut), fin: versIso(debut + JOURS_PAR_SPRINT - 1) };
}

/** « T4 2026 », d'après le premier jour du sprint. */
export function trimestreSprint(numero: number): string {
  const { debut } = bornesSprint(numero);
  return `T${Math.ceil(Number(debut.slice(5, 7)) / 3)} ${debut.slice(0, 4)}`;
}

const etendue = (numeros: number[]) => ({
  premier: Math.min(...numeros),
  dernier: Math.max(...numeros),
});

/** Livraisons faites (à leur date) et prévues (à leur date prévue) de chaque lot, par sprint. */
export function calculerChronogramme(lots: Lot[], aujourdhui: string) {
  const sansDate: LivraisonReperee[] = [];
  const horsPeriode: LivraisonReperee[] = [];
  const fin = numeroSprint(DERNIER_JOUR);
  const lignes = lots.map((lot) => {
    const parSprint = new Map<number, LivraisonReperee[]>();
    const sprintsLivres: number[] = [];
    for (const { id, libelle } of ENVIRONNEMENTS) {
      const { livre, datePrevue, date: dateLivraison } = lot.livraisons[id];
      const date = livre ? dateLivraison : datePrevue;
      const livraison = { lot, environnement: id, libelle, prevue: !livre };
      if (!date) {
        if (livre) sansDate.push(livraison);
        continue;
      }
      const sprint = numeroSprint(date);
      // La négation écarte aussi une date inexistante (NaN).
      if (!(sprint >= SPRINT_MIN && sprint <= fin)) {
        horsPeriode.push(livraison);
        continue;
      }
      parSprint.set(sprint, [...(parSprint.get(sprint) ?? []), livraison]);
      if (livre) sprintsLivres.push(sprint);
    }
    return { lot, parSprint, total: etendue([...parSprint.keys()]), livre: etendue(sprintsLivres) };
  });

  const occupes = lignes.flatMap(({ parSprint }) => [...parSprint.keys()]);
  const debut = Math.min(1, ...occupes);
  const sprints = Array.from({ length: fin - debut + 1 }, (_, i) => debut + i);
  return { lignes, sprints, courant: numeroSprint(aujourdhui), sansDate, horsPeriode };
}
