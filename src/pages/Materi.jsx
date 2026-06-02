import { useState, useEffect } from 'react';
import { useMateri } from '../hooks/useMateri';
import LoadingImage from '../components/UI/LoadingImage';
import './styles/css/Materi.css';

const RESOURCES = [
  { id: 1, name: 'Chapter_4_S...', size: '2.4 MB', color: '#ef4444', icon: '📄' },
  { id: 2, name: 'Market_Data...', size: '1.1 MB', color: '#10b981', icon: '📊' },
];

/* ── Slide visual (dark board with presenter) ───────────── */
function SlideVisual({ title, imageKey }) {
  const [imgSrc, setImgSrc] = useState(null);

  useEffect(() => {
    if (imageKey) {
      if (imageKey.startsWith('http')) {
        setImgSrc(imageKey);
      } else {
        setImgSrc(localStorage.getItem(imageKey));
      }
    } else {
      setImgSrc(null);
    }
  }, [imageKey]);

  return (
    <div className="mt-slide-visual">
      {imgSrc ? (
        <LoadingImage
          src={imgSrc}
          alt={title}
          containerStyle={{ background: '#f8fafc', borderRadius: '0' }}
        />
      ) : (
        /* Dark chalkboard */
        <div className="mt-chalkboard">
        <div className="mt-chalkboard-inner">
          <div className="mt-chalk-lines">
            <div className="mt-chalk-line mt-chalk-line-1">MATEMATIKA</div>
            <div className="mt-chalk-line mt-chalk-line-2">INTERAKTIF</div>
            <div className="mt-chalk-box">
              <span>SEMANGAT</span>
            </div>
          </div>
        </div>
        {/* Presenter figure */}
        <div className="mt-presenter" aria-hidden="true">
          <svg viewBox="0 0 80 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Head */}
            <ellipse cx="40" cy="22" rx="16" ry="18" fill="#f5c5a3" />
            {/* Hair */}
            <ellipse cx="40" cy="8" rx="16" ry="10" fill="#2d2d2d" />
            {/* Body / suit */}
            <rect x="20" y="40" width="40" height="70" rx="4" fill="#374151" />
            {/* Tie */}
            <polygon points="37,42 43,42 41,90 39,90" fill="#3b82f6" />
            {/* White shirt */}
            <rect x="34" y="40" width="12" height="20" rx="2" fill="#f9fafb" />
            {/* Collar */}
            <path d="M34 42 L40 50 L46 42" stroke="#d1d5db" strokeWidth="1.5" fill="none" />
            {/* Arms */}
            <rect x="4" y="42" width="16" height="50" rx="6" fill="#374151" />
            <rect x="60" y="42" width="16" height="50" rx="6" fill="#374151" />
            {/* Hands */}
            <ellipse cx="12" cy="94" rx="7" ry="8" fill="#f5c5a3" />
            <ellipse cx="68" cy="94" rx="7" ry="8" fill="#f5c5a3" />
            {/* Legs */}
            <rect x="22" y="108" width="16" height="60" rx="4" fill="#1f2937" />
            <rect x="42" y="108" width="16" height="60" rx="4" fill="#1f2937" />
            {/* Shoes */}
            <ellipse cx="30" cy="170" rx="12" ry="6" fill="#111827" />
            <ellipse cx="50" cy="170" rx="12" ry="6" fill="#111827" />
          </svg>
        </div>
        {/* Atelier watermark */}
        <span className="mt-slide-watermark">BELAJAR MTK</span>
      </div>
      )}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────── */
export default function Materi({ onRedirectDashboard }) {
  const {
    slides,
    currentSlide,
    loading,
    finishing,
    finished,
    goTo,
    handleNextSlide
  } = useMateri();
  const [showEmptyModal, setShowEmptyModal] = useState(false);

  useEffect(() => {
    if (!loading && slides.length === 0) {
      setShowEmptyModal(true);
    }
  }, [loading, slides]);

  // Preload adjacent slide images in the background for instant transitions
  useEffect(() => {
    if (slides && slides.length > 0) {
      // Preload next 3 slides and previous 1 slide
      const preloadOffsets = [-1, 1, 2, 3];
      preloadOffsets.forEach(offset => {
        const targetIdx = (currentSlide - 1) + offset;
        if (targetIdx >= 0 && targetIdx < slides.length) {
          const targetSlide = slides[targetIdx];
          if (targetSlide && targetSlide.imageKey) {
            const targetSrc = targetSlide.imageKey.startsWith('http')
              ? targetSlide.imageKey
              : localStorage.getItem(targetSlide.imageKey);
            if (targetSrc) {
              const img = new Image();
              img.src = targetSrc;
            }
          }
        }
      });
    }
  }, [currentSlide, slides]);

  if (loading) return <div className="mt-root"><p style={{padding: '2rem'}}>Memuat materi...</p></div>;

  if (showEmptyModal) {
    return (
      <div className="sd-levelup-overlay">
        <div className="sd-levelup-card">
          <span className="sd-lu-badge">📚</span>
          <span className="sd-lu-tag">Materi Kosong</span>
          <h2 className="sd-lu-title" style={{ fontSize: '1.8rem' }}>BELUM ADA MATERI</h2>
          <p className="sd-lu-desc">
            Maaf, saat ini belum ada materi pelajaran yang tersedia.
          </p>
          <button 
            className="sd-lu-btn" 
            onClick={() => {
              setShowEmptyModal(false);
              onRedirectDashboard?.();
            }}
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  if (slides.length === 0) return <div className="mt-root"><p style={{padding: '2rem'}}>Belum ada materi.</p></div>;

  const slide = slides.find(s => s.id === currentSlide) || slides[0];
  const TOTAL_SLIDES = slides.length;
  const progress = Math.round((currentSlide / TOTAL_SLIDES) * 100);

  return (
    <div className="mt-root">
      {/* Page title row */}
      <div className="mt-title-row">
        <div>
          <h1 className="mt-title">{slide.title}</h1>
          <p className="mt-meta">
            Slide {currentSlide} dari {TOTAL_SLIDES}
          </p>
        </div>
      </div>

      {/* Slide viewer card */}
      <div className="mt-viewer-card">
        <SlideVisual title={slide.title} imageKey={slide.imageKey} />

        {/* Progress + navigation bar */}
        <div className="mt-nav-bar">
          <div className="mt-progress-wrap">
            <span className="mt-progress-label">Kemajuan</span>
            <div className="mt-progress-track">
              <div className="mt-progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="mt-progress-pct">{progress}%</span>
          </div>

          <div className="mt-nav-controls">
            <button
              id="mt-prev-btn"
              className="mt-btn-prev"
              onClick={() => goTo(currentSlide - 1)}
              disabled={currentSlide <= 1}
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 4l-7 6 7 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Sebelumnya
            </button>

            <span className="mt-slide-counter">{String(currentSlide).padStart(2,'0')} / {TOTAL_SLIDES}</span>

            <button
              id="mt-next-btn"
              className="mt-btn-next"
              onClick={handleNextSlide}
              disabled={finishing || finished}
            >
              {currentSlide === TOTAL_SLIDES ? (finishing ? 'Menyimpan...' : finished ? 'Selesai ✓' : 'Selesaikan Materi') : (finishing ? 'Memuat...' : 'Selanjutnya')}
              {currentSlide !== TOTAL_SLIDES && (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M7 4l7 6-7 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom section — Notes + Resources */}
      <div className="mt-bottom-row">
        {/* Instructor Notes */}
        <div className="mt-card mt-card-notes">
          <h2 className="mt-card-title">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-card-icon">
              <path d="M4 5h12M4 9h12M4 13h8" strokeLinecap="round" />
            </svg>
            Catatan Pengajar
          </h2>
          <div className="mt-notes-body">
            {slide.notes && slide.notes.map((note, i) => (
              <p key={i} className="mt-note-para">{note}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
