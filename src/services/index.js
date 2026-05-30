// ── API Calls & External Services ──────────────────────

// export * from './authService';
// export * from './userService';
// export * from './materiService';
// export * from './soalService';
// export * from './leaderboardService';

// Base API config
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const apiConfig = {
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
};
