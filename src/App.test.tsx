import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('affiche le titre h1', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Mon projet' })).toBeInTheDocument();
  });

  it("affiche le texte d'état vide", () => {
    render(<App />);
    expect(screen.getByText('Aucun lot pour le moment.')).toBeInTheDocument();
  });
});
