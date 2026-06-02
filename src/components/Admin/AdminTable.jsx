import React, { useState } from 'react';

const formatDate = (createdAt) => {
  if (!createdAt) return '-';
  try {
    if (typeof createdAt.toDate === 'function') {
      return new Date(createdAt.toDate()).toLocaleDateString();
    }
    return new Date(createdAt).toLocaleDateString();
  } catch (e) {
    return '-';
  }
};

export default function AdminTable({
  sortedMateri,
  sortedSoal,
  editMateri,
  editSoal,
  materiSort,
  soalSort,
  onEditMateri,
  onDeleteMateri,
  onEditSoal,
  onDeleteSoal,
  onToggleSort
}) {
  const [filterDifficulty, setFilterDifficulty] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [lightboxTitle, setLightboxTitle] = useState('');

  const countEasy = sortedSoal.filter(item => item.difficulty === 'mudah').length;
  const countMedium = sortedSoal.filter(item => item.difficulty === 'sedang').length;
  const countHard = sortedSoal.filter(item => item.difficulty === 'sulit').length;

  const handleFilterClick = (difficulty) => {
    if (filterDifficulty === difficulty) {
      setFilterDifficulty(null);
    } else {
      setFilterDifficulty(difficulty);
    }
  };

  const displaySoal = filterDifficulty
    ? sortedSoal.filter(item => item.difficulty === filterDifficulty)
    : sortedSoal;

  return (
    <div className="ap-lists-container">
      {/* Materi List */}
      <div className="ap-list-section">
        <div className="ap-list-header">
          <h3 className="ap-list-title">Daftar Materi</h3>
        </div>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center' }}>No</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Pratinjau</th>
                <th onClick={() => onToggleSort('materi', 'title')} style={{ cursor: 'pointer' }}>
                  Judul {materiSort.key === 'title' && (materiSort.dir === 'asc' ? '▲' : '▼')}
                </th>
                <th onClick={() => onToggleSort('materi', 'createdAt')} style={{ cursor: 'pointer' }}>
                  Tgl Dibuat {materiSort.key === 'createdAt' && (materiSort.dir === 'asc' ? '▲' : '▼')}
                </th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sortedMateri.map((item, index) => (
                <tr key={item.id} className={editMateri?.id === item.id ? 'ap-row-editing' : ''}>
                  <td style={{ textAlign: 'center', fontWeight: '700', color: 'var(--sd-text-muted, #6b7280)' }}>
                    {index + 1}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {item.imageKey ? (
                      <img
                        src={item.imageKey}
                        alt="Materi"
                        style={{
                          width: '45px',
                          height: '45px',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          border: '1px solid #e2e8f0',
                          display: 'block',
                          margin: '0 auto',
                          cursor: 'pointer',
                          transition: 'transform 0.15s'
                        }}
                        className="ap-table-preview-img"
                        onClick={() => {
                          setLightboxImage(item.imageKey);
                          setLightboxTitle(item.title);
                        }}
                        title="Klik untuk memperbesar"
                      />
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Tidak ada</span>
                    )}
                  </td>
                  <td className="ap-td-bold">{item.title}</td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    <div className="ap-row-actions">
                      <button
                        className="ap-btn-action ap-btn-edit"
                        onClick={() => {
                          onEditMateri(item);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="ap-btn-action ap-btn-delete"
                        onClick={() => onDeleteMateri(item.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {sortedMateri.length === 0 && (
                <tr>
                  <td colSpan="5" className="ap-td-empty">
                    Belum ada materi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Soal List */}
      <div className="ap-list-section">
        <div className="ap-list-header">
          <h3 className="ap-list-title">Daftar Soal</h3>
          <div className="ap-soal-counters">
            <button
              type="button"
              className={`ap-counter-btn ap-counter-mudah ${filterDifficulty === 'mudah' ? 'active' : ''}`}
              onClick={() => handleFilterClick('mudah')}
              title={filterDifficulty === 'mudah' ? "Tampilkan Semua Soal" : "Filter Soal Mudah"}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ marginRight: '4px' }}>
                <path d="M4 20h3v-4H4v4z" fill="currentColor" />
                <path d="M10 20h3V10h-3v10z" opacity={filterDifficulty === 'mudah' ? 1 : 0.3} strokeDasharray={filterDifficulty === 'mudah' ? undefined : '2'} stroke="currentColor" />
                <path d="M16 20h3V4h-3v16z" opacity={filterDifficulty === 'mudah' ? 1 : 0.3} strokeDasharray={filterDifficulty === 'mudah' ? undefined : '2'} stroke="currentColor" />
              </svg>
              Mudah: <strong>{countEasy}</strong>
            </button>
            <button
              type="button"
              className={`ap-counter-btn ap-counter-sedang ${filterDifficulty === 'sedang' ? 'active' : ''}`}
              onClick={() => handleFilterClick('sedang')}
              title={filterDifficulty === 'sedang' ? "Tampilkan Semua Soal" : "Filter Soal Sedang"}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ marginRight: '4px' }}>
                <path d="M4 20h3v-4H4v4z" fill="currentColor" />
                <path d="M10 20h3V10h-3v10z" fill="currentColor" />
                <path d="M16 20h3V4h-3v16z" opacity={filterDifficulty === 'sedang' ? 1 : 0.3} strokeDasharray={filterDifficulty === 'sedang' ? undefined : '2'} stroke="currentColor" />
              </svg>
              Sedang: <strong>{countMedium}</strong>
            </button>
            <button
              type="button"
              className={`ap-counter-btn ap-counter-sulit ${filterDifficulty === 'sulit' ? 'active' : ''}`}
              onClick={() => handleFilterClick('sulit')}
              title={filterDifficulty === 'sulit' ? "Tampilkan Semua Soal" : "Filter Soal Sulit"}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ marginRight: '4px' }}>
                <path d="M4 20h3v-4H4v4z" fill="currentColor" />
                <path d="M10 20h3V10h-3v10z" fill="currentColor" />
                <path d="M16 20h3V4h-3v16z" fill="currentColor" />
              </svg>
              Sulit: <strong>{countHard}</strong>
            </button>
          </div>
        </div>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center' }}>No</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Pratinjau</th>
                <th onClick={() => onToggleSort('soal', 'question')} style={{ cursor: 'pointer' }}>
                  Pertanyaan {soalSort.key === 'question' && (soalSort.dir === 'asc' ? '▲' : '▼')}
                </th>
                <th onClick={() => onToggleSort('soal', 'difficulty')} style={{ cursor: 'pointer' }}>
                  Kesulitan {soalSort.key === 'difficulty' && (soalSort.dir === 'asc' ? '▲' : '▼')}
                </th>
                <th onClick={() => onToggleSort('soal', 'createdAt')} style={{ cursor: 'pointer' }}>
                  Tgl Dibuat {soalSort.key === 'createdAt' && (soalSort.dir === 'asc' ? '▲' : '▼')}
                </th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {displaySoal.map((item, index) => (
                <tr key={item.id} className={editSoal?.id === item.id ? 'ap-row-editing' : ''}>
                  <td style={{ textAlign: 'center', fontWeight: '700', color: 'var(--sd-text-muted, #6b7280)' }}>
                    {index + 1}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {item.imageKey ? (
                      <img
                        src={item.imageKey}
                        alt="Soal"
                        style={{
                          width: '45px',
                          height: '45px',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          border: '1px solid #e2e8f0',
                          display: 'block',
                          margin: '0 auto',
                          cursor: 'pointer',
                          transition: 'transform 0.15s'
                        }}
                        className="ap-table-preview-img"
                        onClick={() => {
                          setLightboxImage(item.imageKey);
                          setLightboxTitle(item.question);
                        }}
                        title="Klik untuk memperbesar"
                      />
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Tidak ada</span>
                    )}
                  </td>
                  <td className="ap-td-truncate" title={item.question}>
                    {item.question}
                  </td>
                  <td>
                    <span className={`ap-badge-diff ap-badge-${item.difficulty}`}>
                      {item.difficulty}
                    </span>
                  </td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    <div className="ap-row-actions">
                      <button
                        className="ap-btn-action ap-btn-edit"
                        onClick={() => {
                          onEditSoal(item);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="ap-btn-action ap-btn-delete"
                        onClick={() => onDeleteSoal(item.id)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {displaySoal.length === 0 && (
                <tr>
                  <td colSpan="6" className="ap-td-empty">
                    {filterDifficulty ? `Tidak ada soal dengan kesulitan "${filterDifficulty}"` : 'Belum ada soal'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {lightboxImage && (
        <div className="ap-lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="ap-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button className="ap-lightbox-close" onClick={() => setLightboxImage(null)}>×</button>
            <img src={lightboxImage} alt="Pratinjau Besar" className="ap-lightbox-img" />
            {lightboxTitle && <p className="ap-lightbox-title">{lightboxTitle}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
