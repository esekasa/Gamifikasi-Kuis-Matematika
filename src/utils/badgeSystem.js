// Data Referensi Semua Badges
export const BADGE_LIST = [
  // Kategori Materi
  { id: 'master_reader', icon: '📚', label: 'Master Reader', desc: 'Selesaikan 100% materi' },
  
  // Kategori Konsistensi
  { id: 'pemula_rajin', icon: '🌱', label: 'Pemula Rajin', desc: 'Absensi 3 hari beruntun' },
  { id: 'streak_7', icon: '🔥', label: '7 Day Streak', desc: 'Absensi 7 hari beruntun' },
  { id: 'streak_14', icon: '⚡', label: 'Konsistensi Besi', desc: 'Absensi 14 hari beruntun' },
  { id: 'streak_30', icon: '💎', label: 'Legenda Disiplin', desc: 'Absensi 30 hari beruntun' },
  { id: 'dedicated_learner', icon: '🕰️', label: 'Dedicated Learner', desc: 'Total absen 50 hari' },

  // Kategori Soal & Akurasi
  { id: 'first_blood', icon: '🎯', label: 'First Blood', desc: 'Jawab 1 soal benar' },
  { id: 'sharpshooter', icon: '🏹', label: 'Sharpshooter', desc: 'Jawab 20 soal benar' },
  { id: 'pejuang_angka', icon: '⚔️', label: 'Pejuang Angka', desc: 'Jawab 50 soal benar' },
  { id: 'quiz_master', icon: '👑', label: 'Quiz Master', desc: 'Jawab 100 soal benar' },
  { id: 'perfeksionis', icon: '💯', label: 'Perfeksionis', desc: 'Dapat skor 100 di satu kuis' },
  { id: 'unstoppable', icon: '🛡️', label: 'Unstoppable', desc: 'Skor 100 di 3 kuis beruntun' },

  // Kategori Kesulitan
  { id: 'easy_peasy', icon: '🟢', label: 'Easy Peasy', desc: '15 soal Mudah benar' },
  { id: 'pemanasan', icon: '🟡', label: 'Pemanasan Selesai', desc: '15 soal Sedang benar' },
  { id: 'penakluk_ujian', icon: '🔴', label: 'Penakluk Ujian', desc: '15 soal Sulit benar' },
  { id: 'jenius_mtk', icon: '🧠', label: 'Jenius MTK', desc: 'Skor 100 kuis Sulit' },

  // Kategori Leaderboard
  { id: 'top_10', icon: '🎖️', label: 'Sepuluh Besar', desc: 'Masuk Top 10 Leaderboard' },
  { id: 'top_5', icon: '🌟', label: 'Lima Terbaik', desc: 'Masuk Top 5 Leaderboard' },
  { id: 'top_3', icon: '🏆', label: 'Penghuni Podium', desc: 'Masuk Top 3 Leaderboard' },
  { id: 'rank_1', icon: '👑', label: 'Juara Kelas', desc: 'Meraih Peringkat 1' },

  // Kategori Level
  { id: 'lvl_5', icon: '⭐', label: 'Rising Star', desc: 'Mencapai Level 5' },
  { id: 'lvl_10', icon: '✨', label: 'Scholar', desc: 'Mencapai Level 10' },
  { id: 'lvl_20', icon: '🚀', label: 'Veteran MTK', desc: 'Mencapai Level 20' },
  { id: 'lvl_50', icon: '🌌', label: 'Grandmaster', desc: 'Mencapai Level 50' },
];

/**
 * Fungsi utama untuk mengecek badge apa saja yang berhasil dibuka (unlocked)
 * @param {Object} user - Objek data user dari Firestore
 * @param {Number} totalMateri - Total dokumen di koleksi 'materi'
 * @param {Number} userRank - Peringkat (rank) user di Leaderboard saat ini
 * @returns {Array} - Array berisi ID badges yang berhasil di-unlock
 */
export function calculateUnlockedBadges(user, totalMateri, userRank) {
  const unlockedIds = [];
  
  // Ekstrak data (Beri nilai default 0 jika belum ada di database)
  const xp = user.xp || 0;
  const level = Math.floor(xp / 200) + 1; // Rumus: Tiap 200 XP = 1 Level
  const readMateriCount = user.readMateriIds ? user.readMateriIds.length : 0;
  const correctSoalCount = user.correctSoalIds ? user.correctSoalIds.length : 0;
  
  const loginStreak = user.loginStreak || 0;
  const totalLogins = user.totalLogins || 0;
  const perfectQuizzes = user.perfectQuizzes || 0;
  const perfectQuizStreak = user.perfectQuizStreak || 0;
  const correctMudah = user.correctMudah || 0;
  const correctSedang = user.correctSedang || 0;
  const correctSulit = user.correctSulit || 0;
  const hasPerfectSulit = user.hasPerfectSulit || false;

  // --- 1. Evaluasi Kategori Materi ---
  if (readMateriCount > 0 && totalMateri > 0 && readMateriCount >= totalMateri) unlockedIds.push('master_reader');

  // --- 2. Evaluasi Kategori Konsistensi ---
  if (loginStreak >= 3) unlockedIds.push('pemula_rajin');
  if (loginStreak >= 7) unlockedIds.push('streak_7');
  if (loginStreak >= 14) unlockedIds.push('streak_14');
  if (loginStreak >= 30) unlockedIds.push('streak_30');
  if (totalLogins >= 50) unlockedIds.push('dedicated_learner');

  // --- 3. Evaluasi Kategori Penyelesaian Soal ---
  if (correctSoalCount >= 1) unlockedIds.push('first_blood');
  if (correctSoalCount >= 20) unlockedIds.push('sharpshooter');
  if (correctSoalCount >= 50) unlockedIds.push('pejuang_angka');
  if (correctSoalCount >= 100) unlockedIds.push('quiz_master');
  if (perfectQuizzes >= 1) unlockedIds.push('perfeksionis');
  if (perfectQuizStreak >= 3) unlockedIds.push('unstoppable');

  // --- 4. Evaluasi Kategori Kesulitan ---
  if (correctMudah >= 15) unlockedIds.push('easy_peasy');
  if (correctSedang >= 15) unlockedIds.push('pemanasan');
  if (correctSulit >= 15) unlockedIds.push('penakluk_ujian');
  if (hasPerfectSulit) unlockedIds.push('jenius_mtk');

  // --- 5. Evaluasi Kategori Leaderboard ---
  if (userRank > 0) { // Rank 1 adalah tertinggi
    if (userRank <= 10) unlockedIds.push('top_10');
    if (userRank <= 5) unlockedIds.push('top_5');
    if (userRank <= 3) unlockedIds.push('top_3');
    if (userRank === 1) unlockedIds.push('rank_1');
  }

  // --- 6. Evaluasi Kategori Level ---
  if (level >= 5) unlockedIds.push('lvl_5');
  if (level >= 10) unlockedIds.push('lvl_10');
  if (level >= 20) unlockedIds.push('lvl_20');
  if (level >= 50) unlockedIds.push('lvl_50');

  return unlockedIds;
}

/**
 * Fungsi untuk mengembalikan list badge siap pakai (dipakai di UI)
 */
export function getBadgesStatus(user, totalMateri, userRank) {
   const unlocked = calculateUnlockedBadges(user, totalMateri, userRank);
   
   return BADGE_LIST.map(badge => ({
      ...badge,
      active: unlocked.includes(badge.id)
   }));
}
