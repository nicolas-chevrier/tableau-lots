export type EnvironnementId = 'dev' | 'ia' | 'iia' | 'preprod' | 'prod';

export interface Livraison {
  livre: boolean;
  /** Date prévue, format ISO 'AAAA-MM-JJ' ; conservée une fois la livraison faite. */
  datePrevue?: string;
  /** Date de livraison, format ISO 'AAAA-MM-JJ'. */
  date?: string;
  /** Numéro de version libre, ex. '1.2.0'. */
  version?: string;
}

export interface Lot {
  id: string;
  nom: string;
  description: string;
  livraisons: Record<EnvironnementId, Livraison>;
}

export interface Projet {
  nom: string;
  lots: Lot[];
}
