import { siteConfig } from "@/config/site";

/**
 * Formate un montant avec la devise spécifiée
 * @param amount - Montant à formatter
 * @param currencyCode - Code de la devise (EUR, USD, XAF)
 * @returns Montant formatté avec le symbole de devise
 */
export function formatCurrency(amount: number, currencyCode: string = "EUR"): string {
  const currency = siteConfig.currencies.find(c => c.code === currencyCode);
  
  if (!currency) {
    return `${amount.toFixed(2)} ${currencyCode}`;
  }
  
  const formattedAmount = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
  
  const sign = amount < 0 ? "-" : "";
  
  if (currency.position === "before") {
    return `${sign}${currency.symbol}${formattedAmount}`;
  } else {
    return `${sign}${formattedAmount} ${currency.symbol}`;
  }
}

/**
 * Formate une date en format français
 * @param date - Date à formatter
 * @returns Date formatée (ex: "15 janvier 2025")
 */
export function formatDate(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
}

/**
 * Formate une date en format court
 * @param date - Date à formatter
 * @returns Date formatée (ex: "15/01/2025")
 */
export function formatDateShort(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dateObj);
}
