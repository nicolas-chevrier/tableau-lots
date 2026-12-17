/** 'AAAA-MM-JJ' → 'JJ/MM/AAAA', sans passer par Date (aucun décalage de fuseau). */
export function formaterDate(iso: string): string {
  return iso.split('-').reverse().join('/');
}
