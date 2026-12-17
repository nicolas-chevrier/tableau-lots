import { projetExemple } from './exemple';
import { CLE_STOCKAGE, ecrireProjet, lireProjet } from './stockage';

beforeEach(() => localStorage.clear());

describe('stockage', () => {
  it('renvoie le projet vide si la clé est absente, sans rien écrire', () => {
    expect(lireProjet()).toEqual({ ok: true, projet: { nom: 'Mon projet', lots: [] } });
    expect(localStorage.getItem(CLE_STOCKAGE)).toBeNull();
  });

  it('relit le projet enregistré au format attendu', () => {
    const projet = projetExemple();
    ecrireProjet(projet);
    expect(JSON.parse(localStorage.getItem('tableau-lots:v1')!)).toEqual({ version: 1, projet });
    expect(lireProjet()).toEqual({ ok: true, projet });
  });

  it('signale un contenu illisible sans l’écraser', () => {
    localStorage.setItem(CLE_STOCKAGE, '{abc');
    expect(lireProjet()).toEqual({ ok: false });
    expect(localStorage.getItem(CLE_STOCKAGE)).toBe('{abc');
  });
});
