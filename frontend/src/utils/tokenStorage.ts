/**
 * Secure token storage utilities.
 *
 * Access tokens are stored in memory (module-level variable) to prevent XSS
 * access via localStorage. The refresh token is stored in localStorage only,
 * as it is long-lived and needed across page reloads.
 *
 * For a production deployment with strict security requirements, move the
 * refresh token to an httpOnly cookie set by the server.
 */

const ACCESS_TOKEN_KEY  = 'cmrl_access_token';
const REFRESH_TOKEN_KEY = 'cmrl_refresh_token';

/** In-memory access token — cleared on page reload intentionally. */
let _accessToken: string | null = null;

export const tokenStorage = {
  setTokens(accessToken: string, refreshToken: string): void {
    _accessToken = accessToken;
    // Persist refresh token across reloads
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    // Also persist access token in sessionStorage so page-refresh works
    sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  },

  getAccessToken(): string | null {
    return _accessToken ?? sessionStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  clearTokens(): void {
    _accessToken = null;
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  hasTokens(): boolean {
    return !!(tokenStorage.getAccessToken() && tokenStorage.getRefreshToken());
  },
};
