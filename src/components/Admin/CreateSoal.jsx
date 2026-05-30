import { useState, useRef, useEffect } from 'react';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseconfig';
import { supabase } from '../../utils/supabase';
import { getFileNameFromUrl, extractStorageInfo } from '../../utils/storageHelpers';

export default function CreateSoal({ editItem, onSuccess, onCancel }) {
  const [question, setQuestion] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [difficulty, setDifficulty] = useState(() => {
    return localStorage.getItem('admin_selected_difficulty') || 'mudah';
  });
  const [options, setOptions] = useState({ A: '', B: '', C: '', D: '' });
  const [optionImages, setOptionImages] = useState({ A: null, B: null, C: null, D: null });
  const [correct, setCorrect] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [draggingLetter, setDraggingLetter] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const imgRef = useRef();
  const optImgRefA = useRef();
  const optImgRefB = useRef();
  const optImgRefC = useRef();
  const optImgRefD = useRef();

  const optImgRefs = { A: optImgRefA, B: optImgRefB, C: optImgRefC, D: optImgRefD };

  useEffect(() => {
    localStorage.setItem('admin_selected_difficulty', difficulty);
  }, [difficulty]);

  useEffect(() => {
    if (editItem) {
      setQuestion(editItem.question || '');
      setDifficulty(editItem.difficulty || 'mudah');
      setOptions(editItem.options || { A: '', B: '', C: '', D: '' });
      setOptionImages(editItem.optionImages || { A: null, B: null, C: null, D: null });
      setCorrect(editItem.correct || null);
      setImageFile(null);
      setPreviewUrl(editItem.imageKey || null);
    } else {
      handleClear();
    }
  }, [editItem]);

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  const setOption = (key, val) => setOptions(prev => ({ ...prev, [key]: val }));
  const setOptImage = (key, file) => setOptionImages(prev => ({ ...prev, [key]: file }));

  const isOptionValid = (l) => !!(options[l]?.trim() || optionImages[l]);
  const isValid = !!(
    (question.trim() || previewUrl) &&
    difficulty &&
    correct &&
    isOptionValid('A') &&
    isOptionValid('B') &&
    isOptionValid('C') &&
    isOptionValid('D')
  );

  const handleOptDragOver = (e, letter) => {
    e.preventDefault();
    setDraggingLetter(letter);
  };

  const handleOptDragLeave = () => {
    setDraggingLetter(null);
  };

  const handleOptDrop = (e, letter) => {
    e.preventDefault();
    setDraggingLetter(null);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setOptImage(letter, e.dataTransfer.files[0]);
    }
  };

  const handleImageUpload = async (file) => {
    if (!file) return null;
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `admin/assets/${fileName}`;
    const bucketName = `image-soal-${difficulty}`;

    try {
      const { data, error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Upload failed:', error);
      return null;
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isValid) return;

    setSaving(true);
    try {
      let imageKey = editItem ? editItem.imageKey : null;
      if (imageFile) {
        // Hapus gambar lama jika ada
        if (editItem?.imageKey) {
          const info = extractStorageInfo(editItem.imageKey);
          if (info) {
            try {
              await supabase.storage.from(info.bucket).remove([info.path]);
            } catch (err) {
              console.error('Failed to remove old image:', err);
            }
          }
        }
        imageKey = await handleImageUpload(imageFile);
      } else if (previewUrl === null) {
        // Hapus gambar lama jika ada dan user menghapusnya
        if (editItem?.imageKey) {
          const info = extractStorageInfo(editItem.imageKey);
          if (info) {
            try {
              await supabase.storage.from(info.bucket).remove([info.path]);
            } catch (err) {
              console.error('Failed to remove old image:', err);
            }
          }
        }
        imageKey = null;
      }

      // Upload option images
      const finalOptionImages = editItem?.optionImages ? { ...editItem.optionImages } : { A: null, B: null, C: null, D: null };
      for (const letter of ['A', 'B', 'C', 'D']) {
        if (optionImages[letter] instanceof File) {
          // Hapus gambar opsi lama jika ada
          if (editItem?.optionImages?.[letter]) {
            const info = extractStorageInfo(editItem.optionImages[letter]);
            if (info) {
              try {
                await supabase.storage.from(info.bucket).remove([info.path]);
              } catch (err) {
                console.error('Failed to remove old option image:', err);
              }
            }
          }
          finalOptionImages[letter] = await handleImageUpload(optionImages[letter]);
        } else if (optionImages[letter] === null) {
          // Hapus gambar opsi lama jika ada dan user menghapusnya
          if (editItem?.optionImages?.[letter]) {
            const info = extractStorageInfo(editItem.optionImages[letter]);
            if (info) {
              try {
                await supabase.storage.from(info.bucket).remove([info.path]);
              } catch (err) {
                console.error('Failed to remove old option image:', err);
              }
            }
          }
          finalOptionImages[letter] = null;
        }
      }

      const soalData = {
        question: question.trim(),
        difficulty: difficulty,
        options: options,
        optionImages: finalOptionImages,
        correct: correct,
        imageKey: imageKey || null,
      };

      if (editItem) {
        await updateDoc(doc(db, 'soal', editItem.id), soalData);
      } else {
        soalData.createdAt = serverTimestamp();
        await addDoc(collection(db, 'soal'), soalData);
      }

      setSaved(true);
      if (onSuccess) onSuccess();
      handleClear();
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save soal:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    setQuestion('');
    setImageFile(null);
    setPreviewUrl(null);
    setOptions({ A: '', B: '', C: '', D: '' });
    setOptionImages({ A: null, B: null, C: null, D: null });
    setCorrect(null);
    if (imgRef.current) imgRef.current.value = '';
    if (onCancel) onCancel();
  };

  return (
    <div className="ap-card">
      {/* Card header */}
      <div className="ap-card-header">
        <div className="ap-card-icon ap-icon-teal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v.5M10 10.5C10 9.1 11.6 8.5 12 8.5s2 .7 2 1.8c0 1.3-2 1.7-2 3" strokeLinecap="round" />
            <circle cx="12" cy="15.5" r=".75" fill="currentColor" />
          </svg>
        </div>
        <div>
          <h2 className="ap-card-title">{editItem ? 'Perbarui Soal' : 'Buat Soal Baru'}</h2>
          <p className="ap-card-sub">{editItem ? 'Ubah kuis yang sudah ada' : 'Kelola kuis (Mudah, Sedang, Sulit)'}</p>
        </div>
      </div>

      <form className="ap-soal-form" onSubmit={handleSave}>
        {/* Question */}
        <div className="ap-field">
          <label htmlFor="ap-question" className="ap-label">Deskripsi Pertanyaan</label>
          <textarea
            id="ap-question"
            className="ap-textarea"
            placeholder="Masukkan pertanyaan di sini..."
            value={question}
            onChange={e => setQuestion(e.target.value)}
            rows={4}
          />
        </div>

        {/* Attach image */}
        <div className="ap-field">
          <label className="ap-label">Lampirkan Gambar</label>
          <div
            className={`ap-dropzone ${isDragging ? 'ap-dropzone-active' : ''} ${previewUrl ? 'ap-dropzone-has-preview' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                setImageFile(e.dataTransfer.files[0]);
              }
            }}
            onClick={() => imgRef.current.click()}
          >
            {previewUrl ? (
              <div className="ap-dropzone-preview-container">
                <img src={previewUrl} alt="Preview" className="ap-dropzone-preview" />
                <div className="ap-dropzone-preview-overlay">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ap-dropzone-preview-icon">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Seret atau Klik untuk Mengganti Gambar</span>
                </div>
                <button
                  type="button"
                  className="ap-btn-remove-preview"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageFile(null);
                    setPreviewUrl(null);
                    if (imgRef.current) imgRef.current.value = '';
                  }}
                  title="Hapus Gambar"
                >
                  ✕
                </button>
              </div>
            ) : (
              <>
                <div className="ap-drop-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                </div>
                <div className="ap-drop-title">Seret & lepas gambar di sini, atau klik untuk memilih</div>
                <div className="ap-drop-sub">PNG, JPG, JPEG (Maks. 5MB)</div>
              </>
            )}
            <input
              ref={imgRef}
              type="file"
              accept="image/*"
              className="ap-hidden-input"
              id="ap-img-input"
              onChange={e => {
                const file = e.target.files[0];
                if (file) setImageFile(file);
              }}
            />
          </div>
        </div>

        {/* Difficulty */}
        <div className="ap-field">
          <label className="ap-label">Tingkat Kesulitan</label>
          <div className="ap-difficulty-row">
            {['mudah', 'sedang', 'sulit'].map(d => (
              <label key={d} className="ap-radio-label" htmlFor={`ap-diff-${d}`}>
                <input
                  id={`ap-diff-${d}`}
                  type="radio"
                  name="difficulty"
                  value={d}
                  checked={difficulty === d}
                  onChange={() => setDifficulty(d)}
                  className="ap-radio"
                />
                <span className="ap-radio-custom" />
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </label>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="ap-field">
          <label className="ap-label">Opsi Jawaban &amp; Jawaban Benar</label>
          <div className="ap-options-list">
            {['A', 'B', 'C', 'D'].map(letter => (
              <div key={letter} className="ap-option-row">
                <label className="ap-radio-label" htmlFor={`ap-correct-${letter}`}>
                  <input
                    type="radio"
                    id={`ap-correct-${letter}`}
                    name="correct"
                    className="ap-radio"
                    checked={correct === letter}
                    onChange={() => setCorrect(letter)}
                  />
                  <span className="ap-radio-custom" />
                </label>
                <span className="ap-option-letter">{letter}</span>
                <input
                  id={`ap-option-${letter}`}
                  type="text"
                  className="ap-option-input"
                  placeholder={`Teks Opsi ${letter}`}
                  value={options[letter]}
                  onChange={e => setOption(letter, e.target.value)}
                />

                {/* Option Image Upload */}
                <div
                  className={`ap-opt-img-wrap ${draggingLetter === letter ? 'ap-opt-img-dragging' : ''}`}
                  onDragOver={(e) => handleOptDragOver(e, letter)}
                  onDragLeave={handleOptDragLeave}
                  onDrop={(e) => handleOptDrop(e, letter)}
                >
                  <button
                    type="button"
                    className={`ap-btn-opt-img ${optionImages[letter] ? 'has-img' : ''}`}
                    onClick={() => optImgRefs[letter].current.click()}
                    title="Seret & lepas gambar atau klik untuk lampirkan ke opsi ini"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                  </button>
                  <input
                    ref={optImgRefs[letter]}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => {
                      const file = e.target.files[0];
                      if (file) setOptImage(letter, file);
                    }}
                  />
                  {optionImages[letter] && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '4px' }}>
                      <span className="ap-opt-img-label" title={optionImages[letter] instanceof File ? optionImages[letter].name : (typeof optionImages[letter] === 'string' ? getFileNameFromUrl(optionImages[letter]) : 'Existing Image')}>
                        {optionImages[letter] instanceof File
                          ? (optionImages[letter].name.length > 10 ? optionImages[letter].name.substring(0, 7) + '...' : optionImages[letter].name)
                          : (typeof optionImages[letter] === 'string'
                            ? (getFileNameFromUrl(optionImages[letter]).length > 10
                              ? getFileNameFromUrl(optionImages[letter]).substring(0, 7) + '...'
                              : getFileNameFromUrl(optionImages[letter]))
                            : '✓')}
                      </span>
                      <button
                        type="button"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                          padding: '2px 4px',
                          fontWeight: '900',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'transform 0.15s'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOptImage(letter, null);
                          if (optImgRefs[letter].current) optImgRefs[letter].current.value = '';
                        }}
                        title="Hapus Gambar Opsi"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="ap-soal-footer">
          <button type="button" id="ap-clear-btn" className="ap-btn-clear" onClick={handleClear}>
            {editItem ? 'Batal' : 'Bersihkan Form'}
          </button>
          <button
            type="submit"
            id="ap-save-soal-btn"
            className={`ap-btn-save ${saved ? 'ap-btn-saved' : ''}`}
            disabled={saving || !isValid}
          >
            {saving ? 'Menyimpan...' : saved ? '✓ Tersimpan!' : (editItem ? 'Perbarui Soal' : 'Simpan Soal')}
          </button>
        </div>
      </form>
    </div>
  );
}
