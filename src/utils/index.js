// ── Helper Functions & Utilities ────────────────────────

/**
 * Format angka ke format XP (contoh: 1500 → "1,500 XP")
 */
export const formatXP = (xp) =>
  `${Number(xp).toLocaleString('id-ID')} XP`;

/**
 * Format tanggal ke format lokal Indonesia
 */
export const formatDate = (date) =>
  new Date(date).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

/**
 * Hitung persentase (untuk progress bar)
 */
export const calcPercent = (value, max) =>
  Math.min(100, Math.round((value / max) * 100));

/**
 * Dapatkan label tier berdasarkan total XP
 */
export const getTierLabel = (xp) => {
  if (xp >= 20000) return 'Diamond';
  if (xp >= 12000) return 'Platinum';
  if (xp >= 6000)  return 'Gold';
  if (xp >= 2000)  return 'Silver';
  return 'Bronze';
};

/**
 * Singkat nama panjang untuk avatar (contoh: "Rina Kusuma" → "RK")
 */
export const getInitials = (name = '') =>
  name.trim().split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

/**
 * Debounce function
 */
export const debounce = (fn, delay = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};
