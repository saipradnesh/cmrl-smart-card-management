/**
 * Centralised route path constants.
 * Import this object wherever navigation or links are needed.
 * All paths are typed as `const` — use string literals, not enums.
 */
export const ROUTES = {
  // ── Public ───────────────────────────────────────────────
  LOGIN:          '/login',
  UNAUTHORIZED:   '/unauthorized',

  // ── Protected ────────────────────────────────────────────
  DASHBOARD:      '/dashboard',
  ISSUE_CARD:     '/issue-card',
  CARD_DETAIL:    '/smart-cards/:id',
  CARD_ANALYSIS:      '/smart-cards/analysis',
  CARD_REPLACEMENT:   '/smart-cards/replacement',
  CARD_BLOCK:         '/smart-cards/block',
  BALANCE_SYNC:       '/smart-cards/balance-sync',
  STOCK_MANAGEMENT:   '/smart-cards/stock-management',
  SERVICE_CREATION:   '/smart-cards/service-creation',
  TRANSACTIONS:       '/transactions',
  RECHARGE:       '/transactions/recharge',
  STATIONS:       '/stations',
  REPORTS:        '/reports',
  MAINTENANCE:    '/maintenance',
  END_OF_SHIFT:   '/shifts/end-of-shift',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/** Builds a concrete card detail URL from a UUID. */
export const cardDetailPath = (id: string): string => `/smart-cards/${id}`;
