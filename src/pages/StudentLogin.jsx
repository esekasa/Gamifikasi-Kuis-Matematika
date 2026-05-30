import { useState, useEffect } from 'react';
import './styles/css/StudentLogin.css';

import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import Button from '../components/UI/Button';
import InputField from '../components/UI/InputField';

const SHOWCASE_BADGES = [
  { icon: '📚', label: 'Master Reader', desc: 'Selesaikan 100% membaca materi pecahan.' },
  { icon: '🔥', label: '7 Day Streak', desc: 'Absensi harian selama 7 hari berturut-turut.' },
  { icon: '🧠', label: 'Jenius MTK', desc: 'Raih nilai sempurna 100 pada kuis pecahan tingkat Sulit.' },
  { icon: '🏆', label: 'Podium', desc: 'Masuk ke posisi 3 besar Leaderboard global.' },
  { icon: '⚔️', label: 'Pejuang Angka', desc: 'Berhasil menjawab total 50 kuis dengan benar.' },
  { icon: '🚀', label: 'Veteran MTK', desc: 'Naikkan pengalaman belajar hingga mencapai Level 20.' }
];

export default function StudentLogin({ onNavigateRegister, onNavigateAdmin, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedStudentEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      setRemember(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Harap isi semua kolom.'); return; }
    setLoading(true);

    try {
      const q = query(
        collection(db, 'users'),
        where('email', '==', email),
        where('password', '==', password)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0].data();
        if (remember) {
          localStorage.setItem('rememberedStudentEmail', email);
        } else {
          localStorage.removeItem('rememberedStudentEmail');
        }
        onLoginSuccess?.(email, userDoc.role || 'student', remember);
      } else {
        // Fallback for demo
        if (email === 'demo@belajarmtk.id' && password === 'password123') {
          if (remember) {
            localStorage.setItem('rememberedStudentEmail', email);
          } else {
            localStorage.removeItem('rememberedStudentEmail');
          }
          onLoginSuccess?.(email, 'student', remember);
        } else {
          setError('Kredensial tidak valid. Silakan periksa email dan kata sandi Anda.');
        }
      }
    } catch (err) {
      setError('Gagal masuk: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sl-root">

      {/* ── LEFT PANEL ──────────────────────────────────────── */}
      <aside className="sl-left">

        {/* Logo */}
        <div className="sl-logo">
          <div className="sl-logo-icon">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="20,2 38,11 38,29 20,38 2,29 2,11" fill="url(#logoGradLight)" opacity="0.95" />
              <polygon points="20,9 31,15 31,27 20,33 9,27 9,15" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              <text x="20" y="25" textAnchor="middle" fill="white" fontSize="14" fontWeight="700" fontFamily="sans-serif">B</text>
              <defs>
                <linearGradient id="logoGradLight" x1="0" y1="0" x2="40" y2="40">
                  <stop offset="0%" stopColor="#00897b" />
                  <stop offset="100%" stopColor="#3949ab" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="sl-logo-text">
            <span className="sl-logo-name">Belajar</span>
            <span className="sl-logo-tag">PECAHAN - MTK</span>
          </div>
        </div>

        {/* Hero Text */}
        <div className="sl-hero-text">
          <h1 className="sl-hero-title">
            Tingkatkan <br />
            <span className="sl-gradient-text">Kemampuan Matematika</span>
          </h1>
          <p className="sl-hero-sub">
            Dapatkan XP, kumpulkan lencana, dan jadilah yang terbaik dalam
            penguasaan konsep matematika bersama platform Belajar MTK.
          </p>
        </div>

        {/* Showcase Badges */}
        <div className="sl-badges-showcase">
          <h3 className="sl-badges-title">🏅 Lencana yang Bisa Didapatkan</h3>
          <p className="sl-badges-subtitle">Selesaikan tantangan matematika pecahan dan kumpulkan lencana prestasi berikut:</p>
          <div className="sl-badges-grid">
            {SHOWCASE_BADGES.map((b) => (
              <div className="sl-badge-item" key={b.label} title={b.desc}>
                <div className="sl-badge-circle">
                  <span className="sl-badge-emoji">{b.icon}</span>
                </div>
                <div className="sl-badge-details">
                  <span className="sl-badge-label">{b.label}</span>
                  <span className="sl-badge-desc-text">{b.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ── RIGHT PANEL ─────────────────────────────────────── */}
      <main className="sl-right">
        <div className="sl-card">

          {/* Card header */}
          <div className="sl-card-header">
            <div className="sl-card-badge">
              <span>🎮</span> Student Portal
            </div>
            <h2 className="sl-card-title">Selamat Datang!</h2>
            <p className="sl-card-sub">Masuk untuk melanjutkan petualangan belajarmu</p>
          </div>

          {/* XP reward hint */}
          <div className="sl-reward-hint">
            <span className="sl-reward-icon">⚡</span>
            <span>Masuk hari ini dan dapatkan bonus <strong>+50 XP</strong> harian!</span>
          </div>

          {/* Form */}
          <form className="sl-form" onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <InputField
              id="sl-email"
              label="Email"
              type="email"
              className="sl-input"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              fieldClassName="sl-field"
              wrapClassName="sl-input-wrap"
              labelClassName="sl-label"
              iconClassName="sl-input-icon"
              icon={
                <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.5 5.5A1.5 1.5 0 014 4h12a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0116 16H4a1.5 1.5 0 01-1.5-1.5v-9z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M2.5 5.5l7.5 5 7.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              }
            />

            {/* Password */}
            <InputField
              id="sl-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              className="sl-input"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              fieldClassName="sl-field"
              wrapClassName="sl-input-wrap"
              labelClassName="sl-label"
              iconClassName="sl-input-icon"
              icon={
                <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="9" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M7 9V6.5a3 3 0 016 0V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="10" cy="13" r="1.5" fill="currentColor" />
                </svg>
              }
              toggleButton={
                <button
                  type="button"
                  className="sl-toggle-pw"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              }
            />

            {/* Remember + Forgot */}
            <div className="sl-row-options">
              <label className="sl-remember" htmlFor="sl-remember">
                <input
                  id="sl-remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span className="sl-checkmark" />
                Ingat saya
              </label>
              <a href="#forgot" className="sl-forgot">Lupa kata sandi?</a>
            </div>

            {/* Error */}
            {error && <div className="sl-error" role="alert">⚠️ {error}</div>}

            {/* Submit */}
            <Button
              id="sl-submit-btn"
              type="submit"
              className={`sl-btn-primary ${loading ? 'sl-btn-loading' : ''}`}
              disabled={loading}
              loading={loading}
              loadingText="Masuk…"
              spinnerClassName="sl-spinner"
              arrow="→"
              arrowClassName="sl-btn-arrow"
            >
              Masuk
            </Button>
          </form>

          {/* SSO removed per request */}


          {/* Register link */}
          <p className="sl-register-link">
            Baru di Belajar MTK?{' '}
            <a
              href="#register"
              className="sl-link"
              onClick={(e) => { e.preventDefault(); onNavigateRegister?.(); }}
            >
              Buat akun baru
            </a>
          </p>



        </div>
      </main>

      {/* Hidden Admin portal link */}
      {onNavigateAdmin && (
        <a
          href="#admin"
          className="sl-hidden-admin-link"
          onClick={(e) => { e.preventDefault(); onNavigateAdmin(); }}
        >
          Portal Administrator
        </a>
      )}
    </div>
  );
}
