import { calculerSynthese, phraseSynthese } from '../donnees/synthese';
import type { Lot } from '../donnees/types';

export default function BandeauSynthese({ lots }: { lots: Lot[] }) {
  if (lots.length === 0) return null;

  const synthese = calculerSynthese(lots);
  const enProduction = synthese.find((e) => e.id === 'prod')!.livres;

  return (
    <section className="synthese" aria-label="Synthèse par environnement">
      <p className="synthese-phrase">{phraseSynthese(enProduction, lots.length)}</p>
      <ul className="synthese-tuiles">
        {synthese.map(({ id, libelle, livres, pourcentage }) => (
          <li key={id} className="tuile">
            <span className="tuile-libelle">{libelle}</span>
            <span className="tuile-compte">
              {livres} / {lots.length}
            </span>
            <div
              className="barre-progression"
              role="progressbar"
              aria-label={`Progression ${libelle}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pourcentage}
            >
              <div style={{ width: `${pourcentage}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
