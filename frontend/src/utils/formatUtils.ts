/**
 * Shared formatting utilities for currency, dates, and card numbers.
 */

/** Format a number as Indian Rupees */
export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

/** Format an ISO date string to DD/MM/YYYY */
export const formatDate = (isoDate: string): string => {
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

/** Format an ISO datetime to readable local string */
export const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

/** Mask a card number — show only last 4 digits */
export const maskCardNumber = (cardNumber: string): string =>
  `•••• •••• ${cardNumber.slice(-4)}`;
