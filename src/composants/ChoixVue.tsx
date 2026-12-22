export type Vue = 'tableau' | 'chronogramme';

const VUES: ReadonlyArray<{ id: Vue; libelle: string }> = [
  { id: 'tableau', libelle: 'Tableau' },
  { id: 'chronogramme', libelle: 'Chronogramme' },
];

interface Props {
  vue: Vue;
  onChoisir: (vue: Vue) => void;
}

export default function ChoixVue({ vue, onChoisir }: Props) {
  return (
    <div className="choix-vue" role="group" aria-label="Affichage">
      {VUES.map(({ id, libelle }) => (
        <button key={id} type="button" aria-pressed={vue === id} onClick={() => onChoisir(id)}>
          {libelle}
        </button>
      ))}
    </div>
  );
}
