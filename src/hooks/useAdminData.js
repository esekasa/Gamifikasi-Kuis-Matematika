import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import { supabase } from '../utils/supabase';
import { extractStorageInfo } from '../utils/storageHelpers';

export function useAdminData() {
  const [materiList, setMateriList] = useState([]);
  const [soalList, setSoalList] = useState([]);

  const [editMateri, setEditMateri] = useState(null);
  const [editSoal, setEditSoal] = useState(null);

  // Sorting states
  const [materiSort, setMateriSort] = useState({ key: 'createdAt', dir: 'desc' });
  const [soalSort, setSoalSort] = useState({ key: 'createdAt', dir: 'desc' });

  const fetchMateri = async () => {
    try {
      const q = query(collection(db, 'materi'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setMateriList(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error('Error fetching materi:', err);
    }
  };

  const fetchSoal = async () => {
    try {
      const q = query(collection(db, 'soal'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setSoalList(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error('Error fetching soal:', err);
    }
  };

  useEffect(() => {
    fetchMateri();
    fetchSoal();
  }, []);

  const handleDeleteMateri = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus materi ini?')) return;
    try {
      // 1. Delete from Storage first if image exists
      const itemToDelete = materiList.find(m => m.id === id);
      if (itemToDelete?.imageKey) {
        const info = extractStorageInfo(itemToDelete.imageKey);
        if (info) {
          await supabase.storage.from(info.bucket).remove([info.path]);
        }
      }

      // 2. Delete from Firestore
      await deleteDoc(doc(db, 'materi', id));
      fetchMateri();
    } catch (err) {
      console.error('Failed to delete materi:', err);
    }
  };

  const handleDeleteSoal = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus soal ini?')) return;
    try {
      const itemToDelete = soalList.find(s => s.id === id);
      if (itemToDelete) {
        // Delete main image
        if (itemToDelete.imageKey) {
          const info = extractStorageInfo(itemToDelete.imageKey);
          if (info) await supabase.storage.from(info.bucket).remove([info.path]);
        }
        // Delete option images
        if (itemToDelete.optionImages) {
          for (const key in itemToDelete.optionImages) {
            const optImgUrl = itemToDelete.optionImages[key];
            if (optImgUrl) {
              const info = extractStorageInfo(optImgUrl);
              if (info) await supabase.storage.from(info.bucket).remove([info.path]);
            }
          }
        }
      }

      await deleteDoc(doc(db, 'soal', id));
      fetchSoal();
    } catch (err) {
      console.error('Failed to delete soal:', err);
    }
  };

  const sortData = (data, config) => {
    const sorted = [...data].sort((a, b) => {
      let valA = a[config.key];
      let valB = b[config.key];

      // Handle potential undefined/null
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      // Handle Difficulty sorting
      if (config.key === 'difficulty') {
        const order = { mudah: 1, sedang: 2, sulit: 3 };
        const diffA = order[valA] || 0;
        const diffB = order[valB] || 0;
        return config.dir === 'asc' ? diffA - diffB : diffB - diffA;
      }

      // Natural Sort for strings (Titles, Questions)
      if (typeof valA === 'string' && typeof valB === 'string') {
        return config.dir === 'asc'
          ? valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' })
          : valB.localeCompare(valA, undefined, { numeric: true, sensitivity: 'base' });
      }

      if (valA < valB) return config.dir === 'asc' ? -1 : 1;
      if (valA > valB) return config.dir === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  };

  const toggleSort = (type, key) => {
    const setter = type === 'materi' ? setMateriSort : setSoalSort;
    const current = type === 'materi' ? materiSort : soalSort;
    setter({
      key,
      dir: current.key === key && current.dir === 'asc' ? 'desc' : 'asc'
    });
  };

  const sortedMateri = sortData(materiList, materiSort);
  const sortedSoal = sortData(soalList, soalSort);

  return {
    materiList,
    soalList,
    editMateri,
    setEditMateri,
    editSoal,
    setEditSoal,
    materiSort,
    soalSort,
    fetchMateri,
    fetchSoal,
    handleDeleteMateri,
    handleDeleteSoal,
    toggleSort,
    sortedMateri,
    sortedSoal
  };
}
