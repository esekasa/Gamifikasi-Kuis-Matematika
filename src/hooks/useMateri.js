import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, updateDoc, doc, increment, arrayUnion, orderBy } from 'firebase/firestore';
import { db } from '../firebaseconfig';

export function useMateri() {
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(1);
  const [loading, setLoading] = useState(true);
  const [finishing, setFinishing] = useState(false);
  const [finished, setFinished] = useState(false);
  const [readMateriIds, setReadMateriIds] = useState([]);
  const [userDocId, setUserDocId] = useState(null);

  useEffect(() => {
    const fetchMateriAndUser = async () => {
      try {
        const loggedInUser = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
        if (loggedInUser) {
          const q = query(collection(db, 'users'), where('email', '==', loggedInUser));
          const userSnap = await getDocs(q);
          if (!userSnap.empty) {
            setUserDocId(userSnap.docs[0].id);
            const userData = userSnap.docs[0].data();
            setReadMateriIds(userData.readMateriIds || []);
          }

          // Restore saved slide progress
          const savedProgress = localStorage.getItem(`materi_slide_${loggedInUser}`);
          if (savedProgress) {
            const parsed = parseInt(savedProgress, 10);
            if (!isNaN(parsed) && parsed >= 1) {
              setCurrentSlide(parsed);
            }
          }
        }

        const snapshot = await getDocs(query(collection(db, 'materi'), orderBy('createdAt', 'asc')));
        if (!snapshot.empty) {
          const fetchedSlides = snapshot.docs.map((doc, index) => ({
            id: index + 1,
            docId: doc.id,
            ...doc.data()
          }));
          setSlides(fetchedSlides);
        }
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMateriAndUser();
  }, []);

  const saveProgress = (n) => {
    const loggedInUser = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
    if (loggedInUser) {
      localStorage.setItem(`materi_slide_${loggedInUser}`, n);
    }
  };

  const goTo = (n) => {
    const TOTAL_SLIDES = slides.length;
    if (n >= 1 && n <= TOTAL_SLIDES) {
      setCurrentSlide(n);
      saveProgress(n);
      setFinished(false);
    }
  };

  const handleNextSlide = async () => {
    const TOTAL_SLIDES = slides.length;
    const slide = slides.find(s => s.id === currentSlide) || slides[0];
    const isLastSlide = currentSlide === TOTAL_SLIDES;
    const slideDocId = slide?.docId;
    
    if (userDocId && slideDocId && !readMateriIds.includes(slideDocId)) {
      setFinishing(true);
      try {
        await updateDoc(doc(db, 'users', userDocId), {
          xp: increment(50),
          materiRead: increment(1),
          readMateriIds: arrayUnion(slideDocId)
        });
        setReadMateriIds(prev => [...prev, slideDocId]);
      } catch (err) {
        console.error('Failed to update XP', err);
      } finally {
        setFinishing(false);
      }
    }
    
    if (isLastSlide) {
      setFinished(true);
      saveProgress(1); // Set to 1 in storage
      // Reset slide to 1 after a short delay so they can read again
      setTimeout(() => {
        setCurrentSlide(1);
        setFinished(false);
      }, 1500);
    } else {
      goTo(currentSlide + 1);
    }
  };

  return {
    slides,
    currentSlide,
    loading,
    finishing,
    finished,
    readMateriIds,
    userDocId,
    goTo,
    handleNextSlide
  };
}
