import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';

const cliquer = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const bandeau = () => screen.queryByRole('region', { name: 'Synthèse par environnement' });
const tuiles = () =>
  within(bandeau()!)
    .getAllByRole('listitem')
    .map((li) => li.textContent);
function avecExemple() {
  render(<App />);
  cliquer("Charger des données d'exemple");
}

beforeEach(() => localStorage.clear());

describe('Bandeau de synthèse', () => {
  it("n'est pas affiché sans lot", () => {
    render(<App />);
    expect(bandeau()).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it("affiche la phrase, les tuiles et les barres avec les données d'exemple", () => {
    avecExemple();
    expect(bandeau()).toHaveTextContent('1 lot sur 3 en production');
    expect(tuiles()).toEqual(['Dev3 / 3', 'IA2 / 3', 'IIA2 / 3', 'Préprod1 / 3', 'Prod1 / 3']);
    expect(screen.getByRole('progressbar', { name: 'Progression IA' })).toHaveAttribute(
      'aria-valuenow',
      '67',
    );
  });

  it('se met à jour après une livraison en Prod', () => {
    avecExemple();
    cliquer('Lot 2 – Prod : Non livré');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Livré' }));
    cliquer('Enregistrer');
    expect(bandeau()).toHaveTextContent('2 lots sur 3 en production');
    expect(tuiles()[4]).toBe('Prod2 / 3');
  });

  it('suit les ajouts et suppressions de lots', () => {
    avecExemple();
    for (const lot of ['Lot 1', 'Lot 2']) {
      cliquer(`Supprimer ${lot}`);
      cliquer('Supprimer');
    }
    expect(bandeau()).toHaveTextContent('0 lot sur 1 en production');
    cliquer('Supprimer Lot 3');
    cliquer('Supprimer');
    expect(bandeau()).toBeNull();
  });
});
