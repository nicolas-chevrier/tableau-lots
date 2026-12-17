import { render, screen } from '@testing-library/react';
import CaseLivraison from './CaseLivraison';
import type { Livraison } from '../donnees/types';

function afficher(livraison: Livraison) {
  render(<CaseLivraison nomLot="Lot 1" environnement="IA" livraison={livraison} onClick={() => {}} />);
  return screen.getByRole('button');
}

describe('CaseLivraison', () => {
  it('affiche « Livré », la date et la version', () => {
    const bouton = afficher({ livre: true, date: '2026-09-15', version: '1.0.0' });
    expect(bouton).toHaveAccessibleName('Lot 1 – IA : Livré');
    expect(screen.getByText('Livré')).toHaveClass('pastille-livre');
    expect(screen.getByText('15/09/2026')).toBeInTheDocument();
    expect(screen.getByText('v1.0.0')).toBeInTheDocument();
  });

  it('omet la date et la version absentes', () => {
    expect(afficher({ livre: true }).textContent).toBe('Livré');
  });

  it("n'affiche que « Non livré » pour une case non livrée", () => {
    const bouton = afficher({ livre: false });
    expect(bouton).toHaveAccessibleName('Lot 1 – IA : Non livré');
    expect(bouton.textContent).toBe('Non livré');
    expect(screen.getByText('Non livré')).not.toHaveClass('pastille-livre');
  });
});
