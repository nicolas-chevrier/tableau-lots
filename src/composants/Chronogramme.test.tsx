import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { bornesSprint, numeroSprint, trimestreSprint } from '../donnees/sprints';

const cliquer = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const chronogramme = () => screen.getByRole('region', { name: 'Chronogramme des livraisons' });
const ligne = (lot: string) => screen.getByRole('rowheader', { name: lot }).closest('tr')!;
const colonnes = () => [...chronogramme().querySelectorAll('thead tr:last-child th')];
/** Livraisons du lot, avec le sprint de leur colonne. */
const livraisons = (lot: string) =>
  within(ligne(lot))
    .queryAllByRole('listitem')
    .map((li) => {
      const colonne = colonnes()[li.closest('td')!.cellIndex - 1];
      return `${colonne.querySelector('.sprint-numero')!.textContent} ${li.querySelector('.evenement-env')!.textContent}`;
    });
function ouvrir() {
  render(<App />);
  cliquer("Charger des données d'exemple");
  cliquer('Chronogramme');
}
function changerDate(nom: RegExp, value: string) {
  fireEvent.click(screen.getByRole('button', { name: nom }));
  fireEvent.change(screen.getByLabelText('Date de livraison'), { target: { value } });
  cliquer('Enregistrer');
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 22, 0, 30));
});
afterEach(() => vi.useRealTimers());

describe('sprints', () => {
  it('durent 3 semaines autour du sprint 10, débuté le 21/12/2026', () => {
    expect(bornesSprint(10)).toEqual({ debut: '2026-12-21', fin: '2027-01-10' });
    expect(bornesSprint(1).debut).toBe('2026-06-15');
    expect(numeroSprint('2026-12-20')).toBe(9);
    expect(numeroSprint('2026-12-21')).toBe(10);
    expect(numeroSprint('2027-01-10')).toBe(10);
    expect(numeroSprint('2027-01-11')).toBe(11);
    expect(numeroSprint('2026-06-14')).toBe(0);
  });

  it('restent calés malgré les changements d’heure', () => {
    for (let n = 1; n <= 60; n++) {
      const { debut, fin } = bornesSprint(n);
      expect([numeroSprint(debut), numeroSprint(fin)]).toEqual([n, n]);
    }
    expect(trimestreSprint(10)).toBe('T4 2026');
    expect(trimestreSprint(11)).toBe('T1 2027');
  });
});

describe('Chronogramme', () => {
  it('place chaque livraison dans son sprint', () => {
    ouvrir();
    expect(screen.queryByRole('button', { name: 'Modifier Lot 1' })).toBeNull();
    expect(livraisons('Lot 1')).toEqual(['S4 Dev', 'S5 IA', 'S6 IIA', 'S6 Préprod', 'S7 Prod']);
    expect(livraisons('Lot 2')).toEqual(['S7 Dev', 'S7 IA', 'S8 IIA', 'S11 Préprod', 'S12 Prod']);
    expect(livraisons('Lot 3')).toEqual(['S9 Dev', 'S12 IA', 'S14 IIA', 'S15 Préprod', 'S16 Prod']);
  });

  it('s’arrête fin 2028 et signale le sprint en cours', () => {
    ouvrir();
    expect(colonnes()).toHaveLength(45);
    expect(colonnes().at(-1)).toHaveAttribute(
      'aria-label',
      'Sprint 45, du 25/12/2028 au 14/01/2029',
    );
    expect(screen.queryByRole('columnheader', { name: /^T\d 2029$/ })).toBeNull();
    expect(chronogramme().querySelector('[aria-current="date"]')).toHaveAttribute(
      'aria-label',
      'Sprint 10, du 21/12/2026 au 10/01/2027',
    );
  });

  it('resserre les sprints sans livraison, faite ou prévue', () => {
    ouvrir();
    const vides = colonnes()
      .slice(0, 17)
      .filter((th) => th.classList.contains('sprint-vide'))
      .map((th) => th.querySelector('.sprint-numero')!.textContent);
    expect(vides).toEqual(['S1', 'S2', 'S3', 'S10', 'S13', 'S17']);
  });

  it('distingue le prévu du livré, et place le livré à sa date réelle', () => {
    ouvrir();
    const prevue = screen.getByRole('button', { name: 'Lot 2 – Préprod, prévu le 11/01/2027' });
    expect(prevue).toHaveClass('evenement-prevu');
    fireEvent.click(prevue);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Livré' }));
    cliquer('Enregistrer');
    expect(livraisons('Lot 2')).toEqual(['S7 Dev', 'S7 IA', 'S8 IIA', 'S10 Préprod', 'S12 Prod']);
    expect(
      screen.getByRole('button', {
        name: 'Lot 2 – Préprod, prévu le 11/01/2027, livré le 22/12/2026',
      }),
    ).not.toHaveClass('evenement-prevu');
  });

  it('déplace une livraison dont on change la date', () => {
    ouvrir();
    changerDate(/^Lot 3 – Dev,/, '2027-01-11');
    expect(livraisons('Lot 3')[0]).toBe('S11 Dev');
  });

  it('liste à part les livraisons sans date ou à la date aberrante', () => {
    ouvrir();
    changerDate(/^Lot 3 – Dev,/, '');
    expect(screen.getByRole('heading', { name: 'Livraisons sans date' })).toBeInTheDocument();
    changerDate(/^Lot 3 – Dev,/, '0206-12-01');
    expect(screen.queryByRole('heading', { name: 'Livraisons sans date' })).toBeNull();
    expect(screen.getByRole('heading', { name: /^Livraisons hors du chronogramme/ })).toBeInTheDocument();
    expect(colonnes()).toHaveLength(45);
  });

  it('garde sous le chronogramme une livraison datée après 2028', () => {
    ouvrir();
    changerDate(/^Lot 3 – Dev,/, '2029-02-01');
    expect(livraisons('Lot 3')).not.toContain('S9 Dev');
    expect(screen.getByRole('heading', { name: 'Livraisons hors du chronogramme' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Lot 3 – Dev, v3.0.0-rc1, livré le 01/02/2029' }),
    ).toBeInTheDocument();
    expect(colonnes()).toHaveLength(45);
  });

  describe('mode édition', () => {
    const PREPROD = /^Lot 2 – Préprod,/;
    const chip = (nom: RegExp) => screen.getByRole('button', { name: nom });
    // jsdom refuse de capturer un pointeur simulé.
    beforeEach(() => {
      Element.prototype.setPointerCapture = vi.fn();
    });

    /** jsdom ne met rien en page : colonnes de 100 px, après une colonne « Lot » de 100 px. */
    function simulerMiseEnPage() {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: Element,
      ) {
        const rang = colonnes().indexOf(this);
        if (rang >= 0) return new DOMRect(100 + rang * 100, 0, 100, 20);
        return new DOMRect(0, 0, this.classList.contains('chronogramme-lot') ? 100 : 10_000, 20);
      });
    }
    const centre = (sprint: number) => 50 + sprint * 100;
    function glisser(nom: RegExp, de: number, vers: number) {
      const element = chip(nom);
      fireEvent.pointerDown(element, { button: 0, clientX: centre(de) });
      fireEvent.pointerMove(element, { clientX: centre(vers) });
      return element;
    }
    afterEach(() => vi.restoreAllMocks());

    it('glisse une livraison prévue vers un autre sprint et enregistre sa date', () => {
      ouvrir();
      cliquer('Mode édition');
      simulerMiseEnPage();
      const element = glisser(PREPROD, 11, 14);
      expect(screen.getByRole('status')).toHaveTextContent('Lot 2 – Préprod : prévu le 15/03/2027');
      fireEvent.pointerUp(element, { clientX: centre(14) });
      fireEvent.click(chip(PREPROD));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(livraisons('Lot 2')).toContain('S14 Préprod');
      expect(localStorage.getItem('tableau-lots:v1')).toContain('"datePrevue":"2027-03-15"');
    });

    it('ne change rien avec Échap ou en lâchant hors des sprints', () => {
      ouvrir();
      cliquer('Mode édition');
      simulerMiseEnPage();
      const avant = localStorage.getItem('tableau-lots:v1');
      let element = glisser(PREPROD, 11, 14);
      fireEvent.keyDown(document, { key: 'Escape' });
      fireEvent.pointerUp(element, { clientX: centre(14) });
      element = glisser(PREPROD, 11, 14);
      fireEvent.pointerUp(element, { clientX: 20 });
      expect(localStorage.getItem('tableau-lots:v1')).toBe(avant);
    });

    it('déplace au clavier en gardant le focus', () => {
      ouvrir();
      fireEvent.keyDown(chip(PREPROD), { key: 'ArrowRight' });
      expect(livraisons('Lot 2')).toContain('S11 Préprod');
      cliquer('Mode édition');
      fireEvent.keyDown(chip(PREPROD), { key: 'ArrowRight' });
      expect(livraisons('Lot 2')).toContain('S12 Préprod');
      expect(chip(PREPROD)).toHaveFocus();
      expect(chip(PREPROD)).toHaveAccessibleName('Lot 2 – Préprod, prévu le 01/02/2027');
    });

    it('change la date réelle d’une livraison faite, sans toucher à sa date prévue', () => {
      ouvrir();
      cliquer('Mode édition');
      simulerMiseEnPage();
      const faite = glisser(/^Lot 2 – IIA,/, 8, 12);
      fireEvent.pointerUp(faite, { clientX: centre(12) });
      expect(livraisons('Lot 2')).toContain('S12 IIA');
      expect(chip(/^Lot 2 – IIA,/)).toHaveAccessibleName('Lot 2 – IIA, v2.0.2, livré le 17/02/2027');
      expect(localStorage.getItem('tableau-lots:v1')).toContain(
        '{"livre":true,"date":"2027-02-17","version":"2.0.2"}',
      );
    });

    it('ouvre toujours la fenêtre sur un simple clic', () => {
      ouvrir();
      cliquer('Mode édition');
      simulerMiseEnPage();
      fireEvent.pointerDown(chip(PREPROD), { button: 0, clientX: centre(11) });
      fireEvent.pointerUp(chip(PREPROD), { clientX: centre(11) });
      fireEvent.click(chip(PREPROD));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  it('bascule en vue d’ensemble, puis revient au tableau', () => {
    ouvrir();
    cliquer("Vue d'ensemble");
    expect(screen.getByRole('button', { name: "Vue d'ensemble" })).toHaveAttribute('aria-pressed', 'true');
    expect(livraisons('Lot 1')).toHaveLength(5);
    cliquer('Tableau');
    expect(screen.getByRole('button', { name: 'Modifier Lot 1' })).toBeInTheDocument();
  });
});
