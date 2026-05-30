import { useState, useEffect } from 'react';
import './styles/css/AdminLogin.css';

import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import { supabase } from '../utils/supabase';

export default function AdminLogin({ onLoginSuccess, onNavigateStudent }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedAdminEmail');
    if (savedEmail) {
      setUsername(savedEmail);
      setRemember(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username || !password) {
      setError('Harap isi semua kolom.');
      return;
    }
    setLoading(true);
    
    try {
      const q = query(
        collection(db, 'users'), 
        where('email', '==', username), 
        where('password', '==', password),
        where('role', '==', 'admin')
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        if (remember) {
          localStorage.setItem('rememberedAdminEmail', username);
        } else {
          localStorage.removeItem('rememberedAdminEmail');
        }

        // Also sign in to Supabase to satisfy RLS policies
        const { error: sbError } = await supabase.auth.signInWithPassword({
          email: username,
          password: password,
        });

        if (sbError) {
          console.warn('Supabase auth failed, RLS-protected uploads may not work:', sbError.message);
        }
        
        onLoginSuccess?.(username, 'admin', remember);
      } else {
        setError('Kredensial tidak valid. Silakan periksa email dan kata sandi Anda.');
      }
    } catch (err) {
      setError('Gagal masuk: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="al-root">
      <div className="al-wrapper">

        {/* ── LEFT CARD ─────────────────────────────────── */}
        <div className="al-left-card">
          {/* Light beam overlay */}
          <div className="al-beam" aria-hidden="true" />

          {/* System Access badge */}
          <div className="al-badge">
            <svg viewBox="0 0 16 16" fill="none" className="al-badge-icon">
              <path d="M8 1L2 4v4c0 3.3 2.6 6.4 6 7 3.4-.6 6-3.7 6-7V4L8 1z" fill="#3949ab" fillOpacity="0.5" stroke="#fff" strokeWidth="1.2" />
              <circle cx="8" cy="8" r="2" fill="#fff" />
            </svg>
            <span>AKSES SISTEM</span>
          </div>

          {/* Hero text */}
          <div className="al-hero">
            <h1 className="al-hero-title">
              Belajar<br />MTK
            </h1>
            <h2 className="al-hero-sub">Pusat Kontrol</h2>
            <p className="al-hero-desc">
              Gerbang aman untuk personel administratif dan pengelolaan materi pembelajaran matematika.
            </p>
          </div>
        </div>

        {/* ── RIGHT CARD ────────────────────────────────── */}
        <div className="al-right-card">
          <div className="al-form-wrap">
            {/* Header */}
            <div className="al-header">
              <h2 className="al-title">Login Administrator</h2>
              <p className="al-subtitle">Silakan autentikasi untuk mengakses sistem manajemen.</p>
            </div>

            {/* Form */}
            <form className="al-form" onSubmit={handleSubmit} noValidate>

              {/* Username */}
              <div className="al-field">
                <label htmlFor="al-username" className="al-label">NAMA PENGGUNA ATAU EMAIL</label>
                <div className="al-input-wrap">
                  <span className="al-input-icon">
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <circle cx="10" cy="7" r="4" />
                      <path d="M3 18c0-3.86 3.13-7 7-7s7 3.14 7 7" strokeLinecap="round" />
                    </svg>
                  </span>
                  <input
                    id="al-username"
                    type="text"
                    className="al-input"
                    placeholder="admin@gmail.com"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="al-field">
                <div className="al-label-row">
                  <label htmlFor="al-password" className="al-label">KATA SANDI</label>
                  <a href="#forgot" className="al-forgot">Lupa kata sandi?</a>
                </div>
                <div className="al-input-wrap">
                  <span className="al-input-icon">
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <rect x="4" y="9" width="12" height="8" rx="1.5" />
                      <path d="M7 9V6.5a3 3 0 016 0V9" strokeLinecap="round" />
                      <circle cx="10" cy="13" r="1.5" fill="currentColor" />
                    </svg>
                  </span>
                  <input
                    id="al-password"
                    type={showPw ? 'text' : 'password'}
                    className="al-input"
                    placeholder="············"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="al-eye-btn"
                    onClick={() => setShowPw(!showPw)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? (
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M3 3l14 14M12.45 12.45A4 4 0 017.55 7.55M9.88 5.12A8.5 8.5 0 0117.94 10a8.46 8.46 0 01-2.44 3.55M4.5 4.5A8.46 8.46 0 002.06 10a8.5 8.5 0 0012 5.54" strokeLinecap="round" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M2 10s3.6-7 8-7 8 7 8 7-3.6 7-8 7-8-7-8-7z" />
                        <circle cx="10" cy="10" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember device */}
              <label className="al-remember" htmlFor="al-remember">
                <input
                  id="al-remember"
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                />
                <span className="al-checkmark" />
                <span className="al-remember-text">Ingat perangkat ini</span>
              </label>

              {/* Error */}
              {error && (
                <div className="al-error" role="alert">{error}</div>
              )}

              {/* Submit */}
              <button
                id="al-submit-btn"
                type="submit"
                className="al-btn-auth"
                disabled={loading}
              >
                {loading ? (
                  <><span className="al-spinner" /> Autentikasi…</>
                ) : (
                  'Autentikasi'
                )}
              </button>

              <button
                type="button"
                className="al-btn-back"
                onClick={onNavigateStudent}
                style={{
                  width: '100%',
                  marginTop: '12px',
                  padding: '12px',
                  background: 'transparent',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  color: '#64748b',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Kembali ke Login Siswa
              </button>
            </form>

            {/* Security badge */}
            <div className="al-secure">
              <svg viewBox="0 0 16 16" fill="none" className="al-secure-icon">
                <path d="M8 1L2 4v4c0 3.3 2.6 6.4 6 7 3.4-.6 6-3.7 6-7V4L8 1z" fill="#e8eaf6" stroke="#3949ab" strokeWidth="1.2" />
                <path d="M5.5 8l2 2 3-3" stroke="#3949ab" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Dilindungi oleh Sistem Belajar MTK</span>
            </div>
          </div>
        </div>

      </div>

      {/* Footer warning */}
      <p className="al-footer-warn">
        Akses tidak sah sangat dilarang. Semua aktivitas dicatat.
      </p>
    </div>
  );
}
