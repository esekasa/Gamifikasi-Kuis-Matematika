import { useState, useRef, useEffect } from 'react';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseconfig';
import { supabase } from '../../utils/supabase';
import { getFileNameFromUrl } from '../../utils/storageHelpers';

export default function UploadMateri({ editItem, onSuccess, onCancel }) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const imgRef = useRef();

  useEffect(() => {
    if (editItem) {
      setTitle(editItem.title || '');
      setNotes(editItem.notes ? editItem.notes.join('\n') : '');
      setImageFile(null);
      setPreviewUrl(editItem.imageKey || null);
    } else {
      setTitle('');
      setNotes('');
      setImageFile(null);
      setPreviewUrl(null);
    }
  }, [editItem]);

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (editItem) {
      setPreviewUrl(editItem.imageKey || null);
    } else {
      setPreviewUrl(null);
    }
  }, [imageFile, editItem]);

  const handleClear = () => {
    setTitle('');
    setNotes('');
    setImageFile(null);
    setPreviewUrl(null);
    if (imgRef.current) imgRef.current.value = '';
    if (onCancel) onCancel();
  };

  const handleImageUpload = async (file) => {
    if (!file) return null;
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `admin/assets/${fileName}`;

    try {
      // Try primary bucket first
      let { data, error } = await supabase.storage
        .from('image-materi')
        .upload(filePath, file);

      // If fails (e.g. full/quota or other error), try backup bucket
      if (error) {
        console.warn('Primary bucket upload failed, trying backup:', error.message);
        const backupResult = await supabase.storage
          .from('image-materi2')
          .upload(filePath, file);

        if (backupResult.error) throw backupResult.error;

        const { data: { publicUrl } } = supabase.storage
          .from('image-materi2')
          .getPublicUrl(filePath);
        return publicUrl;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('image-materi')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Upload failed:', error);
      return null;
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim() || !notes.trim()) return;

    setSaving(true);
    try {
      let imageKey = editItem ? editItem.imageKey : null;
      if (imageFile) {
        imageKey = await handleImageUpload(imageFile);
      }

      const materiData = {
        title: title.trim(),
        notes: notes.split('\n').filter(n => n.trim() !== ''),
        imageKey: imageKey || null,
      };

      if (editItem) {
        await updateDoc(doc(db, 'materi', editItem.id), materiData);
      } else {
        materiData.createdAt = serverTimestamp();
        await addDoc(collection(db, 'materi'), materiData);
      }

      setSaved(true);
      if (onSuccess) onSuccess();
      handleClear();
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save materi:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ap-card">
      <div className="ap-card-header">
        <div className="ap-card-icon ap-icon-blue">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="3" width="18" height="14" rx="2" />
            <path d="M7 21h10M12 17v4" strokeLinecap="round" />
            <path d="M7 8h10M7 11h6" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <h2 className="ap-card-title">{editItem ? 'Perbarui Materi' : 'Unggah Materi'}</h2>
          <p className="ap-card-sub">{editItem ? 'Ubah materi pelajaran yang sudah ada' : 'Buat materi pelajaran baru (slide)'}</p>
        </div>
      </div>

      <form className="ap-soal-form" onSubmit={handleSave}>
        <div className="ap-field">
          <label className="ap-label">Judul Slide</label>
          <input type="text" className="ap-option-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Contoh: Operasi Hitung Pecahan" />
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
              onChange={e => setImageFile(e.target.files[0] || null)}
            />
          </div>
        </div>
        <div className="ap-field">
          <label className="ap-label">Catatan Pengajar</label>
          <textarea className="ap-textarea ap-textarea1" value={notes} onChange={e => setNotes(e.target.value)} rows={4} placeholder="Masukkan catatan di sini. Gunakan baris baru untuk poin-poin." />
        </div>
        <div className="ap-soal-footer">
          <button type="button" className="ap-btn-clear" onClick={handleClear}>
            {editItem ? 'Batal' : 'Bersihkan'}
          </button>
          <button type="submit" className={`ap-btn-save ${saved ? 'ap-btn-saved' : ''}`} disabled={saving || !title.trim() || !notes.trim()}>
            {saving ? 'Menyimpan...' : saved ? '✓ Tersimpan!' : (editItem ? 'Perbarui Materi' : 'Simpan Materi')}
          </button>
        </div>
      </form>
    </div>
  );
}
