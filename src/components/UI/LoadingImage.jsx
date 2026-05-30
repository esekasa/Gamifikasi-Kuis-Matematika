import { useState, useEffect } from 'react';

export default function LoadingImage({ src, alt, className, style, containerStyle, imageFit = 'contain' }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
  }, [src]);

  return (
    <div 
      style={{ 
        position: 'relative', 
        display: 'flex', 
        alignItems: 'center', 
        justify: 'center', 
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
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '16px', color: '#ef4444' }}>
          <span style={{ fontSize: '1.2rem' }}>⚠️</span>
          <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>Gagal memuat gambar</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          className={className}
          style={{ 
            display: loading ? 'none' : 'block',
            width: '100%',
            height: '100%',
            objectFit: imageFit,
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
