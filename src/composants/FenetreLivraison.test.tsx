import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { CLE_STOCKAGE } from '../donnees/stockage';

const cliquer = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const coche = () => screen.getByRole('checkbox', { name: 'Livré' });
const champDate = () => screen.getByLabelText('Date de livraison');
const champVersion = () => screen.getByRole('textbox', { name: 'Version' });
const saisir = (champ: HTMLElement, value: string) =>
  fireEvent.change(champ, { target: { value } });
const laCase = (debut: string) => screen.getByRole('button', { name: new RegExp(`^${debut} :`) });
function avecExemple() {
  render(<App />);
  cliquer("Charger des données d'exemple");
}

beforeEach(() => {
  localStorage.clear();
  // Heure locale tôt le matin : la date UTC peut être celle de la veille.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 2, 5, 0, 30));
});
afterEach(() => vi.useRealTimers());

describe('Modifier une livraison', () => {
  it('ouvre la fenêtre, champs désactivés si non livré', () => {
    avecExemple();
    cliquer('Lot 2 – Préprod : Non livré');
    const fenetre = screen.getByRole('dialog', { name: 'Modifier une livraison' });
    expect(fenetre).toHaveTextContent('Lot 2 – Préprod');
    expect(coche()).not.toBeChecked();
    expect(coche()).toHaveFocus();
    expect(champDate()).toBeDisabled();
    expect(champVersion()).toBeDisabled();
    expect(champVersion()).toHaveAttribute('maxlength', '30');
  });

  it('préremplit la date du jour en cochant « Livré »', () => {
    avecExemple();
    cliquer('Lot 2 – Préprod : Non livré');
    fireEvent.click(coche());
    expect(champDate()).toBeEnabled();
    expect(champDate()).toHaveValue('2026-03-05');
    expect(champVersion()).toBeEnabled();
  });

  it('enregistre, met à jour la case et conserve après rechargement', () => {
    avecExemple();
    cliquer('Lot 2 – Préprod : Non livré');
    fireEvent.click(coche());
    saisir(champDate(), '2026-12-10');
    saisir(champVersion(), ' v2.0.2 ');
    cliquer('Enregistrer');
    expect(screen.queryByRole('dialog')).toBeNull();
    cleanup();
    render(<App />);
    const bouton = laCase('Lot 2 – Préprod');
    expect(bouton).toHaveTextContent(/^Livré10\/12\/2026v2\.0\.2$/);
    expect(laCase('Lot 2 – Prod')).toHaveTextContent(/^Non livréprévu le 01\/02\/2027$/);
  });

  it('affiche seulement « Livré » si date et version sont vides', () => {
    avecExemple();
    cliquer('Lot 2 – Prod : Non livré');
    fireEvent.click(coche());
    saisir(champDate(), '');
    cliquer('Enregistrer');
    expect(laCase('Lot 2 – Prod')).toHaveTextContent(/^Livré$/);
  });

  it('efface date et version quand « Livré » est décoché', () => {
    avecExemple();
    cliquer('Lot 1 – Prod : Livré');
    expect(champDate()).toHaveValue('2026-11-02');
    expect(champVersion()).toHaveValue('1.0.1');
    fireEvent.click(coche());
    cliquer('Enregistrer');
    expect(laCase('Lot 1 – Prod')).toHaveTextContent(/^Non livré$/);
    expect(screen.queryByText('02/11/2026')).toBeNull();
    cliquer('Lot 1 – Prod : Non livré');
    fireEvent.click(coche());
    expect(champVersion()).toHaveValue('');
    expect(champDate()).toHaveValue('2026-03-05');
  });

  it.each(['Annuler', 'Échap'])('« %s » ferme sans rien modifier', (moyen) => {
    avecExemple();
    const avant = localStorage.getItem(CLE_STOCKAGE);
    cliquer('Lot 1 – Prod : Livré');
    fireEvent.click(coche());
    if (moyen === 'Annuler') cliquer('Annuler');
    else fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(laCase('Lot 1 – Prod')).toHaveTextContent(/^Livré02\/11\/2026v1\.0\.1$/);
    expect(localStorage.getItem(CLE_STOCKAGE)).toBe(avant);
  });

  it('enregistre la date prévue, livré ou non, et la conserve après rechargement', () => {
    avecExemple();
    const champPrevue = () => screen.getByLabelText('Date prévue');
    cliquer('Lot 2 – Prod : Non livré');
    expect(champPrevue()).toHaveValue('2027-02-01');
    saisir(champPrevue(), '2027-03-01');
    cliquer('Enregistrer');
    cleanup();
    render(<App />);
    expect(laCase('Lot 2 – Prod')).toHaveTextContent('prévu le 01/03/2027');
    cliquer('Lot 2 – Prod : Non livré');
    fireEvent.click(coche());
    cliquer('Enregistrer');
    expect(laCase('Lot 2 – Prod')).toHaveTextContent(/^Livré05\/03\/2026$/);
    cliquer('Lot 2 – Prod : Livré');
    expect(champPrevue()).toHaveValue('2027-03-01');
  });
});
