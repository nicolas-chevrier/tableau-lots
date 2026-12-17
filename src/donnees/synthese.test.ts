import { projetExemple } from './exemple';
import { calculerSynthese, phraseSynthese } from './synthese';

describe('calculerSynthese', () => {
  it("compte les lots livrés par environnement, dans l'ordre", () => {
    expect(calculerSynthese(projetExemple().lots).map((e) => [e.libelle, e.livres])).toEqual([
      ['Dev', 3],
      ['IA', 2],
      ['IIA', 2],
      ['Préprod', 1],
      ['Prod', 1],
    ]);
  });

  it('arrondit le pourcentage', () => {
    expect(calculerSynthese(projetExemple().lots).map((e) => e.pourcentage)).toEqual([
      100, 67, 67, 33, 33,
    ]);
  });

  it('vaut 0 sans lot', () => {
    expect(calculerSynthese([]).every((e) => e.livres === 0 && e.pourcentage === 0)).toBe(true);
  });
});

describe('phraseSynthese', () => {
  it.each([
    [0, 1, '0 lot sur 1 en production'],
    [1, 3, '1 lot sur 3 en production'],
    [2, 3, '2 lots sur 3 en production'],
  ])('accorde %i sur %i', (x, n, phrase) => {
    expect(phraseSynthese(x, n)).toBe(phrase);
  });
});
