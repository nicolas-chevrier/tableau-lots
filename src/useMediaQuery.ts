import { useCallback, useSyncExternalStore } from 'react';

/** Suit une media query CSS ; vaut false si matchMedia n'existe pas (jsdom). */
export default function useMediaQuery(requete: string): boolean {
  const abonner = useCallback(
    (notifier: () => void) => {
      const liste = window.matchMedia?.(requete);
      liste?.addEventListener('change', notifier);
      return () => liste?.removeEventListener('change', notifier);
    },
    [requete],
  );
  return useSyncExternalStore(abonner, () => window.matchMedia?.(requete).matches ?? false);
}
