import { useState, useEffect, useRef } from 'react';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import { supabase } from '../utils/supabase';
import './styles/css/Settings.css';

/* ── Avatar data (illustrated placeholders) ─────────────── */
const AVATARS = [
  { id: 1, color: '#2d4a7a', hair: '#1a1a2e', label: 'Scholar' },
  { id: 2, color: '#4a2d7a', hair: '#0d0d1a', label: 'Mage' },
  { id: 3, color: '#2d7a4a', hair: '#0d1a0d', label: 'Ranger' },
  { id: 4, color: '#7a4a2d', hair: '#1a0d00', label: 'Knight' },
];

function AvatarSVG({ color, hair, size = 56, selected, customImg }) {
  if (customImg) {
    return (
      <div 
        className={`st-avatar-custom ${selected ? 'st-avatar-selected' : ''}`}
        style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', border: '2px solid transparent' }}
      >
        <img src={customImg} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`st-avatar-svg ${selected ? 'st-avatar-selected' : ''}`}
    >
      <circle cx="28" cy="28" r="28" fill={color} fillOpacity="0.15" />
      <circle cx="28" cy="28" r="28" fill={`url(#ag${color.replace('#','')})`} fillOpacity="0.9" />
      <ellipse cx="28" cy="26" rx="11" ry="13" fill="#f5c5a3" />
      <ellipse cx="28" cy="16" rx="11" ry="8" fill={hair} />
      <rect x="17" y="14" width="4" height="12" rx="2" fill={hair} />
      <rect x="35" y="14" width="4" height="10" rx="2" fill={hair} />
      <ellipse cx="24" cy="25" rx="1.8" ry="2" fill="#222" />
      <ellipse cx="32" cy="25" rx="1.8" ry="2" fill="#222" />
      <ellipse cx="28" cy="47" rx="14" ry="10" fill={color} />
      <path d="M22 38 L28 42 L34 38" stroke="white" strokeWidth="1.5" fill="none" />
      <defs>
        <radialGradient id={`ag${color.replace('#','')}`} cx="40%" cy="30%">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0.05" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function ProfileCard({ userData, previewUrl, selectedAvatarId }) {
  const av = AVATARS.find(a => a.id === selectedAvatarId) || AVATARS[0];
  
  return (
    <div className="st-profile-card">
      <AvatarSVG 
        color={av.color} 
        hair={av.hair} 
        size={72} 
        selected={false} 
        customImg={previewUrl || userData.avatarUrl} 
      />
      <h3 className="st-profile-name">{userData.username}</h3>
      <p className="st-profile-major">Siswa Belajar MTK</p>
      <div className="st-profile-stats">
        <div className="st-pstat">
          <span className="st-pstat-val">{userData.materiRead || 0}</span>
          <span className="st-pstat-label">MATERI</span>
        </div>
        <div className="st-pstat-divider" />
        <div className="st-pstat">
          <span className="st-pstat-val">{userData.xp || 0}</span>
          <span className="st-pstat-label">TOTAL XP</span>
        </div>
      </div>
    </div>
  );
}

function SessionCard({ onSignOut }) {
  return (
    <div className="st-session-card">
      <div className="st-session-header">
        <span className="st-session-warn-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M10 2L18.66 17H1.34L10 2z" stroke="#ef4444" strokeWidth="1.6" fill="#fef2f2" />
            <path d="M10 8v4" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="10" cy="14.5" r="0.75" fill="#ef4444" />
          </svg>
        </span>
        <span className="st-session-title">Manajemen Sesi</span>
      </div>
      <p className="st-session-desc">
        Keluar dari akun akan mengakhiri sesi Anda saat ini. Anda perlu masuk kembali untuk mengakses materi pelajaran.
      </p>
      <button
        id="st-signout-btn"
        className="st-signout-btn"
        onClick={onSignOut}
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M13 10H3M3 10l3-3M3 10l3 3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 6V4a1 1 0 011-1h7a1 1 0 011 1v12a1 1 0 01-1 1H9a1 1 0 01-1-1v-2" strokeLinecap="round" />
        </svg>
        Keluar Sekarang
      </button>
    </div>
  );
}

export default function Settings({ onSignOut, userData, onRefresh }) {
  const [selectedAvatar, setSelectedAvatar] = useState(userData?.avatarId || 1);
  const [username, setUsername] = useState(userData?.username || '');
  const [email, setEmail] = useState(userData?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  // New States for Preview
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const fileRef = useRef();

  useEffect(() => {
    if (userData) {
      setUsername(userData.username);
      setEmail(userData.email);
      setSelectedAvatar(userData.avatarId || 1);
    }
  }, [userData]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPendingFile(file);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setSelectedAvatar(0); // Mark as custom
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    // Username validation
    if (!username.trim()) {
      setError('Username wajib diisi.');
      setSaving(false);
      return;
    }
    if (username.length < 3) {
      setError('Minimal 3 karakter untuk username.');
      setSaving(false);
      return;
    }
    if (username.length > 20) {
      setError('Maksimal 20 karakter untuk username.');
      setSaving(false);
      return;
    }
    if (username.includes('--') || /['";#]/.test(username) || username.includes('/*')) {
      setError('Username tidak boleh mengandung karakter khusus seperti \', ", ;, #, atau --.');
      setSaving(false);
      return;
    }
    if (!/^[a-zA-Z0-9]+([ _-][a-zA-Z0-9]+)*$/.test(username)) {
      setError('Username hanya boleh berisi huruf, angka, spasi, atau tanda hubung (-/_) tunggal di tengah.');
      setSaving(false);
      return;
    }

    let finalAvatarUrl = userData.avatarUrl;

    try {
      // 1. If there's a new file, upload it
      if (pendingFile) {
        // Delete old one first if exists
        if (userData.avatarUrl && userData.avatarUrl.includes('avatar-profile')) {
          const urlParts = userData.avatarUrl.split('avatar-profile/');
          if (urlParts.length > 1) {
            await supabase.storage.from('avatar-profile').remove([urlParts[1]]);
          }
        }

        // Upload new one
        const fileExt = pendingFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `avatars/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('avatar-profile')
          .upload(filePath, pendingFile);

        if (uploadError) throw new Error(`Gagal mengunggah foto profil ke Supabase: ${uploadError.message}`);

        const { data: { publicUrl } } = supabase.storage
          .from('avatar-profile')
          .getPublicUrl(filePath);
        
        finalAvatarUrl = publicUrl;
      } else if (selectedAvatar !== 0) {
        // If user switched back to built-in avatar, maybe delete old custom one
        if (userData.avatarUrl && userData.avatarUrl.includes('avatar-profile')) {
           const urlParts = userData.avatarUrl.split('avatar-profile/');
           if (urlParts.length > 1) {
             await supabase.storage.from('avatar-profile').remove([urlParts[1]]);
           }
        }
        finalAvatarUrl = null;
      }

      // 2. Update Firestore
      const q = query(collection(db, 'users'), where('email', '==', userData.email));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const userDoc = snapshot.docs[0];
        const updateData = {
          username: username,
          avatarUrl: finalAvatarUrl,
          avatarId: selectedAvatar
        };
        if (newPassword) updateData.password = newPassword;
        
        await updateDoc(doc(db, 'users', userDoc.id), updateData);
        
        // 3. Success!
        setSaved(true);
        setPendingFile(null);
        setPreviewUrl(null);
        if (onRefresh) await onRefresh(); // Trigger dashboard update
      } else {
        throw new Error("Akun Anda tidak ditemukan di database Firestore. Silakan coba mendaftar ulang.");
      }
    } catch (err) {
      console.error('Failed to save profile', err);
      setError(err.message || 'Terjadi kesalahan saat menyimpan profil.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="st-root">
      <div className="st-main">
        <div className="st-page-header">
          <h1 className="st-page-title">Profil &amp; Pengaturan</h1>
          <p className="st-page-desc">
            Sesuaikan identitas Anda, perbarui keamanan, dan kelola pengalaman Belajar MTK Anda.
          </p>
        </div>

        <form onSubmit={handleSave} className="st-form">
          <section className="st-section">
            <h2 className="st-section-title">Penampilan Profil</h2>
            <div className="st-avatar-panel">
              <p className="st-avatar-label">PILIH AVATAR</p>
              <div className="st-avatar-row">
                {AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    className={`st-avatar-btn ${selectedAvatar === av.id ? 'st-avatar-btn-active' : ''}`}
                    onClick={() => { setSelectedAvatar(av.id); setPendingFile(null); setPreviewUrl(null); }}
                  >
                    <AvatarSVG color={av.color} hair={av.hair} size={54} selected={selectedAvatar === av.id} />
                  </button>
                ))}
                
                {/* Custom/Pending Avatar preview */}
                {(previewUrl || userData.avatarUrl) && selectedAvatar === 0 && (
                  <button type="button" className="st-avatar-btn st-avatar-btn-active">
                    <AvatarSVG size={54} selected={true} customImg={previewUrl || userData.avatarUrl} />
                  </button>
                )}

                <button 
                  type="button" 
                  id="st-upload-btn" 
                  className="st-upload-btn" 
                  onClick={() => fileRef.current.click()}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="3" width="18" height="18" rx="4" />
                    <path d="M12 8v8M8 12h8" strokeLinecap="round" />
                  </svg>
                </button>
                <input type="file" ref={fileRef} hidden accept="image/*" onChange={handleFileSelect} />
              </div>
            </div>
          </section>

          <section className="st-section">
            <h2 className="st-section-title">Detail Akun</h2>
            <div className="st-fields">
              <div className="st-field">
                <label htmlFor="st-username" className="st-label">Username</label>
                <input
                  id="st-username"
                  type="text"
                  className="st-input"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
              <div className="st-field">
                <label className="st-label">Alamat Email</label>
                <input type="email" className="st-input st-input-readonly" value={email} readOnly disabled />
              </div>
            </div>
          </section>

          <section className="st-section">
            <h2 className="st-section-title">Keamanan</h2>
            <div className="st-fields">
              <div className="st-field">
                <label htmlFor="st-newpw" className="st-label">Kata Sandi Baru</label>
                <input
                  id="st-newpw"
                  type="password"
                  className="st-input"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="············"
                />
              </div>
            </div>
          </section>

          {error && <div className="st-error" role="alert">⚠️ {error}</div>}

          <button
            id="st-save-btn"
            type="submit"
            className={`st-save-btn ${saved ? 'st-save-saved' : ''}`}
            disabled={saving}
          >
            {saving ? 'Menyimpan...' : saved ? '✓ Berhasil Disimpan!' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>

      <aside className="st-sidebar-right">
        <ProfileCard userData={userData} previewUrl={previewUrl} selectedAvatarId={selectedAvatar} />
        <SessionCard onSignOut={onSignOut} />
      </aside>
    </div>
  );
}
