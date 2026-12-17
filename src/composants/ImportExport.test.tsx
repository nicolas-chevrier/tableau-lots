import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { CLE_STOCKAGE } from '../donnees/stockage';

const cliquer = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const titre = () => screen.getByRole('heading', { level: 1 }).textContent;
const importer = (contenu: string) =>
  fireEvent.change(screen.getByLabelText('Fichier à importer'), {
    target: { files: [new File([contenu], 'tableau-lots.json')] },
  });
const sansIds = (html: string) => html.replace(/_r_\w+_/g, '');
const autreProjet = JSON.stringify({ version: 1, projet: { nom: 'Autre', lots: [] } });

let exportes: { nom: string; blob: Blob }[];

beforeEach(() => {
  localStorage.clear();
  exportes = [];
  let dernier: Blob;
  // jsdom ne fournit ni les URL de blob ni le téléchargement.
  URL.createObjectURL = vi.fn((blob: Blob) => {
    dernier = blob;
    return 'blob:test';
  });
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    exportes.push({ nom: this.download, blob: dernier });
  });
});
afterEach(() => vi.restoreAllMocks());

async function exporter() {
  cliquer('Exporter');
  expect(exportes.at(-1)?.nom).toBe('tableau-lots.json');
  return exportes.at(-1)!.blob.text();
}

it('exporte le projet exemple au format attendu', async () => {
  render(<App />);
  cliquer("Charger des données d'exemple");
  const donnees = JSON.parse(await exporter());
  expect(donnees.version).toBe(1);
  expect(donnees.projet.nom).toBe('Projet exemple');
  expect(donnees.projet.lots).toHaveLength(3);
});

it('exporte un projet sans lot', async () => {
  render(<App />);
  expect(JSON.parse(await exporter())).toEqual({
    version: 1,
    projet: { nom: 'Mon projet', lots: [] },
  });
});

it('réimporte un export à l’identique, après confirmation, et le conserve', async () => {
  const { container } = render(<App />);
  cliquer("Charger des données d'exemple");
  const avant = sansIds(container.innerHTML);
  const fichier = await exporter();
  cleanup();
  localStorage.clear();

  const nouveau = render(<App />);
  importer(fichier);
  expect(await screen.findByRole('dialog', { name: 'Importer des données' })).toHaveTextContent(
    'Les données actuelles seront remplacées par celles du fichier (3 lot(s)). Continuer ?',
  );
  cliquer('Remplacer');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(sansIds(nouveau.container.innerHTML)).toBe(avant);

  cleanup();
  render(<App />);
  expect(titre()).toBe('Projet exemple');
  expect(screen.getByText('1 lot sur 3 en production')).toBeInTheDocument();
});

it('ne change rien si on annule, et permet de rechoisir un fichier', async () => {
  render(<App />);
  importer(autreProjet);
  await screen.findByRole('dialog');
  cliquer('Annuler');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(titre()).toBe('Mon projet');
  expect(localStorage.getItem(CLE_STOCKAGE)).toBeNull();
  importer(autreProjet);
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
});

it.each(['{"foo":1}', 'bonjour, ceci n’est pas du JSON'])(
  'refuse le fichier invalide %s sans modifier les données',
  async (contenu) => {
    render(<App />);
    cliquer("Charger des données d'exemple");
    const avant = localStorage.getItem(CLE_STOCKAGE);
    importer(contenu);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Fichier invalide : impossible d'importer ces données.",
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(titre()).toBe('Projet exemple');
    expect(localStorage.getItem(CLE_STOCKAGE)).toBe(avant);
    cliquer('Fermer');
    expect(screen.queryByRole('alert')).toBeNull();
  },
);

it('efface le message d’erreur quand un fichier valide est choisi', async () => {
  render(<App />);
  importer('{');
  await screen.findByRole('alert');
  importer(autreProjet);
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});
