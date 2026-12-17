import { normaliserLivraison } from './livraisons';

describe('normaliserLivraison', () => {
  it('efface date et version si non livré', () => {
    expect(normaliserLivraison({ livre: false, date: '2026-12-10', version: '1.0.0' })).toEqual({
      livre: false,
    });
  });

  it.each([
    ['v2.1', '2.1'],
    ['V2.1', '2.1'],
    ['  v1.2  ', '1.2'],
    ['v 1.2', '1.2'],
    [' 3.0.0-rc1 ', '3.0.0-rc1'],
    ['1.0-dev', '1.0-dev'],
  ])('normalise la version « %s » en « %s »', (saisie, attendu) => {
    expect(normaliserLivraison({ livre: true, date: '', version: saisie }).version).toBe(attendu);
  });

  it('omet les champs vides', () => {
    for (const version of ['', '   ', 'v']) {
      expect(normaliserLivraison({ livre: true, date: '', version })).toStrictEqual({ livre: true });
    }
  });

  it('conserve la date', () => {
    expect(normaliserLivraison({ livre: true, date: '2026-12-10', version: '' })).toStrictEqual({
      livre: true,
      date: '2026-12-10',
    });
  });
});
