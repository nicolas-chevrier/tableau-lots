import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { CLE_STOCKAGE } from '../donnees/stockage';

const cliquer = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const champ = (name: string) => screen.getByRole('textbox', { name });
const saisir = (name: string, value: string) => fireEvent.change(champ(name), { target: { value } });
const fenetre = () => screen.queryByRole('dialog');
const nomsDesLots = () =>
  screen.queryAllByRole('rowheader').map((th) => th.querySelector('strong')?.textContent);
const casesDe = (lot: string) =>
  screen
    .getAllByRole('button', { name: new RegExp(`^${lot} – `) })
    .map((b) => b.getAttribute('aria-label'));
/** Simule F5 : démonte puis remonte l'application. */
function recharger() {
  cleanup();
  render(<App />);
}
function avecExemple() {
  render(<App />);
  cliquer("Charger des données d'exemple");
}

beforeEach(() => localStorage.clear());

describe('Ajout de lot', () => {
  it("ouvre la fenêtre depuis l'état vide, focus sur le nom", () => {
    render(<App />);
    cliquer('Ajouter un lot');
    expect(screen.getByRole('dialog', { name: 'Ajouter un lot' })).toBeInTheDocument();
    expect(champ('Nom du lot')).toHaveFocus();
    expect(champ('Nom du lot')).toHaveAttribute('maxlength', '60');
    expect(champ('Description')).toHaveAttribute('maxlength', '200');
  });

  it('refuse un nom vide ou fait d’espaces', () => {
    render(<App />);
    cliquer('Ajouter un lot');
    for (const nom of ['', '   ']) {
      saisir('Nom du lot', nom);
      cliquer('Enregistrer');
      expect(screen.getByText('Le nom du lot est obligatoire.')).toBeInTheDocument();
      expect(fenetre()).toBeInTheDocument();
    }
    expect(localStorage.getItem(CLE_STOCKAGE)).toBeNull();
  });

  it('ajoute un lot non livré et le conserve', () => {
    render(<App />);
    cliquer('Ajouter un lot');
    saisir('Nom du lot', 'Lot A');
    saisir('Description', 'Description A');
    cliquer('Enregistrer');
    expect(fenetre()).toBeNull();
    recharger();
    expect(nomsDesLots()).toEqual(['Lot A']);
    expect(screen.getByText('Description A')).toBeInTheDocument();
    expect(casesDe('Lot A')).toEqual(
      ['Dev', 'IA', 'IIA', 'Préprod', 'Prod'].map((e) => `Lot A – ${e} : Non livré`),
    );
  });

  it('ajoute en dernière position', () => {
    avecExemple();
    cliquer('Ajouter un lot');
    saisir('Nom du lot', 'Lot 4');
    cliquer('Enregistrer');
    expect(nomsDesLots()).toEqual(['Lot 1', 'Lot 2', 'Lot 3', 'Lot 4']);
  });
});

describe('Modification de lot', () => {
  it('préremplit la fenêtre et conserve les livraisons', () => {
    avecExemple();
    cliquer('Modifier Lot 2');
    expect(screen.getByRole('dialog', { name: 'Modifier le lot' })).toBeInTheDocument();
    expect(champ('Nom du lot')).toHaveValue('Lot 2');
    expect(champ('Nom du lot')).toHaveFocus();
    expect(champ('Description')).toHaveValue('Gestion des dossiers');
    saisir('Nom du lot', 'Lot 2 bis');
    cliquer('Enregistrer');
    recharger();
    expect(nomsDesLots()).toEqual(['Lot 1', 'Lot 2 bis', 'Lot 3']);
    expect(casesDe('Lot 2 bis').slice(0, 3)).toEqual(
      ['Dev', 'IA', 'IIA'].map((e) => `Lot 2 bis – ${e} : Livré`),
    );
  });
});

describe('Suppression de lot', () => {
  it('demande confirmation, puis supprime définitivement', () => {
    avecExemple();
    cliquer('Supprimer Lot 3');
    expect(screen.getByRole('dialog', { name: 'Supprimer le lot' })).toHaveTextContent(
      'Supprimer définitivement le lot « Lot 3 » ?',
    );
    cliquer('Annuler');
    expect(fenetre()).toBeNull();
    expect(nomsDesLots()).toEqual(['Lot 1', 'Lot 2', 'Lot 3']);
    cliquer('Supprimer Lot 3');
    cliquer('Supprimer');
    recharger();
    expect(nomsDesLots()).toEqual(['Lot 1', 'Lot 2']);
  });

  it("revient à l'état vide après le dernier lot", () => {
    avecExemple();
    for (const lot of ['Lot 1', 'Lot 2', 'Lot 3']) {
      cliquer(`Supprimer ${lot}`);
      cliquer('Supprimer');
    }
    expect(screen.getByText('Aucun lot pour le moment.')).toBeInTheDocument();
  });
});

describe('Fermeture par Échap', () => {
  it.each(['Ajouter un lot', 'Modifier Lot 1', 'Supprimer Lot 1'])(
    '« %s » : ferme sans rien modifier et rend le focus',
    (bouton) => {
      avecExemple();
      const avant = localStorage.getItem(CLE_STOCKAGE);
      const declencheur = screen.getByRole('button', { name: bouton });
      declencheur.focus();
      fireEvent.click(declencheur);
      fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
      expect(fenetre()).toBeNull();
      expect(declencheur).toHaveFocus();
      expect(localStorage.getItem(CLE_STOCKAGE)).toBe(avant);
    },
  );
});
