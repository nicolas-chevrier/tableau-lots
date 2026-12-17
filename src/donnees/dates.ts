/** Date du jour 'AAAA-MM-JJ' en heure locale (toISOString donnerait la date UTC). */
export function dateDuJour(maintenant = new Date()): string {
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${maintenant.getFullYear()}-${deux(maintenant.getMonth() + 1)}-${deux(maintenant.getDate())}`;
}

/** 'AAAA-MM-JJ' → 'JJ/MM/AAAA', sans passer par Date (aucun décalage de fuseau). */
export function formaterDate(iso: string): string {
  return iso.split('-').reverse().join('/');
}
