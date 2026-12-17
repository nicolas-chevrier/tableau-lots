import { render, screen, within } from '@testing-library/react';
import { projetExemple } from '../donnees/exemple';
import ListeLots from './ListeLots';

function afficher(etroit: boolean) {
  vi.stubGlobal('matchMedia', () => ({
    matches: etroit,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  render(
    <ListeLots
      lots={projetExemple().lots}
      onOuvrirLivraison={() => {}}
      onModifierLot={() => {}}
      onSupprimerLot={() => {}}
    />,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('ListeLots', () => {
  it('affiche un tableau en largeur ≥ 768 px', () => {
    afficher(false);
    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Lot', 'Dev', 'IA', 'IIA', 'Préprod', 'Prod', 'Actions',
    ]);
    expect(screen.getAllByRole('row')).toHaveLength(4);
    expect(screen.getByText('Socle et authentification')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lot 2 – Préprod : Non livré' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Modifier Lot 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Supprimer Lot 1' })).toBeInTheDocument();
  });

  it('affiche une carte par lot en largeur étroite', () => {
    afficher(true);
    expect(screen.queryByRole('table')).toBeNull();
    const cartes = screen.getAllByRole('article');
    expect(cartes).toHaveLength(3);
    const carte = within(cartes[0]);
    expect(carte.getByRole('heading', { name: 'Lot 1' })).toBeInTheDocument();
    expect(carte.getByText('Socle et authentification')).toBeInTheDocument();
    expect(carte.getAllByRole('listitem').map((li) => li.firstChild?.textContent)).toEqual([
      'Dev', 'IA', 'IIA', 'Préprod', 'Prod',
    ]);
    expect(carte.getByRole('button', { name: 'Modifier Lot 1' })).toBeInTheDocument();
    expect(carte.getByRole('button', { name: 'Supprimer Lot 1' })).toBeInTheDocument();
  });
});
