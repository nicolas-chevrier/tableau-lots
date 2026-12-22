import { ENVIRONNEMENTS } from './environnements';
import type { EnvironnementId, Livraison, Lot, Projet } from './types';

export const VERSION_FORMAT = 1;

type Objet = Record<string, unknown>;

function estObjet(valeur: unknown): valeur is Objet {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);
}

function estTexteNonVide(valeur: unknown): valeur is string {
  return typeof valeur === 'string' && valeur.trim() !== '';
}

function estDateFacultative(valeur: unknown): valeur is string | undefined {
  return valeur === undefined || (typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valeur));
}

function lireLivraison(valeur: unknown): Livraison | null {
  if (!estObjet(valeur) || typeof valeur.livre !== 'boolean') return null;
  const { livre, datePrevue, date, version } = valeur;
  if (!estDateFacultative(date) || !estDateFacultative(datePrevue)) return null;
  if (version !== undefined && typeof version !== 'string') return null;
  // Une livraison non faite ne porte ni date ni version (§ 4.1).
  const prevision = datePrevue !== undefined && { datePrevue };
  if (!livre) return { livre, ...prevision };
  return {
    livre,
    ...prevision,
    ...(date !== undefined && { date }),
    ...(version !== undefined && { version }),
  };
}

function lireLot(valeur: unknown): Lot | null {
  if (!estObjet(valeur)) return null;
  const { id, nom, description, livraisons } = valeur;
  if (typeof id !== 'string' || !estTexteNonVide(nom) || typeof description !== 'string') {
    return null;
  }
  if (!estObjet(livraisons)) return null;

  const lues = {} as Record<EnvironnementId, Livraison>;
  for (const { id: environnement } of ENVIRONNEMENTS) {
    const livraison = lireLivraison(livraisons[environnement]);
    if (!livraison) return null;
    lues[environnement] = livraison;
  }
  return { id, nom, description, livraisons: lues };
}

/**
 * Valide un texte au format § 4.4 (stockage et import).
 * Renvoie le projet, ou null si le contenu est illisible ou non conforme.
 */
export function analyserDonnees(texte: string): Projet | null {
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return null;
  }
  if (!estObjet(donnees) || donnees.version !== VERSION_FORMAT) return null;

  const { projet } = donnees;
  if (!estObjet(projet) || !estTexteNonVide(projet.nom) || !Array.isArray(projet.lots)) {
    return null;
  }

  const lots: Lot[] = [];
  for (const element of projet.lots) {
    const lot = lireLot(element);
    if (!lot) return null;
    lots.push(lot);
  }
  return { nom: projet.nom, lots };
}
