import { projetExemple } from './exemple';
import { analyserDonnees } from './validation';

const fichier = (projet: unknown, version: unknown = 1) => JSON.stringify({ version, projet });

/** Exemple dont le premier lot est altéré. */
function avecLotAltere(alterer: (lot: any) => void) {
  const projet = projetExemple();
  alterer(projet.lots[0]);
  return fichier(projet);
}

describe('analyserDonnees', () => {
  it('accepte un fichier valide', () => {
    const projet = projetExemple();
    expect(analyserDonnees(fichier(projet))).toEqual(projet);
  });

  it('accepte un projet sans lot', () => {
    expect(analyserDonnees(fichier({ nom: 'A', lots: [] }))).toEqual({ nom: 'A', lots: [] });
  });

  it('refuse un JSON invalide', () => {
    expect(analyserDonnees('{abc')).toBeNull();
  });

  it.each([
    ['une racine qui n’est pas un objet', 'null'],
    ['une mauvaise version', fichier({ nom: 'A', lots: [] }, 2)],
    ['un nom de projet vide', fichier({ nom: '  ', lots: [] })],
    ['des lots qui ne sont pas un tableau', fichier({ nom: 'A', lots: {} })],
  ])('refuse %s', (_, texte) => {
    expect(analyserDonnees(texte)).toBeNull();
  });

  it.each<[string, (lot: any) => void]>([
    ['un environnement manquant', (lot) => delete lot.livraisons.iia],
    ['un nom de lot vide', (lot) => (lot.nom = '   ')],
    ['un id absent', (lot) => delete lot.id],
    ['une description absente', (lot) => delete lot.description],
    ['un « livre » non booléen', (lot) => (lot.livraisons.dev.livre = 'oui')],
    ['une date mal formée', (lot) => (lot.livraisons.dev.date = '01/09/2026')],
    ['une version non textuelle', (lot) => (lot.livraisons.dev.version = 1)],
  ])('refuse %s', (_, alterer) => {
    expect(analyserDonnees(avecLotAltere(alterer))).toBeNull();
  });

  it('lit les données antérieures aux dates prévues, et refuse une date prévue mal formée', () => {
    const ancien = avecLotAltere((lot) => {
      for (const livraison of Object.values<any>(lot.livraisons)) delete livraison.datePrevue;
    });
    expect(analyserDonnees(ancien)?.lots[0].livraisons.dev).toEqual({
      livre: true,
      date: '2026-09-01',
      version: '1.0.0',
    });
    const malFormee = avecLotAltere((lot) => (lot.livraisons.dev.datePrevue = 'mars'));
    expect(analyserDonnees(malFormee)).toBeNull();
  });

  it("efface la date et la version d'une livraison non faite", () => {
    const projet = analyserDonnees(avecLotAltere((lot) => (lot.livraisons.dev.livre = false)));
    expect(projet?.lots[0].livraisons.dev).toEqual({ livre: false });
  });
});
