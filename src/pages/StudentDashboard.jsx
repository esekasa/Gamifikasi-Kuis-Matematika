import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, updateDoc, doc, increment, onSnapshot, orderBy, addDoc } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import { getBadgesStatus } from '../utils/badgeSystem';
import './styles/css/StudentDashboard.css';
import Settings from './Settings';
import Materi from './Materi';
import Soal from './Soal';
import PapanPeringkat from './PapanPeringkat';
import AdminPanel from './AdminPanel';

/* ── Navigation items ───────────────────────────────────── */
const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Beranda',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor">
        <rect x="2" y="2" width="7" height="7" rx="1.5" />
        <rect x="11" y="2" width="7" height="7" rx="1.5" />
        <rect x="2" y="11" width="7" height="7" rx="1.5" />
        <rect x="11" y="11" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 'materi',
    label: 'Materi',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3" y="2" width="10" height="14" rx="1.5" />
        <path d="M7 2v14" />
        <path d="M5 6h4M5 9h4M5 12h2" strokeLinecap="round" />
        <rect x="10" y="5" width="7" height="11" rx="1.5" fill="currentColor" fillOpacity="0.12" />
      </svg>
    ),
  },
  {
    id: 'soal',
    label: 'Soal',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="10" r="8" />
        <path d="M10 6v.5M10 9.5C10 8.7 11.5 8 11.5 6.8A1.5 1.5 0 008.5 6" strokeLinecap="round" />
        <circle cx="10" cy="13.5" r=".75" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'leaderboard',
    label: 'Papan Peringkat',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" fillOpacity="0">
        <rect x="2" y="10" width="4" height="8" rx="1" stroke="currentColor" strokeWidth="1.6" />
        <rect x="8" y="6" width="4" height="12" rx="1" stroke="currentColor" strokeWidth="1.6" />
        <rect x="14" y="13" width="4" height="5" rx="1" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Pengaturan',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
      </svg>
    ),
  },
  {
    id: 'panel-admin',
    label: 'Panel Admin',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="2" y="2" width="7" height="9" rx="1.5" />
        <rect x="11" y="2" width="7" height="5" rx="1.5" />
        <rect x="11" y="9" width="7" height="9" rx="1.5" />
        <rect x="2" y="13" width="7" height="5" rx="1.5" />
      </svg>
    ),
  },
];



/* ── UserAvatar SVG ─────────────────────────────────────── */
function UserAvatar({ size = 44, className = '', avatarUrl, avatarId = 1 }) {
  if (avatarUrl) {
    return (
      <div 
        className={`sd-avatar-custom ${className}`}
        style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', border: '1.5px solid #e2e8f0' }}
      >
        <img src={avatarUrl} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }

  // Map avatarId to colors/styles
  const styles = {
    1: { color: '#2d4a7a', hair: '#1a1a2e' },
    2: { color: '#4a2d7a', hair: '#0d0d1a' },
    3: { color: '#2d7a4a', hair: '#0d1a0d' },
    4: { color: '#7a4a2d', hair: '#1a0d00' }
  };
  const s = styles[avatarId] || styles[1];

  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" className={className}>
      <circle cx="28" cy="28" r="28" fill={s.color} fillOpacity="0.15" />
      <ellipse cx="28" cy="26" rx="11" ry="13" fill="#f5c5a3" />
      <ellipse cx="28" cy="16" rx="11" ry="8" fill={s.hair} />
      <ellipse cx="24" cy="25" rx="1.8" ry="2" fill="#222" />
      <ellipse cx="32" cy="25" rx="1.8" ry="2" fill="#222" />
      <ellipse cx="28" cy="47" rx="14" ry="10" fill={s.color} />
      <path d="M22 38 L28 42 L34 38" stroke="white" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function LevelUpModal({ level, onClose }) {
  return (
    <div className="sd-levelup-overlay">
      <div className="sd-levelup-card">
        <span className="sd-lu-badge">🎊</span>
        <span className="sd-lu-tag">Promoted!</span>
        <h2 className="sd-lu-title">LEVEL NAIK!</h2>
        <p className="sd-lu-desc">
          Luar biasa! Anda telah mencapai <strong>Level {level} Pelajar</strong>.<br/> 
          Terus belajar untuk membuka pencapaian baru.
        </p>
        <button className="sd-lu-btn" onClick={onClose}>Lanjutkan Belajar</button>
      </div>
    </div>
  );
}

function WelcomeBonusModal({ onClose }) {
  return (
    <div className="sd-levelup-overlay">
      <div className="sd-levelup-card">
        <span className="sd-lu-badge">🎉</span>
        <span className="sd-lu-tag">Selamat Datang!</span>
        <h2 className="sd-lu-title">BONUS 100 XP</h2>
        <p className="sd-lu-desc">
          Terima kasih telah bergabung dengan <strong>Belajar MTK</strong>.<br/> 
          Sebagai hadiah selamat datang, Anda mendapatkan tambahan <strong>+100 XP</strong> untuk memulai perjalanan belajar Anda!
        </p>
        <button className="sd-lu-btn" onClick={onClose}>Mulai Belajar</button>
      </div>
    </div>
  );
}

export default function StudentDashboard({ onNavigateLogin }) {
  const userRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
  const loggedInUser = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser') || 'demo@belajarmtk.id';
  
  const [activeNav, setActiveNav] = useState(userRole === 'admin' ? 'panel-admin' : 'dashboard');
  const [darkMode, setDarkMode] = useState(localStorage.getItem('sd-theme') === 'dark');
  const [xpClaimed, setXpClaimed] = useState(false);
  const [userData, setUserData] = useState({
    username: 'Demo User',
    email: loggedInUser,
    xp: 0,
    lastClaimDate: null,
    readMateriIds: [],
    correctSoalIds: [],
    loginStreak: 0,
    totalLogins: 0,
    correctMudah: 0,
    correctSedang: 0,
    correctSulit: 0,
    perfectQuizzes: 0,
    perfectQuizStreak: 0,
    hasPerfectSulit: false
  });

  const [totalMateri, setTotalMateri] = useState(0);
  const [totalSoal, setTotalSoal] = useState(0);
  const [userRank, setUserRank] = useState(0);

  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showWelcomeBonus, setShowWelcomeBonus] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [prevLevel, setPrevLevel] = useState(null);
  const [badgeFilter, setBadgeFilter] = useState('owned');

  const getTodayWIB = () => {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
  };

  const isAlreadyClaimed = userData.lastClaimDate === getTodayWIB();

  useEffect(() => {
    let unsubscribeUser = () => {};

    const setupUserListener = () => {
      try {
        const q = query(collection(db, 'users'), where('email', '==', loggedInUser));
        unsubscribeUser = onSnapshot(q, async (snapshot) => {
          if (!snapshot.empty) {
            const userDoc = snapshot.docs[0];
            const data = userDoc.data();
            const newXp = data.xp || 0;
            const newLevel = Math.floor(newXp / 200) + 1;

            setUserData({
              username: data.username || loggedInUser.split('@')[0],
              email: data.email || loggedInUser,
              xp: newXp,
              avatarUrl: data.avatarUrl || null,
              avatarId: data.avatarId || 1,
              lastClaimDate: data.lastClaimDate || null,
              readMateriIds: data.readMateriIds || [],
              correctSoalIds: data.correctSoalIds || [],
              loginStreak: data.loginStreak || 0,
              totalLogins: data.totalLogins || 0,
              correctMudah: data.correctMudah || 0,
              correctSedang: data.correctSedang || 0,
              correctSulit: data.correctSulit || 0,
              perfectQuizzes: data.perfectQuizzes || 0,
              perfectQuizStreak: data.perfectQuizStreak || 0,
              hasPerfectSulit: data.hasPerfectSulit || false
            });

            if (data.lastClaimDate === getTodayWIB()) {
              setXpClaimed(true);
            }

            // First login / Welcome bonus check
            const hasClaimedWelcome = data.welcomeBonusClaimed || false;
            const currentTotalLogins = data.totalLogins || 0;

            if (!hasClaimedWelcome || currentTotalLogins === 0) {
              const updateData = {};
              
              if (!hasClaimedWelcome) {
                updateData.welcomeBonusClaimed = true;
                updateData.xp = increment(100);
              }
              
              if (currentTotalLogins === 0) {
                updateData.totalLogins = 1;
              }

              if (Object.keys(updateData).length > 0) {
                updateDoc(doc(db, 'users', userDoc.id), updateData)
                  .then(() => {
                    setShowWelcomeBonus(true);
                  })
                  .catch((err) => {
                    console.error('Failed to update welcome bonus', err);
                  });
              }
            }

            // Level Up logic
            setCurrentLevel(newLevel);
            if (prevLevel !== null && newLevel > prevLevel) {
              setShowLevelUp(true);
            }
            setPrevLevel(newLevel);
          } else {
            // Document is empty! Create it if it is the demo user or any logged in user
            try {
              if (loggedInUser && loggedInUser.trim() !== '') {
                await addDoc(collection(db, 'users'), {
                  username: loggedInUser.split('@')[0],
                  email: loggedInUser,
                  password: 'password123',
                  role: 'student',
                  xp: 100,
                  materiRead: 0,
                  correctSoalIds: [],
                  readMateriIds: [],
                  lastClaimDate: '',
                  welcomeBonusClaimed: true,
                  createdAt: new Date().toISOString()
                });
              }
            } catch (err) {
              console.error('Failed to auto-create missing user document', err);
            }
          }
          setLoading(false);
        }, (err) => {
          console.error('Snapshot error', err);
          setLoading(false);
        });
      } catch (err) {
        console.error('Failed to setup user listener', err);
        setLoading(false);
      }
    };

    const fetchTotalCounts = async () => {
      try {
        const mSnap = await getDocs(collection(db, 'materi'));
        setTotalMateri(mSnap.size);
        const sSnap = await getDocs(collection(db, 'soal'));
        setTotalSoal(sSnap.size);

        // Fetch User Rank
        const qRank = query(collection(db, 'users'), where('role', '==', 'student'), orderBy('xp', 'desc'));
        const rSnap = await getDocs(qRank);
        let rank = 0;
        rSnap.docs.forEach((doc, index) => {
           if(doc.data().email === loggedInUser) rank = index + 1;
        });
        setUserRank(rank);
      } catch (err) {
        console.error('Failed to fetch total counts or rank', err);
      }
    };

    setupUserListener();
    fetchTotalCounts();

    return () => unsubscribeUser();
  }, [loggedInUser, prevLevel]);

  useEffect(() => {
    // Apply Dark Mode
    if (darkMode) {
      document.body.classList.add('sd-dark');
      localStorage.setItem('sd-theme', 'dark');
    } else {
      document.body.classList.remove('sd-dark');
      localStorage.setItem('sd-theme', 'light');
    }
  }, [darkMode]);

  const refreshUserData = async () => {
    try {
      const q = query(collection(db, 'users'), where('email', '==', loggedInUser));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const data = snapshot.docs[0].data();
        setUserData({
          username: data.username || loggedInUser.split('@')[0],
          email: data.email || loggedInUser,
          xp: data.xp || 0,
          avatarUrl: data.avatarUrl || null,
          avatarId: data.avatarId || 1,
          lastClaimDate: data.lastClaimDate || null,
          readMateriIds: data.readMateriIds || [],
          correctSoalIds: data.correctSoalIds || []
        });
      }
    } catch (err) {
      console.error('Failed to refresh user', err);
    }
  };

  const handleClaimXp = async () => {
    if (loading || claiming || isAlreadyClaimed) return;

    setClaiming(true);
    const today = getTodayWIB();
    try {
      const q = query(collection(db, 'users'), where('email', '==', loggedInUser));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const userDoc = snapshot.docs[0];
        const prevClaim = userDoc.data().lastClaimDate;
        
        let newStreak = userDoc.data().loginStreak || 0;
        if (prevClaim) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayWIB = yesterday.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
          if (prevClaim === yesterdayWIB) {
            newStreak += 1;
          } else if (prevClaim !== today) {
            newStreak = 1;
          }
        } else {
          newStreak = 1;
        }

        await updateDoc(doc(db, 'users', userDoc.id), {
          xp: increment(50),
          lastClaimDate: today,
          loginStreak: newStreak,
          totalLogins: increment(1)
        });
        
        setXpClaimed(true);
      }
    } catch (err) {
      console.error('Failed to claim XP', err);
    } finally {
      setClaiming(false);
    }
  };

  const filteredNavItems = NAV_ITEMS.filter(item => 
    item.id !== 'panel-admin' || userRole === 'admin'
  );

  return (
    <div className={`sd-root ${darkMode ? 'sd-dark' : ''}`}>

      {/* ── SIDEBAR ──────────────────────────────────────── */}
      <aside className="sd-sidebar">
        {/* Logo */}
        <div className="sd-logo">
          <span className="sd-logo-name">Belajar</span>
          <span className="sd-logo-tag">PECAHAN - MTK</span>
        </div>

        {/* Nav */}
        <nav className="sd-nav">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              className={`sd-nav-item ${activeNav === item.id ? 'sd-nav-active' : ''}`}
              onClick={() => setActiveNav(item.id)}
              id={`sd-nav-${item.id}`}
            >
              <span className="sd-nav-icon">{item.icon}</span>
              <span className="sd-nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Theme Settings */}
        <div className="sd-theme-settings">
          <button
            id="sd-darkmode-btn"
            className="sd-darkmode"
            onClick={() => setDarkMode(!darkMode)}
          >
            <span className="sd-darkmode-icon">{darkMode ? '☀️' : '🌙'}</span>
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </aside>

      {/* ── MAIN AREA ────────────────────────────────────── */}
      <div className="sd-main">

        {/* Top bar */}
        <header className="sd-topbar">
          <div className="sd-topbar-right">

            <button
              id="sd-avatar-btn"
              className="sd-avatar-btn"
              onClick={() => setActiveNav('settings')}
              aria-label="User menu"
            >
              <UserAvatar size={36} avatarUrl={userData.avatarUrl} avatarId={userData.avatarId} />
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="sd-content">
          {activeNav === 'settings' && (
            <Settings onSignOut={onNavigateLogin} userData={userData} onRefresh={refreshUserData} />
          )}
          {activeNav === 'materi' && (
            <Materi onRedirectDashboard={() => setActiveNav('dashboard')} />
          )}
          {activeNav === 'soal' && (
            <Soal />
          )}
          {activeNav === 'leaderboard' && (
            <PapanPeringkat />
          )}
          {activeNav === 'panel-admin' && (
            <AdminPanel />
          )}
          {activeNav !== 'settings' && activeNav !== 'materi' && activeNav !== 'soal' && activeNav !== 'leaderboard' && activeNav !== 'panel-admin' && <>

          {/* Row 1 — Welcome + Daily Check-In */}
          <div className="sd-row">

            {/* Welcome banner */}
            <div className="sd-card sd-card-welcome">
              <div className="sd-welcome-text">
                <p className="sd-semester">TAHUN AJARAN 2024</p>
                <h1 className="sd-welcome-title">
                  Selamat datang kembali,<br />{userData.username}.
                </h1>
                <p className="sd-welcome-sub">
                  Lanjutkan belajarmu. Kamu memiliki {Math.max(0, totalSoal - (userData.correctSoalIds?.length || 0))} tugas tertunda 
                  dan {Math.max(0, totalMateri - (userData.readMateriIds?.length || 0))} materi baru untuk dipelajari hari ini.
                </p>
              </div>
              <div className="sd-welcome-deco" aria-hidden="true">
                <svg viewBox="0 0 120 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="60" cy="30" r="22" stroke="#d0d5e8" strokeWidth="6" />
                  <line x1="60" y1="52" x2="60" y2="130" stroke="#d0d5e8" strokeWidth="6" />
                  <line x1="20" y1="100" x2="100" y2="130" stroke="#d0d5e8" strokeWidth="6" />
                  <line x1="100" y1="100" x2="20" y2="130" stroke="#d0d5e8" strokeWidth="6" />
                </svg>
              </div>
            </div>

            {/* Daily Check-In */}
            <div className="sd-card sd-card-checkin">
              <div className="sd-checkin-icon-wrap">
                <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="40" height="40" rx="20" fill="#e0f2f1" />
                  <rect x="9" y="12" width="22" height="19" rx="3" fill="#00897b" opacity="0.15" />
                  <rect x="9" y="12" width="22" height="19" rx="3" stroke="#00897b" strokeWidth="1.8" />
                  <path d="M14 9v6M26 9v6M9 18h22" stroke="#00897b" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M14 24l3 3 6-6" stroke="#00897b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="sd-checkin-title">Absensi Harian</h3>
              <p className="sd-checkin-sub">Dapatkan +50 XP dengan masuk hari ini.</p>
              <button
                id="sd-claim-btn"
                className={`sd-btn-claim ${(loading || isAlreadyClaimed) ? 'sd-btn-claimed' : ''}`}
                onClick={handleClaimXp}
                disabled={loading || claiming || isAlreadyClaimed}
              >
                {loading ? 'Mengecek...' : isAlreadyClaimed ? '✓ Diklaim!' : 'Klaim Bonus XP'}
              </button>
            </div>
          </div>

          {/* Row 2 — Profile + Stats */}
          <div className="sd-row sd-row-stats">

            {/* Profile card */}
            <div className="sd-card sd-card-profile">
              <div className="sd-profile-top">
                <UserAvatar size={48} avatarUrl={userData.avatarUrl} avatarId={userData.avatarId} />
                <div className="sd-profile-info">
                  <span className="sd-profile-name">{userData.username}</span>
                  <span className="sd-profile-level">Level {Math.floor(userData.xp / 200) + 1} Pelajar</span>
                </div>
              </div>
              <div className="sd-xp-section">
                <div className="sd-xp-header">
                  <span className="sd-xp-label">Pengalaman (XP)</span>
                  <span className="sd-xp-value">{userData.xp.toLocaleString()} / {((Math.floor(userData.xp / 200) + 1) * 200).toLocaleString()} XP</span>
                </div>
                <div className="sd-xp-bar-bg">
                  <div className="sd-xp-bar-fill" style={{ width: `${(userData.xp % 200) / 2}%` }} />
                </div>
              </div>
            </div>

            {/* Materi dibaca */}
            <div className="sd-card sd-card-stat">
              <div className="sd-stat-header">
                <div className="sd-stat-icon-wrap">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="1.8">
                    <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
                  </svg>
                </div>
                <span className="sd-stat-trend">↗ 12%</span>
              </div>
              <div className="sd-stat-value">{userData.readMateriIds?.length || 0}<span className="sd-stat-total">/{totalMateri}</span></div>
              <div className="sd-stat-label">Materi dibaca</div>
            </div>

            {/* Tugas selesai */}
            <div className="sd-card sd-card-stat">
              <div className="sd-stat-header">
                <div className="sd-stat-icon-wrap">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8.5 12.5l2.5 2.5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="sd-stat-month">Bulan Ini</span>
              </div>
              <div className="sd-stat-value">{userData.correctSoalIds?.length || 0}<span className="sd-stat-total">/{totalSoal}</span></div>
              <div className="sd-stat-label">Tugas selesai</div>
            </div>
          </div>

          {/* Row 3 — Honors & Badges */}
          <div className="sd-card sd-card-badges">
            <div className="sd-badges-header">
              <div>
                <h2 className="sd-badges-title">Penghargaan &amp; Lencana</h2>
                <p className="sd-badges-sub">Pencapaian belajarmu.</p>
              </div>
              <select 
                className="sd-badge-filter" 
                value={badgeFilter} 
                onChange={(e) => setBadgeFilter(e.target.value)}
              >
                <option value="owned">Dimiliki</option>
                <option value="unowned">Belum Dimiliki</option>
                <option value="all">Semua</option>
              </select>
            </div>

            <div className="sd-badges-grid">
              {(() => {
                const allBadges = getBadgesStatus(userData, totalMateri, userRank);
                let filteredBadges = allBadges;
                if (badgeFilter === 'owned') {
                  filteredBadges = allBadges.filter(b => b.active);
                } else if (badgeFilter === 'unowned') {
                  filteredBadges = allBadges.filter(b => !b.active);
                }

                if (filteredBadges.length === 0) {
                  return <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#64748b', fontSize: '0.95rem', padding: '1rem' }}>
                    {badgeFilter === 'owned' ? 'Belum ada lencana yang terbuka. Terus belajar dan selesaikan kuis!' : 
                     badgeFilter === 'unowned' ? 'Kamu telah mengumpulkan semua lencana! Luar biasa!' :
                     'Tidak ada lencana ditemukan.'}
                  </p>;
                }
                return filteredBadges.map((badge) => (
                  <div key={badge.id} className={`sd-badge-item ${!badge.active ? 'sd-badge-locked' : ''}`} title={badge.desc}>
                    <div className="sd-badge-circle">
                      <span className="sd-badge-emoji" style={{ filter: badge.active ? 'none' : 'grayscale(100%) opacity(50%)' }}>{badge.icon}</span>
                    </div>
                    <span className="sd-badge-label" style={{ opacity: badge.active ? 1 : 0.6 }}>{badge.label}</span>
                  </div>
                ));
              })()}
            </div>
          </div>

          </> }
        </div>
      </div>
      {showLevelUp && <LevelUpModal level={currentLevel} onClose={() => setShowLevelUp(false)} />}
      {showWelcomeBonus && <WelcomeBonusModal onClose={() => setShowWelcomeBonus(false)} />}
    </div>
  );
}
