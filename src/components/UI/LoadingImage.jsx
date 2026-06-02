import { useState, useEffect } from 'react';

export default function LoadingImage({ src, alt, className, style, containerStyle, imageFit = 'contain' }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!src) {
      setLoading(false);
      setError(false);
      return;
    }

    setLoading(true);
    setError(false);

    const img = new Image();
    const targetSrc = retryCount > 0 ? `${src}?t=${retryCount}` : src;
    img.src = targetSrc;
    
    // Check if the image is already loaded from browser cache
    if (img.complete) {
      setLoading(false);
    } else {
      img.onload = () => {
        setLoading(false);
      };
      img.onerror = () => {
        setLoading(false);
        setError(true);
      };
    }

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src, retryCount]);

  // Reset retry count when source changes
  useEffect(() => {
    setRetryCount(0);
  }, [src]);

  const displayedSrc = retryCount > 0 ? `${src}?t=${retryCount}` : src;

  return (
    <div 
      style={{ 
        position: 'relative', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        width: '100%', 
        height: '100%',
        minHeight: loading ? '120px' : 'auto',
        background: '#f8fafc',
        borderRadius: '8px',
        overflow: 'hidden',
        ...containerStyle 
      }}
    >
      {loading && (
        <div 
          style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '8px',
            background: 'var(--sd-card-bg, #f8fafc)',
            zIndex: 1
          }}
        >
          {/* Simple CSS Spinner */}
          <div 
            style={{ 
              width: '24px', 
              height: '24px', 
              border: '3px solid rgba(0, 0, 0, 0.1)', 
              borderTopColor: 'var(--sd-navy, #1a237e)', 
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} 
          />
          <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--sd-text-muted, #64748b)' }}>
            Memuat...
          </span>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}

      {error ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '16px', color: '#ef4444' }}>
          <span style={{ fontSize: '1.2rem' }}>⚠️</span>
          <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>Gagal memuat gambar</span>
          <button 
            type="button"
            onClick={() => setRetryCount(prev => prev + 1)}
            style={{
              padding: '6px 14px',
              fontSize: '0.75rem',
              fontWeight: '700',
              color: '#fff',
              background: 'var(--sd-navy, #1a237e)',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(26,35,126,0.25)',
              transition: 'background 0.18s'
            }}
            onMouseOver={(e) => e.target.style.background = '#283593'}
            onMouseOut={(e) => e.target.style.background = 'var(--sd-navy, #1a237e)'}
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        <img
          src={displayedSrc}
          alt={alt}
          className={className}
          style={{ 
            opacity: loading ? 0 : 1,
            position: loading ? 'absolute' : 'relative',
            width: '100%',
            height: '100%',
            objectFit: imageFit,
            transition: 'opacity 0.2s ease-in-out',
            ...style 
          }}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
        />
      )}
    </div>
  );
}
