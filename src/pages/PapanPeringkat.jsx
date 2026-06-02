import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import './styles/css/PapanPeringkat.css';

/* ── Leaderboard Avatar ─────────────────────────────────── */
function Avatar({ avatarUrl, avatarId, initials, color, size = 64 }) {
  if (avatarUrl) {
    return (
      <div 
        style={{ 
          width: size, 
          height: size, 
          borderRadius: '50%', 
          overflow: 'hidden', 
          border: '2px solid #e2e8f0',
          background: '#fff'
        }}
      >
        <img src={avatarUrl} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }

  const styles = {
    1: { color: '#2d4a7a', hair: '#1a1a2e' },
    2: { color: '#4a2d7a', hair: '#0d0d1a' },
    3: { color: '#2d7a4a', hair: '#0d1a0d' },
    4: { color: '#7a4a2d', hair: '#1a0d00' }
  };
  const s = styles[avatarId] || { color: color, hair: '#333' };

  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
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

/* ── Trophy icon ────────────────────────────────────────── */
function TrophyIcon() {
  return (
    <div className="pp-trophy-wrap">
      <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 3h10v10a5 5 0 01-10 0V3z" fill="#fff" fillOpacity="0.9" />
        <path d="M3 5h6v4a3 3 0 01-6 0V5z" fill="#fff" fillOpacity="0.7" />
        <path d="M19 5h6v4a3 3 0 01-6 0V5z" fill="#fff" fillOpacity="0.7" />
        <rect x="12" y="18" width="4" height="4" fill="#fff" fillOpacity="0.8" />
        <rect x="8" y="22" width="12" height="2.5" rx="1" fill="#fff" fillOpacity="0.9" />
      </svg>
    </div>
  );
}

/* ── Podium card ────────────────────────────────────────── */
function PodiumCard({ player }) {
  const xpFormatted = (player.xp || 0).toLocaleString();
  let rankClass = '';
  if (player.rank === 1) rankClass = 'pp-pod-card-gold';
  else if (player.rank === 2) rankClass = 'pp-pod-card-silver';
  else if (player.rank === 3) rankClass = 'pp-pod-card-bronze';

  return (
    <div className={`pp-pod-card ${player.featured ? 'pp-pod-card-first' : ''} ${rankClass}`}>
      {/* Rank indicator */}
      {player.featured ? (
        <TrophyIcon />
      ) : (
        <div className="pp-pod-rank">{player.rank}</div>
      )}

      {/* Avatar */}
      <div className={`pp-pod-avatar-wrap ${player.featured ? 'pp-pod-avatar-first' : ''}`}>
        <Avatar 
          avatarUrl={player.avatarUrl} 
          avatarId={player.avatarId} 
          initials={player.initials} 
          color={player.color} 
          size={player.featured ? 80 : 64} 
        />
      </div>

      {/* Name + major */}
      <div className="pp-pod-info">
        <h3 className={`pp-pod-name ${player.featured ? 'pp-pod-name-first' : ''}`}>
          {player.name}
        </h3>
        <p className="pp-pod-major">{player.major}</p>
      </div>

      {/* XP pill */}
      <div className={`pp-pod-xp ${player.featured ? 'pp-pod-xp-first' : ''}`}>
        {xpFormatted} XP
      </div>

      {/* Breakdown */}
      <div className="pp-breakdown">
        <div className="pp-breakdown-row">
          <span className="pp-bl">Read</span>
          <span className="pp-bv">{player.materiRead || 0}</span>
        </div>
        <div className="pp-breakdown-row">
          <span className="pp-bl">Tasks</span>
          <span className="pp-bv">{player.tasksCompleted || 0}</span>
        </div>
        <div className="pp-breakdown-row">
          <span className="pp-bl">Role</span>
          <span className="pp-bv">Student</span>
        </div>
      </div>
    </div>
  );
}

/* ── Global ranking row ─────────────────────────────────── */
function RankRow({ player, isCurrent, isTop3 }) {
  return (
    <div className={`pp-rank-row ${isCurrent ? 'pp-rank-row-current' : ''} ${isTop3 ? 'pp-rank-row-top3' : ''}`} id={`pp-rank-${player.rank}`}>
      <span className="pp-rank-num">{player.rank}</span>
      <div className="pp-rank-avatar">
        <Avatar 
          avatarUrl={player.avatarUrl} 
          avatarId={player.avatarId} 
          initials={player.initials} 
          color={player.color} 
          size={38} 
        />
      </div>
      <div className="pp-rank-info">
        <span className="pp-rank-name">{player.name} {isCurrent && '(Anda)'}</span>
        <span className="pp-rank-major">{player.major}</span>
      </div>
      <div className="pp-rank-breakdown">
        <span className="pp-rbd-item"><span className="pp-rbd-lbl">R</span>{player.materiRead || 0}</span>
        <span className="pp-rbd-item"><span className="pp-rbd-lbl">T</span>{player.tasksCompleted || 0}</span>
      </div>
      <span className="pp-rank-xp">{(player.xp || 0).toLocaleString()} XP</span>
    </div>
  );
}

/* ── Main component ─────────────────────────────────────── */
export default function PapanPeringkat() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const loggedInEmail = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');

  useEffect(() => {
    const fetchRankings = async () => {
      try {
        const q = query(
          collection(db, 'users'),
          where('role', '==', 'student'),
          orderBy('xp', 'desc'),
          limit(10)
        );
        const snapshot = await getDocs(q);
        const colors = ['#00897b', '#5c6bc0', '#e67e22', '#3949ab', '#c2185b', '#546e7a', '#6d4c41', '#2e7d32', '#6a1b9a', '#00838f'];
        
        const fetchedPlayers = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(data => data.role === 'student')
          .map((data, index) => {
            const name = data.username || 'Anonymous';
            const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
            
            return {
              rank: index + 1,
              name: name,
              email: data.email,
              major: 'Academy Student',
              xp: data.xp || 0,
              materiRead: data.materiRead || 0,
              tasksCompleted: data.tasksCompleted || 0,
              avatarUrl: data.avatarUrl || null,
              avatarId: data.avatarId || null,
              initials: initials,
              color: colors[index % colors.length],
              featured: index === 0
            };
          });
        setPlayers(fetchedPlayers);
      } catch (err) {
        console.error('Failed to fetch rankings', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRankings();
  }, []);

  if (loading) return <div className="pp-root"><p style={{padding: '2rem'}}>Loading leaderboard...</p></div>;

  const currentPlayer = players.find(p => p.email === loggedInEmail);

  // Podium order: [Rank 2, Rank 1, Rank 3]
  const top3 = [];
  if (players.length > 1) top3.push(players[1]);
  if (players.length > 0) top3.push(players[0]);
  if (players.length > 2) top3.push(players[2]);



  return (
    <div className="pp-root">
      {/* Header */}
      <div className="pp-header">
        <h1 className="pp-title">Papan Peringkat</h1>
        <p className="pp-subtitle">
          Prestasi akademik yang diakui. Jelajahi para pelajar terbaik berdasarkan
          akumulasi XP dari semua tantangan.
        </p>
      </div>

      {players.length === 0 ? (
        <div className="pp-empty-card">
          <div className="pp-empty-icon-wrap">
            <span className="pp-empty-icon">🏆</span>
          </div>
          <h2 className="pp-empty-title">Papan Peringkat Kosong</h2>
          <p className="pp-empty-desc">
            Belum ada siswa yang masuk dalam papan peringkat global saat ini. Jadilah pelopor dengan mengumpulkan XP pertama Anda!
          </p>
          <div className="pp-empty-actions">
            <span>💡 <strong>Tips:</strong> Pilih menu <strong>Materi</strong> atau <strong>Soal</strong> di panel kiri untuk mulai belajar dan mengumpulkan poin.</span>
          </div>
        </div>
      ) : (
        <>
          {/* Podium */}
          {top3.length > 0 && (
            <div className="pp-podium">
              {top3.map(p => (
                <PodiumCard key={p.rank} player={p} />
              ))}
            </div>
          )}

          {/* Global Rankings */}
          <div className="pp-global-card">
            <div className="pp-global-header">
              <h2 className="pp-global-title">Global Rankings</h2>
              <span className="pp-global-tag">Top 10 Students</span>
            </div>

            <div className="pp-rank-list">
              {players.map((p, index) => <RankRow key={p.rank} player={p} isCurrent={p.email === loggedInEmail} isTop3={index < 3} />)}
            </div>
          </div>
        </>
      )}

      {/* User Rank Stick Section */}
      {currentPlayer && (
        <div className="pp-user-rank-box">
          <div className="pp-urb-content">
            <div className="pp-urb-left">
               <span className="pp-urb-rank">#{currentPlayer.rank}</span>
               <Avatar 
                avatarUrl={currentPlayer.avatarUrl} 
                avatarId={currentPlayer.avatarId} 
                size={42} 
               />
               <div className="pp-urb-info">
                 <span className="pp-urb-label">Peringkat Anda saat ini</span>
                 <span className="pp-urb-name">{currentPlayer.name}</span>
               </div>
            </div>
            <div className="pp-urb-right">
              <span className="pp-urb-xp">{currentPlayer.xp.toLocaleString()} XP</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
