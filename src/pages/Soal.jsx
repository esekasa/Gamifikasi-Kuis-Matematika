import { useState, useEffect, useRef } from 'react';
import { collection, query, getDocs, where, updateDoc, doc, increment, arrayUnion } from 'firebase/firestore';
import { db } from '../firebaseconfig';
import LoadingImage from '../components/UI/LoadingImage';
import './styles/css/Soal.css';

const TIERS = [
  { 
    id: 'mudah', 
    label: 'Mudah', 
    iconClass: 'fa-solid fa-square-poll-horizontal', 
    iconColor: '#16a34a', 
    xp: '+5 XP/soal', 
    desc: 'Sangat cocok untuk memulai! Soal-soal dasar ini dirancang khusus untuk memperkuat pemahaman awal kamu mengenai konsep pecahan dasar, menyederhanakan pecahan, pecahan senilai, hingga operasi penjumlahan dan pengurangan pecahan dengan penyebut sama.',
    topics: [
      'Konsep Dasar & Visualisasi Pecahan',
      'Pecahan Senilai & Menyederhanakan',
      'Penjumlahan & Pengurangan Sederhana'
    ],
    minutes: 10, 
    featured: false 
  },
  { 
    id: 'sedang', 
    label: 'Sedang', 
    iconClass: 'fa-solid fa-square-poll-horizontal', 
    iconColor: '#ea580c', 
    xp: '+10 XP/soal', 
    desc: 'Tingkatkan kemampuanmu! Tantangan tingkat menengah ini menguji penerapan konsep pecahan dalam situasi yang lebih analitis, termasuk perkalian, pembagian pecahan, konversi ke desimal dan persen, pecahan campuran, serta perbandingan nilai pecahan.',
    topics: [
      'Perkalian & Pembagian Pecahan',
      'Desimal, Persen & Pecahan Campuran',
      'Perbandingan & Urutan Nilai Pecahan'
    ],
    minutes: 25, 
    featured: false 
  },
  { 
    id: 'sulit', 
    label: 'Sulit', 
    iconClass: 'fa-solid fa-square-poll-horizontal', 
    iconColor: '#dc2626', 
    xp: '+15 XP/soal', 
    desc: 'Uji batas kemampuanmu! Evaluasi komprehensif tingkat lanjut ini menyajikan soal cerita kontekstual kompleks kehidupan sehari-hari, operasi hitung campuran berbagai bentuk pecahan, analisis data pecahan, hingga pemecahan masalah (problem solving) logika tingkat tinggi.',
    topics: [
      'Operasi Hitung Campuran Kompleks',
      'Soal Cerita & Aplikasi Nyata Pecahan',
      'Analisis Data & Pemecahan Masalah Logika'
    ],
    minutes: 45, 
    featured: true 
  },
];

function TierCard({ tier, questionCount, onStart, isLocked, lockMessage }) {
  const isFeatured = tier.featured;
  return (
    <div className={`sq-menu-card ${isFeatured ? 'sq-menu-card-featured' : ''} ${isLocked ? 'sq-menu-card-locked' : ''}`}>
      {isLocked && (
        <div className="sq-lock-overlay">
          <span className="sq-lock-icon">🔒</span>
          <p className="sq-lock-text">{lockMessage}</p>
        </div>
      )}
      <div className="sq-menu-card-top">
        <div className="sq-menu-icon-bg" style={{ background: 'transparent', border: 'none' }}>
          <i className={tier.iconClass} style={{ fontSize: '3.2rem', color: tier.iconColor }} />
        </div>
        <span className={`sq-menu-xp-badge ${isFeatured ? 'sq-menu-xp-badge-featured' : ''}`}>{tier.xp}</span>
      </div>
      <h2 className="sq-menu-card-title">{tier.label}</h2>
      <p className="sq-menu-card-desc">{tier.desc}</p>
      
      {tier.topics && (
        <ul className="sq-menu-card-topics">
          {tier.topics.map((topic, index) => (
            <li key={index}>
              <span className="sq-topic-dot" style={{ background: tier.iconColor }} />
              {topic}
            </li>
          ))}
        </ul>
      )}
      
      {isFeatured ? (
        <button className="sq-menu-btn-primary" onClick={() => onStart(tier)} disabled={isLocked}>
          {isLocked ? 'Terkunci' : 'Mulai Tantangan'}
        </button>
      ) : (
        <div className="sq-menu-card-footer">
          <span className="sq-menu-meta-plain">{questionCount} Soal</span>
          <button className="sq-menu-btn-outline" onClick={() => onStart(tier)} disabled={isLocked}>
            {isLocked ? 'Terkunci' : 'Mulai'}
          </button>
        </div>
      )}
    </div>
  );
}

function QuizView({ tier, onClose }) {
  const questions = tier.questions || [];

  // Timer limits per difficulty (in seconds)
  const TIMER_LIMITS = { mudah: 60, sedang: 120, sulit: 240 };
  const INITIAL_TIME = TIMER_LIMITS[tier.id] || 120;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [displayOptions, setDisplayOptions] = useState([]);
  const [displayCorrect, setDisplayCorrect] = useState('');
  const [correctIds, setCorrectIds] = useState([]);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [isTimeout, setIsTimeout] = useState(false);

  const currentQ = questions[currentIndex];
  const autoNextTimeoutRef = useRef(null);
  const timerIntervalRef = useRef(null);

  // Format seconds to MM:SS
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Reset display options when question changes
  useEffect(() => {
    if (currentQ) {
      const optionsArray = ['A', 'B', 'C', 'D'].map(key => ({
        text: currentQ.options[key],
        isCorrect: key === currentQ.correct
      }));
      setDisplayOptions(optionsArray);
      setDisplayCorrect(currentQ.correct);
    }
  }, [currentIndex, questions]);

  // Reset timer on each new question
  useEffect(() => {
    setTimeLeft(INITIAL_TIME);
    setIsTimeout(false);
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [currentIndex]);

  // Countdown timer
  useEffect(() => {
    if (submitted || finished) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }
    timerIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current);
          // Time's up — auto-fail this question
          setIsTimeout(true);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [submitted, finished, currentIndex]);

  // Auto-advance to next question after answering
  useEffect(() => {
    if (submitted) {
      autoNextTimeoutRef.current = setTimeout(() => {
        handleNext();
      }, 5000);
    }
    return () => {
      if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    };
  }, [submitted, currentIndex]);

  const handleNext = () => {
    if (autoNextTimeoutRef.current) {
      clearTimeout(autoNextTimeoutRef.current);
      autoNextTimeoutRef.current = null;
    }
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setAnswered(null);
      setSubmitted(false);
      setIsTimeout(false);
    } else {
      handleFinish();
    }
  };

  const handleSubmit = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setSubmitted(true);
    if (answered === displayCorrect) {
      setScore(s => s + 1);
      setCorrectIds(prev => [...prev, currentQ.id]);
    }
  };

  const handleFinish = async () => {
    setFinished(true);
    const xpPerQ = tier.id === 'mudah' ? 5 : tier.id === 'sedang' ? 10 : 15;
    const totalEarned = score * xpPerQ;
    const email = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
    if (email) {
      const q = query(collection(db, 'users'), where('email', '==', email));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const updateData = {};
        if (totalEarned > 0) {
          updateData.xp = increment(totalEarned);
        }
        updateData.tasksCompleted = increment(1);
        
        if (correctIds.length > 0) {
          updateData.correctSoalIds = arrayUnion(...correctIds);
        }
        
        if (tier.id === 'mudah') updateData.correctMudah = increment(score);
        if (tier.id === 'sedang') updateData.correctSedang = increment(score);
        if (tier.id === 'sulit') updateData.correctSulit = increment(score);

        const isPerfect = questions.length > 0 && score === questions.length;
        if (isPerfect) {
          updateData.perfectQuizzes = increment(1);
          updateData.perfectQuizStreak = increment(1);
          if (tier.id === 'sulit') {
            updateData.hasPerfectSulit = true;
          }
        } else {
          updateData.perfectQuizStreak = 0;
        }
        
        await updateDoc(doc(db, 'users', snap.docs[0].id), updateData);
      }
    }
  };

  if (finished) return (
    <div className="sq-quiz-container">
      <div className="sq-quiz-main-card">
        <div className="sq-quiz-finish">
          <div className="sq-quiz-finish-icon">🏆</div>
          <div className="sq-quiz-finish-badge">{score} / {questions.length} Benar</div>
          <h2 className="sq-menu-title">Tantangan Selesai!</h2>
          <p className="sq-menu-subtitle" style={{margin:'0 auto 24px'}}>Anda telah menyelesaikan tingkat {tier.label}.</p>
          <button className="sq-quiz-btn-confirm" style={{maxWidth:300}} onClick={onClose}>Kembali ke Menu</button>
        </div>
      </div>
    </div>
  );

  const isTimeLow = timeLeft <= 10 && !submitted;

  return (
    <div className="sq-quiz-container">
      <button className="sq-quiz-back-btn" onClick={onClose}>← Kembali ke Menu</button>
      <div className="sq-quiz-main-card">
        <div className="sq-quiz-navbar">
          <div className="sq-quiz-nav-title">
            <span>Evaluasi Berjenjang</span>
            <h2>Tingkat {tier.label + ""}</h2>
          </div>
          <div className="sq-quiz-progress-box">
            <div className="sq-quiz-prog-label">Soal {currentIndex + 1} / {questions.length}</div>
            <div className="sq-quiz-prog-track"><div className="sq-quiz-prog-bar" style={{width:`${((currentIndex+1)/questions.length)*100}%`}} /></div>
          </div>
          {/* Countdown Timer */}
          <div className={isTimeLow ? 'sq-quiz-timer-low' : ''}>
            <div className="sq-quiz-timer-box">
              <span className="sq-quiz-timer-icon">⏱️</span>
              <span className="sq-quiz-timer-text">{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>
        <div className="sq-quiz-content">
          {currentQ && (
            <>
              {currentQ.imageKey && (
                <div className="sq-quiz-question-image-container">
                  <LoadingImage
                    src={currentQ.imageKey.startsWith('http') ? currentQ.imageKey : localStorage.getItem(currentQ.imageKey)}
                    alt="Q"
                  />
                </div>
              )}
              <p className="sq-quiz-question">{currentQ.question}</p>
              <div className="sq-quiz-options-list">
                {['A','B','C','D'].map((key, idx) => (
                  <button 
                    key={key} 
                    className={`sq-quiz-opt-item ${answered===key?'sq-quiz-opt-selected':''} ${submitted&&key===displayCorrect?'sq-quiz-opt-correct':''} ${submitted&&answered===key&&key!==displayCorrect?'sq-quiz-opt-wrong':''}`} 
                    onClick={()=>!submitted&&setAnswered(key)} 
                    disabled={submitted}
                  >
                    <div className="sq-quiz-opt-letter">{key}</div>
                    <div className="sq-quiz-opt-content">
                      {currentQ.optionImages && currentQ.optionImages[key] && (
                        <div className="sq-quiz-opt-img">
                          <LoadingImage
                            src={currentQ.optionImages[key]}
                            alt={`Opt ${key}`}
                            containerStyle={{ background: 'transparent' }}
                          />
                        </div>
                      )}
                      <span className="sq-quiz-opt-text">{displayOptions[idx]?.text}</span>
                    </div>
                  </button>
                ))}
              </div>
              {submitted && (
                isTimeout
                  ? (
                    <div className="sq-quiz-timeout-feedback">
                      ⏱️ Waktu Habis! Jawaban yang benar adalah <strong>{displayCorrect}</strong>.
                    </div>
                  ) : (
                    <div className={`sq-quiz-feedback ${answered===displayCorrect?'sq-quiz-fb-correct':'sq-quiz-fb-wrong'}`}>
                      {answered===displayCorrect ? '✓ Jawaban Anda Benar!' : `✗ Kurang Tepat. Jawaban yang benar adalah ${displayCorrect}.`}
                    </div>
                  )
              )}
            </>
          )}
        </div>
        <div className="sq-quiz-footer-actions">
          {!submitted ? (
            <button className="sq-quiz-btn-confirm" disabled={!answered} onClick={handleSubmit}>Konfirmasi Jawaban</button>
          ) : (
            <>
              <button className="sq-quiz-btn-confirm" onClick={handleNext}>{currentIndex+1 < questions.length ? 'Soal Berikutnya' : 'Selesai'}</button>
              <div className="sq-quiz-auto-next-container">
                <span className="sq-quiz-auto-next-text">Lanjut otomatis dalam 5 detik...</span>
                <div className="sq-quiz-auto-next-bar-track">
                  <div className="sq-quiz-auto-next-bar-fill" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Soal() {
  const [view, setView] = useState('difficulty');
  const [activeTier, setActiveTier] = useState(null);
  const [soalList, setSoalList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userProgress, setUserProgress] = useState({ correctMudah: 0, correctSedang: 0, correctSulit: 0 });
  const [alertModal, setAlertModal] = useState({ show: false, message: '', tierName: '' });

  useEffect(() => {
    const fetchAll = async () => {
      // Fetch questions
      const snap = await getDocs(collection(db, 'soal'));
      setSoalList(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      
      // Fetch user progress
      const email = localStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser');
      if (email) {
        const q = query(collection(db, 'users'), where('email', '==', email));
        const userSnap = await getDocs(q);
        if (!userSnap.empty) {
          const userData = userSnap.docs[0].data();
          setUserProgress({
            correctMudah: userData.correctMudah || 0,
            correctSedang: userData.correctSedang || 0,
            correctSulit: userData.correctSulit || 0,
            correctSoalIds: userData.correctSoalIds || []
          });
        }
      }
      setLoading(false);
    };
    
    // Always fetch fresh data when view changes back to 'difficulty' to update locks
    if (view === 'difficulty') {
      setLoading(true);
      fetchAll();
    }
  }, [view]);

  if (loading) return <div className="sq-root"><p style={{padding: '2rem'}}>Loading...</p></div>;

  return (
    <div className="sq-root">
      {view === 'difficulty' ? (
        <div className="sq-fade-in">
          <div className="sq-menu-header">
            <p className="sq-menu-tag"><span className="sq-menu-dot" /> Modul Evaluasi</p>
            <h1 className="sq-menu-title">Soal Berjenjang</h1>
            <p className="sq-menu-subtitle">Pilih tingkat kesulitan untuk memulai evaluasi dan dapatkan XP.</p>
          </div>
          <div className="sq-menu-grid">
            {TIERS.map(t => {
              let isLocked = false;
              let lockMsg = '';
              if (t.id === 'sedang') {
                if (userProgress.correctMudah < 15) {
                  isLocked = true;
                  lockMsg = `Selesaikan Mudah: ${userProgress.correctMudah}/15`;
                }
              } else if (t.id === 'sulit') {
                if (userProgress.correctSedang < 15) {
                  isLocked = true;
                  lockMsg = `Selesaikan Sedang: ${userProgress.correctSedang}/15`;
                }
              }
              
              return (
                <TierCard 
                  key={t.id} 
                  tier={t} 
                  questionCount={soalList.filter(s=>s.difficulty===t.id).length} 
                  isLocked={isLocked}
                  lockMessage={lockMsg}
                  onStart={t=>{
                    if (!isLocked) {
                      const filtered = soalList.filter(s => s.difficulty === t.id);
                      if (filtered.length === 0) {
                        setAlertModal({
                          show: true,
                          message: `Maaf, saat ini belum ada kuis atau soal latihan untuk tingkat kesulitan ${t.label}.`,
                          tierName: t.label
                        });
                        return;
                      }
                      const solvedIds = userProgress.correctSoalIds || [];
                      
                      // Split into solved and unsolved
                      const unsolved = filtered.filter(s => !solvedIds.includes(s.id));
                      const solved = filtered.filter(s => solvedIds.includes(s.id));
                      
                      // Shuffle both
                      const shuffle = (arr) => {
                        const res = [...arr];
                        for (let i = res.length - 1; i > 0; i--) {
                          const j = Math.floor(Math.random() * (i + 1));
                          [res[i], res[j]] = [res[j], res[i]];
                        }
                        return res;
                      };
                      
                      const shuffledUnsolved = shuffle(unsolved);
                      const shuffledSolved = shuffle(solved);
                      
                      // Combine: unsolved first, then solved to fill up to 10
                      const selected = [...shuffledUnsolved, ...shuffledSolved].slice(0, 10);
                      
                      setActiveTier({...t, questions: selected}); 
                      setView('quiz');
                    }
                  }} 
                />
              );
            })}
          </div>
        </div>
      ) : (
        <QuizView tier={activeTier} onClose={() => setView('difficulty')} />
      )}

      {alertModal.show && (
        <div className="sd-levelup-overlay">
          <div className="sd-levelup-card">
            <span className="sd-lu-badge">📝</span>
            <span className="sd-lu-tag">Soal Kosong</span>
            <h2 className="sd-lu-title" style={{ fontSize: '1.8rem' }}>BELUM ADA SOAL DI TINGKAT {alertModal.tierName.toUpperCase()}</h2>
            <p className="sd-lu-desc">
              {alertModal.message}
            </p>
            <button 
              className="sd-lu-btn" 
              onClick={() => {
                setAlertModal({ show: false, message: '', tierName: '' });
              }}
            >
              Kembali ke Menu Soal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
