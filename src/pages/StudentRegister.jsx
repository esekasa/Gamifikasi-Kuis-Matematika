import { useState } from 'react';
import './styles/css/StudentRegister.css';

import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import Button from '../components/UI/Button';
import InputField from '../components/UI/InputField';

const FEATURES = [
  {
    icon: '⚡',
    title: 'XP di Setiap Latihan',
    desc: 'Kumpulkan poin pengalaman saat menyelesaikan soal dan materi matematika.',
  },
  {
    icon: '🏆',
    title: 'Puncaki Papan Peringkat',
    desc: 'Bersainglah dengan teman sekelas untuk menjadi yang terbaik di kelasmu.',
  },
  {
    icon: '🎖️',
    title: 'Buka Pencapaian',
    desc: 'Dapatkan lencana unik yang menunjukkan dedikasimu dalam belajar.',
  },
];

const SHOWCASE_BADGES = [
  { icon: '📚', label: 'Master Reader', desc: 'Selesaikan 100% membaca materi pecahan.' },
  { icon: '🔥', label: '7 Day Streak', desc: 'Absensi harian selama 7 hari berturut-turut.' },
  { icon: '🧠', label: 'Jenius MTK', desc: 'Raih nilai sempurna 100 pada kuis pecahan tingkat Sulit.' },
  { icon: '🏆', label: 'Podium', desc: 'Masuk ke posisi 3 besar Leaderboard global.' },
  { icon: '⚔️', label: 'Pejuang Angka', desc: 'Berhasil menjawab total 50 kuis dengan benar.' },
  { icon: '🚀', label: 'Veteran MTK', desc: 'Naikkan pengalaman belajar hingga mencapai Level 20.' }
];

export default function StudentRegister({ onNavigateLogin }) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    verifyPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showVerify, setShowVerify] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const errs = {};
    
    // Username validation
    if (!form.username.trim()) {
      errs.username = 'Username wajib diisi.';
    } else if (form.username.length < 3) {
      errs.username = 'Minimal 3 karakter.';
    } else if (form.username.length > 20) {
      errs.username = 'Maksimal 20 karakter.';
    } else if (form.username.includes('--') || /['";#]/.test(form.username) || form.username.includes('/*')) {
      errs.username = 'Username tidak boleh mengandung karakter khusus seperti \', ", ;, #, atau --.';
    } else if (!/^[a-zA-Z0-9]+([ _-][a-zA-Z0-9]+)*$/.test(form.username)) {
      errs.username = 'Username hanya boleh berisi huruf, angka, spasi, atau tanda hubung (-/_) tunggal di tengah.';
    }

    // Email validation
    if (!form.email.trim()) {
      errs.email = 'Email wajib diisi.';
    } else if (form.email.includes('--') || /['";#]/.test(form.email) || form.email.includes('/*')) {
      errs.email = 'Email tidak boleh mengandung karakter khusus seperti \', ", ;, #, atau --.';
    } else if (!/^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(form.email)) {
      errs.email = 'Format email tidak valid. Email harus dimulai dengan huruf/angka dan menggunakan domain yang benar (contoh: nama@gmail.com).';
    }

    // Password validation
    if (!form.password) errs.password = 'Password wajib diisi.';
    else if (form.password.length < 8) errs.password = 'Minimal 8 karakter.';
    
    // Verify password validation
    if (!form.verifyPassword) errs.verifyPassword = 'Harap konfirmasi kata sandi Anda.';
    else if (form.password !== form.verifyPassword)
      errs.verifyPassword = 'Kata sandi tidak cocok.';

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      await addDoc(collection(db, 'users'), {
        username: form.username,
        email: form.email,
        password: form.password,
        role: 'student',
        xp: 100,
        materiRead: 0,
        correctSoalIds: [],
        readMateriIds: [],
        lastClaimDate: '',
        welcomeBonusClaimed: true,
        createdAt: new Date().toISOString()
      });
      onNavigateLogin?.();
    } catch (err) {
      setErrors({ username: 'Gagal membuat akun: ' + err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sr-root">

      {/* ── LEFT PANEL ──────────────────────────────────────── */}
      <aside className="sr-left">

        {/* Logo */}
        <div className="sr-logo">
          <div className="sr-logo-icon">
            <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="20,2 38,11 38,29 20,38 2,29 2,11" fill="url(#regLogoLight)" opacity="0.95" />
              <polygon points="20,9 31,15 31,27 20,33 9,27 9,15" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              <text x="20" y="25" textAnchor="middle" fill="white" fontSize="14" fontWeight="700" fontFamily="sans-serif">B</text>
              <defs>
                <linearGradient id="regLogoLight" x1="0" y1="0" x2="40" y2="40">
                  <stop offset="0%" stopColor="#00897b" />
                  <stop offset="100%" stopColor="#3949ab" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="sr-logo-text">
            <span className="sr-logo-name">Belajar</span>
            <span className="sr-logo-tag">PECAHAN - MTK</span>
          </div>
        </div>

        {/* Hero Text */}
        <div className="sr-hero-text">
          <h1 className="sr-hero-title">
            Mulai <br />
            <span className="sr-gradient-text">Petualangan Belajar</span>
          </h1>
          <p className="sr-hero-sub">
            Bergabunglah dengan ribuan siswa lainnya untuk meraih XP,
            membuka pencapaian, dan menjadi juara di Belajar MTK.
          </p>
        </div>

        {/* Feature cards */}
        <div className="sr-features">
          {FEATURES.map((f) => (
            <div className="sr-feature-card" key={f.title}>
              <span className="sr-feature-icon">{f.icon}</span>
              <div className="sr-feature-info">
                <span className="sr-feature-title">{f.title}</span>
                <span className="sr-feature-desc">{f.desc}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Showcase Badges */}
        <div className="sr-badges-showcase">
          <h3 className="sr-badges-title">🏅 Lencana yang Bisa Didapatkan</h3>
          <div className="sr-badges-grid">
            {SHOWCASE_BADGES.map((b) => (
              <div className="sr-badge-item" key={b.label} title={b.desc}>
                <div className="sr-badge-circle">
                  <span className="sr-badge-emoji">{b.icon}</span>
                </div>
                <div className="sr-badge-details">
                  <span className="sr-badge-label">{b.label}</span>
                  <span className="sr-badge-desc-text">{b.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ── RIGHT PANEL ─────────────────────────────────────── */}
      <main className="sr-right">
        <div className="sr-card">

          {/* Card header */}
          <div className="sr-card-header">
            <div className="sr-card-badge">
              <span>🎓</span> New Student
            </div>
            <h2 className="sr-card-title">Buat Akun Baru</h2>
            <p className="sr-card-sub">Mulai perjalananmu – hanya butuh beberapa saat</p>
          </div>

          {/* Welcome hint */}
          <div className="sr-welcome-hint">
            <span className="sr-hint-icon">🎁</span>
            <span>Daftar sekarang dan dapatkan bonus selamat datang <strong>+100 XP</strong>!</span>
          </div>

          {/* Form */}
          <form className="sr-form" onSubmit={handleSubmit} noValidate>

            {/* Username */}
            <InputField
              id="sr-username"
              label="Username"
              type="text"
              className={`sr-input ${errors.username ? 'sr-input-error' : ''}`}
              placeholder="e.g. hero_scholar"
              value={form.username}
              onChange={update('username')}
              autoComplete="username"
              fieldClassName="sr-field"
              wrapClassName="sr-input-wrap"
              labelClassName="sr-label"
              iconClassName="sr-input-icon"
              errorClassName="sr-error-msg"
              error={errors.username}
              icon={
                <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M2.5 17c0-3.314 3.358-6 7.5-6s7.5 2.686 7.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              }
            />

            {/* Email */}
            <InputField
              id="sr-email"
              label="Alamat Email"
              type="email"
              className={`sr-input ${errors.email ? 'sr-input-error' : ''}`}
              placeholder="kamu@belajarmtk.id"
              value={form.email}
              onChange={update('email')}
              autoComplete="email"
              fieldClassName="sr-field"
              wrapClassName="sr-input-wrap"
              labelClassName="sr-label"
              iconClassName="sr-input-icon"
              errorClassName="sr-error-msg"
              error={errors.email}
              icon={
                <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.5 5.5A1.5 1.5 0 014 4h12a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0116 16H4a1.5 1.5 0 01-1.5-1.5v-9z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M2.5 5.5l7.5 5 7.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              }
            />

            {/* Password */}
            <InputField
              id="sr-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              className={`sr-input ${errors.password ? 'sr-input-error' : ''}`}
              placeholder="Min. 8 karakter"
              value={form.password}
              onChange={update('password')}
              autoComplete="new-password"
              fieldClassName="sr-field"
              wrapClassName="sr-input-wrap"
              labelClassName="sr-label"
              iconClassName="sr-input-icon"
              errorClassName="sr-error-msg"
              error={errors.password}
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
                  className="sr-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              }
            />

            {/* Confirm Password */}
            <InputField
              id="sr-verify"
              label="Konfirmasi Kata Sandi"
              type={showVerify ? 'text' : 'password'}
              className={`sr-input ${errors.verifyPassword ? 'sr-input-error' : ''}`}
              placeholder="Ulangi kata sandi"
              value={form.verifyPassword}
              onChange={update('verifyPassword')}
              autoComplete="new-password"
              fieldClassName="sr-field"
              wrapClassName="sr-input-wrap"
              labelClassName="sr-label"
              iconClassName="sr-input-icon"
              errorClassName="sr-error-msg"
              error={errors.verifyPassword}
              icon={
                <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="4" y="9" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M7 9V6.5a3 3 0 016 0V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M8.5 13l1.2 1.2 2-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              toggleButton={
                <button
                  type="button"
                  className="sr-eye-btn"
                  onClick={() => setShowVerify(!showVerify)}
                  aria-label={showVerify ? 'Hide password' : 'Show password'}
                >
                  {showVerify ? '🙈' : '👁️'}
                </button>
              }
            />

            {/* Submit */}
            <Button
              id="sr-create-btn"
              type="submit"
              className={`sr-btn-primary ${loading ? 'sr-btn-loading' : ''}`}
              disabled={loading}
              loading={loading}
              loadingText="Membuat akun…"
              spinnerClassName="sr-spinner"
              arrow="→"
              arrowClassName="sr-btn-arrow"
            >
              Buat Akun Sekarang
            </Button>
          </form>

          {/* Login link */}
          <p className="sr-login-link">
            Sudah punya akun?{' '}
            <a
              href="#login"
              className="sr-link"
              onClick={(e) => { e.preventDefault(); onNavigateLogin?.(); }}
            >
              Masuk di sini
            </a>
          </p>


        </div>
      </main>
    </div>
  );
}
