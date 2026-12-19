const formatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** Money is always an integer number of Ariary. */
export function formatAriary(amount: number): string {
  return `${formatter.format(amount).replace(/[\u202f\u00a0]/g, " ")} Ar`;
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(date);
}
