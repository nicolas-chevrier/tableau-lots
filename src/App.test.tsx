import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { CLE_STOCKAGE } from './donnees/stockage';

const titre = () => screen.getByRole('heading', { level: 1 });
const cliquer = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const champNom = () => screen.getByRole('textbox', { name: 'Nom du projet' });
const saisir = (value: string) => fireEvent.change(champNom(), { target: { value } });
/** Simule F5 : démonte puis remonte l'application. */
function recharger() {
  cleanup();
  render(<App />);
}

beforeEach(() => localStorage.clear());

describe('App', () => {
  it("affiche l'état vide au premier lancement", () => {
    render(<App />);
    expect(titre()).toHaveTextContent('Mon projet');
    expect(screen.getByText('Aucun lot pour le moment.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajouter un lot' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: "Charger des données d'exemple" })).toBeInTheDocument();
    expect(document.title).toBe('Tableau des lots – Mon projet');
  });

  it('renomme le projet et conserve le nom', () => {
    render(<App />);
    cliquer('Renommer le projet');
    expect(champNom()).toHaveValue('Mon projet');
    expect(champNom()).toHaveFocus();
    saisir('  Projet Alpha ');
    // La touche Entrée déclenche la soumission du formulaire (jsdom ne la simule pas).
    fireEvent.submit(champNom().closest('form')!);
    expect(titre()).toHaveTextContent('Projet Alpha');
    expect(document.title).toBe('Tableau des lots – Projet Alpha');
    recharger();
    expect(titre()).toHaveTextContent('Projet Alpha');
  });

  it('refuse un nom vide, puis Échap annule', () => {
    render(<App />);
    cliquer('Renommer le projet');
    saisir('   ');
    cliquer('Valider');
    expect(screen.getByText('Le nom du projet est obligatoire.')).toBeInTheDocument();
    fireEvent.keyDown(champNom(), { key: 'Escape' });
    expect(titre()).toHaveTextContent('Mon projet');
    expect(screen.getByRole('button', { name: 'Renommer le projet' })).toHaveFocus();
    expect(localStorage.getItem(CLE_STOCKAGE)).toBeNull();
  });

  it("charge les données d'exemple et les conserve", () => {
    render(<App />);
    cliquer("Charger des données d'exemple");
    recharger();
    expect(titre()).toHaveTextContent('Projet exemple');
    expect(screen.getAllByRole('rowheader').map((th) => th.querySelector('strong')?.textContent)).toEqual([
      'Lot 1',
      'Lot 2',
      'Lot 3',
    ]);
    expect(screen.queryByRole('button', { name: "Charger des données d'exemple" })).toBeNull();
  });

  it('signale des données illisibles puis réinitialise', () => {
    localStorage.setItem(CLE_STOCKAGE, '{abc');
    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent('Les données enregistrées sont illisibles.');
    expect(localStorage.getItem(CLE_STOCKAGE)).toBe('{abc');
    cliquer('Réinitialiser les données');
    expect(titre()).toHaveTextContent('Mon projet');
    expect(screen.getByText('Aucun lot pour le moment.')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(CLE_STOCKAGE)!).projet).toEqual({
      nom: 'Mon projet',
      lots: [],
    });
  });
});
